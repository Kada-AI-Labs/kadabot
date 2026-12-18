import { randomBytes } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { DailyBudget } from "./daily-budget.js";
import { createLocalBrowserSessions } from "./local-browser-sessions.js";
import { dailyBudgetPage } from './legacy-pages/daily-budget-page.js';
import { tryServeSpaShell } from './web-spa.js';

/** Owner-only account-wide budget; project workbench tickets never inherit this permission. */
export function createDailyBudgetAccess(
  budget: DailyBudget,
  origin: string,
  readBody: (req: IncomingMessage) => Promise<Record<string, unknown>>,
) {
  const sessions = createLocalBrowserSessions();
  const host = new URL(origin).host;
  const link = () => ({ url: origin + "/daily-budget#" + sessions.ticket("owner") });

  async function handle(req: IncomingMessage, res: ServerResponse, url: URL) {
    if (url.pathname !== "/daily-budget" && !url.pathname.startsWith("/daily-budget/")) return false;

    const send = (status: number, data: unknown) => {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(data));
      return true;
    };

    if (req.headers.host !== host || req.headers.origin && req.headers.origin !== origin) {
      return send(403, { error: "Use the original owner budget page." });
    }
    if (req.method === "GET" && url.pathname === "/daily-budget") {
      if (await tryServeSpaShell(req, res, url)) return true;
      const nonce = randomBytes(18).toString("base64url");
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'`,
      });
      res.end(dailyBudgetPage.replace('__BUDGET_NONCE__', nonce));
      return true;
    }
    if (req.method === "POST" && url.pathname === "/daily-budget/session") {
      const token = sessions.exchange((await readBody(req)).ticket);
      return token ? send(200, { token }) : send(401, { error: "Reopen the owner budget page." });
    }
    if (sessions.scope(req.headers.authorization) !== "owner") {
      return send(401, { error: "Reopen the owner budget page." });
    }
    if (req.method === "GET" && url.pathname === "/daily-budget/state") {
      return send(200, await budget.state());
    }
    if (req.method === "POST" && url.pathname === "/daily-budget/save") {
      return send(200, await budget.save(await readBody(req)));
    }
    return send(405, { error: "This original budget action is unavailable." });
  }

  return { link, handle };
}
