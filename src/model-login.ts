import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { AuthEvent, AuthPrompt, AuthType, CredentialInfo, Models } from "@earendil-works/pi-ai";
import { CredentialSynchronizationError, SettingsManager } from "@earendil-works/pi-coding-agent";
import { modelLoginPage } from "./legacy-pages/model-login-page.js";
import { tryServeSpaShell } from './web-spa.js';
import { CustomProviderError, type CustomModelProviders } from './custom-model-providers.js';

// Pots BotLogins AuthInteraction, short-lived browser ownership and literalKey; no provider auth copied.
// Fixed source/license: third_party/Pots/MODEL-LOGIN-SOURCES.json.
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export const literalKey = (key: string) => key.replace(/[$!]/g, char => "$" + char);

type Question = {
  id: string;
  prompt: AuthPrompt;
  resolve: (value: string) => void;
  reject: (error: Error) => void;
};

type Link = {
  ticket: string;
  browser?: string;
  expiresAt: number;
  provider?: string;
  events: AuthEvent[];
  question?: Question;
  running?: string;
  controller?: AbortController;
  result?: { provider: string; ok: boolean; message: string };
  ended?: true;
  sequence: number;
};

export function createModelLoginAccess(
  models: Models,
  localOrigin: string,
  publicOrigin: string | undefined,
  body: (request: IncomingMessage) => Promise<Record<string, unknown>>,
  custom?: CustomModelProviders,
  settingsDir?: string,
) {
  const origins = [localOrigin, ...(publicOrigin ? [publicOrigin] : [])].map(value => new URL(value));
  const address = origins.find(origin => origin.protocol === "https:") ?? origins[0]!;
  const links = new Map<string, Link>();
  const running = new Set<string>();

  const credentialList = async () => {
    const source = models as Models & { listCredentials?: () => Promise<readonly CredentialInfo[]> };
    return source.listCredentials ? source.listCredentials() : [];
  };

  function sweep() {
    for (const [id, value] of links) {
      if (value.expiresAt > Date.now()) continue;
      value.controller?.abort();
      value.question?.reject(new Error("Original sign-in link expired."));
      links.delete(id);
    }
  }

  const create = (provider?: string) => {
    sweep();
    if (links.size >= 32) throw new Error("Close an existing model login link before creating another.");
    if (provider && !models.getProvider(provider)) {
      throw new Error("Choose a provider in the installed Pi catalog.");
    }

    const id = randomUUID();
    const token = randomBytes(32).toString("base64url");
    links.set(id, {
      ticket: hash(token),
      provider,
      expiresAt: Date.now() + 3600_000,
      events: [],
      sequence: 0,
    });
    return {
      id,
      url: address.origin + "/remote/model-login#" + id + ":" + token,
      expiresAt: Date.now() + 3600_000,
    };
  };

  async function handle(request: IncomingMessage, response: ServerResponse, url: URL) {
    if (url.pathname !== "/remote/model-login" && !url.pathname.startsWith("/remote/model-login/")) {
      return false;
    }

    const origin = origins.find(candidate => candidate.host === request.headers.host?.toLowerCase());
    const send = (status: number, value: unknown) => {
      response.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
        "X-Content-Type-Options": "nosniff",
      });
      response.end(JSON.stringify(value));
      return true;
    };

    if (!origin || request.headers.origin && request.headers.origin !== origin.origin) {
      return send(403, { error: "Use the original model sign-in address." });
    }
    if (request.method === "GET" && url.pathname === "/remote/model-login") {
      if (await tryServeSpaShell(request, response, new URL(url.pathname + url.search, origin.origin))) return true;
      const nonce = randomBytes(18).toString("base64url");
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      });
      response.end(modelLoginPage(nonce));
      return true;
    }

    sweep();
    if (request.method === "POST" && url.pathname === "/remote/model-login/session") {
      const input = await body(request);
      if (typeof input.id !== "string" || typeof input.ticket !== "string") {
        return send(400, { error: "Use the original one-time sign-in link." });
      }

      const link = links.get(input.id);
      if (!link || link.ended || link.browser || link.ticket !== hash(input.ticket)) {
        return send(401, { error: "The original one-time sign-in link was used or expired." });
      }

      const browser = randomBytes(32).toString("base64url");
      link.browser = hash(browser);
      link.ticket = "";
      link.expiresAt = Date.now() + 15 * 60_000;
      response.setHeader(
        "Set-Cookie",
        "kada_model_login=" + input.id + "." + browser + "; Path=/remote/model-login; HttpOnly; SameSite=Strict; Max-Age=900" +
          (origin.protocol === "https:" ? "; Secure" : ""),
      );
      return send(200, { id: input.id });
    }

    const cookie = /(?:^|;\s*)kada_model_login=([a-f0-9-]{36})\.([A-Za-z0-9_-]{43})(?:;|$)/
      .exec(request.headers.cookie ?? "");
    const link = cookie ? links.get(cookie[1]!) : undefined;
    if (!link || link.ended || !cookie || link.browser !== hash(cookie[2]!)) {
      return send(401, { error: "Open the original sign-in link again." });
    }

    const action = url.pathname.slice("/remote/model-login/".length);
    const route = /^custom-providers(?:\/(discover|kada-custom-[a-f0-9-]{36}))?$/.exec(action);
    if (route) {
      if (!custom || link.provider) return send(403, { error: '请从账号与密钥页面管理自定义接口。' });
      const id = route[1];
      try {
        if (!id && request.method === 'GET') return send(200, { providers: custom.list() });
        if (id === 'discover' && request.method === 'POST') return send(200, { models: await custom.discover(await body(request)) });
        if (!id && request.method === 'POST' || id && id !== 'discover' && request.method === 'PUT') {
          return send(200, { provider: await custom.save(await body(request), id) });
        }
        if (id && id !== 'discover' && request.method === 'DELETE') {
          await custom.remove(id);
          return send(200, { deleted: true });
        }
        return send(405, { error: '操作不支持。' });
      } catch (error) {
        if (error instanceof CustomProviderError) return send(error.status, { error: error.message });
        return send(400, { error: '无法处理自定义接口，请检查输入和本机凭据。' });
      }
    }
    if (action === "state" && request.method === "GET") {
      const credentials = await credentialList();
      return send(200, {
        expiresAt: link.expiresAt,
        canManageCustom: !!custom && !link.provider,
        sequence: link.sequence,
        running: link.running ?? null,
        result: link.result ?? null,
        events: link.events,
        question: link.question ? { id: link.question.id, ...link.question.prompt, signal: undefined } : null,
        providers: models.getProviders()
          .filter(provider => !link.provider || provider.id === link.provider)
          .filter(provider => !['local-test', 'demo'].includes(provider.id) && (provider.auth.oauth || provider.auth.apiKey?.login))
          .map(provider => ({
            id: provider.id,
            name: provider.name,
            oauth: !!provider.auth.oauth,
            apiKey: !!provider.auth.apiKey?.login,
            replaces: credentials.some(row => row.providerId === provider.id),
          })),
      });
    }

    if (request.method !== "POST") return send(405, { error: "Use the original sign-in action." });
    const input = await body(request).catch(() => undefined);
    if (!input) return send(400, { error: '无法读取登录信息，请检查输入。' });

    if (action === "done") {
      link.controller?.abort();
      link.question?.reject(new Error("Sign-in ended by owner."));
      link.ended = true;
      link.events = [];
      link.question = undefined;
      return send(200, { ended: true });
    }
    if (action === "cancel") {
      link.controller?.abort();
      link.question?.reject(new Error("Sign-in cancelled."));
      return send(200, { cancelled: true });
    }
    if (action === "answer") {
      const question = link.question;
      if (
        !question || input.id !== question.id || typeof input.value !== "string" ||
        input.value.length > 8192 || input.value.includes("\0")
      ) {
        return send(409, { error: "Answer only the original current login question." });
      }
      if (question.prompt.type === "select" && !question.prompt.options.some(row => row.id === input.value)) {
        return send(400, { error: "Choose an offered original login option." });
      }

      link.question = undefined;
      link.sequence++;
      question.resolve(input.value);
      return send(200, { accepted: true });
    }

    if (action !== "start" && action !== "api-key" || link.running) {
      return send(409, { error: "The original sign-in is already running or the action is unavailable." });
    }

    const provider = typeof input.provider === "string" ? models.getProvider(input.provider) : undefined;
    const way = action === 'api-key' ? 'api_key' : input.way;
    let directKey = action === 'api-key' && typeof input.apiKey === 'string' ? input.apiKey.trim() : undefined;
    if (action === 'api-key' && (!directKey || directKey.length > 8192 || /[\x00-\x1f\x7f]/.test(directKey))) {
      return send(400, { error: '请输入有效的 API 密钥。' });
    }
    if (
      !provider || link.provider && provider.id !== link.provider ||
      way !== "api_key" && way !== "oauth" ||
      way === "oauth" && !provider.auth.oauth ||
      way === "api_key" && !provider.auth.apiKey?.login
    ) {
      return send(400, { error: "Choose a supported original provider login." });
    }
    if (running.has(provider.id)) {
      return send(409, { error: "Another original sign-in to this provider is still running." });
    }

    let deviceId: string | undefined;
    if (way === 'oauth') {
      const settings = SettingsManager.create(process.cwd(), settingsDir);
      deviceId = settings.getOrCreateDeviceId();
      await settings.flush();
    }
    if (input.replace !== true && (await credentialList()).some(row => row.providerId === provider.id)) {
      return send(409, { error: "本机已经保存了凭据，请确认替换。" });
    }
    if (link.ended || link.expiresAt <= Date.now()) return send(401, { error: '登录会话已过期。' });
    if (link.running || running.has(provider.id)) {
      return send(409, { error: "Another original provider sign-in started. Wait for it to finish." });
    }

    const controller = new AbortController();
    link.controller = controller;
    link.running = provider.id;
    link.events = [];
    link.result = undefined;
    link.sequence++;
    running.add(provider.id);

    const timer = setTimeout(() => controller.abort(), Math.max(1, link.expiresAt - Date.now()));
    timer.unref();
    void models.login(provider.id, way as AuthType, {
      signal: controller.signal,
      notify: event => {
        if (controller.signal.aborted) return;
        link.events = [...link.events, event].slice(-20);
        link.sequence++;
      },
      prompt: prompt => new Promise<string>((resolve, reject) => {
        if (directKey && prompt.type === 'select') {
          const choice = prompt.options.find(item => item.id === 'api-key' || item.id === 'bearer-token');
          if (choice) { resolve(choice.id); return; }
        }
        if (directKey && prompt.type === 'secret') {
          resolve(literalKey(directKey));
          directKey = undefined;
          return;
        }
        const question: Question = {
          id: randomUUID(),
          prompt,
          resolve: value => {
            cleanup();
            resolve(way === "api_key" && prompt.type !== "select" ? literalKey(value) : value);
          },
          reject: error => {
            cleanup();
            reject(error);
          },
        };
        const abort = () => {
          if (link.question === question) link.question = undefined;
          question.reject(new Error("Original login question ended."));
        };
        const cleanup = () => {
          controller.signal.removeEventListener("abort", abort);
          prompt.signal?.removeEventListener("abort", abort);
        };

        link.question = question;
        link.sequence++;
        if (controller.signal.aborted || prompt.signal?.aborted) {
          abort();
        } else {
          controller.signal.addEventListener("abort", abort, { once: true });
          prompt.signal?.addEventListener("abort", abort, { once: true });
        }
      }),
    }, { getDeviceId: deviceId ? () => deviceId! : undefined, agentName: "Kada" })
      .then(() => {
        link.result = {
          provider: provider.id,
          ok: true,
          message: "Pi saved the original provider credential. Return to Kada and refresh the model catalog.",
        };
      }, error => {
        link.result = error instanceof CredentialSynchronizationError
          ? {
            provider: provider.id,
            ok: true,
            message: "Pi saved the credential; refresh the original model catalog before selecting it.",
          }
          : {
            provider: provider.id,
            ok: false,
            message: "Pi sign-in did not confirm completion. No provider error or secret was saved in this page.",
          };
      })
      .finally(() => {
        clearTimeout(timer);
        link.question?.reject(new Error("Original sign-in ended."));
        link.question = undefined;
        link.events = [];
        link.running = undefined;
        link.sequence++;
        running.delete(provider.id);
      });

    return send(200, { started: true });
  }

  return {
    create,
    link: async (_workspace?: string) => create(),
    handle,
    close() {
      for (const link of links.values()) {
        link.controller?.abort();
        link.question?.reject(new Error("Host closed."));
      }
      links.clear();
    },
  };
}
