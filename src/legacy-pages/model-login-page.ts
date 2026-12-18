import { kadaWebTheme } from "../web-theme.js";
import { settingsSidebarScript, workspaceSettingsStyle } from "../workspace-settings.js";
import { settingsProductRailMarkup } from "../workbench-product-shell.js";
import { providerBrandIcons, providerBrandIconScript, providerBrandStyle } from "../provider-brand-icons.js";
import { settingsFormGroup, settingsPageHeader } from '../settings-components.js';

export function modelLoginPage(nonce: string) {
  return String.raw`<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>模型账号登录 · Kada</title>
    <style>
      ${kadaWebTheme}
      ${workspaceSettingsStyle}
      ${providerBrandStyle}
      .settings-shell .settings-window { background: var(--inspector-bg); }
      .model-login-ready { display:flex;align-items:center;flex-wrap:wrap;gap:var(--settings-space-3);padding:14px 0;border-bottom:1px solid var(--line); }
      .model-login-ready .settings-empty-icon { flex:none;border:0;color:var(--muted);box-shadow:none; }
      .model-login-ready .settings-help { flex: 1 1 220px; margin: 0; }
      .model-login-surface:has(#panel:not([hidden])) .model-login-ready { display: none; }
      #panel { padding: 0; border: 0; }
      .login-provider { display:flex;align-items:center;gap:var(--settings-space-3);width:100%;min-height:52px;padding:14px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;text-align:start; }
      .login-provider[aria-expanded="true"] { background: var(--brand-soft); }
      .login-provider:disabled { opacity: 1; }
      .login-provider-name { flex: 1; min-width: 0; overflow-wrap: anywhere; font-weight: 550; }
      .login-chevron { flex: none; width: 16px; height: 16px; color: var(--muted); }
      .login-provider[aria-expanded="true"] .login-chevron { transform: rotate(90deg); color: var(--brand-ink); }
      @media (hover: hover) { .login-provider[aria-expanded="false"]:hover:not(:disabled) { background: var(--panel); } }
      #login-auth { display:grid;gap:var(--settings-space-3);padding:14px 0 14px 44px; }
      #login-ways { display: inline-flex; justify-self: start; gap: var(--settings-space-1); padding: var(--settings-space-1); border-radius: var(--settings-radius-control); background: var(--panel); }
      #login-ways button { padding-inline: var(--settings-space-3); border-color: transparent; background: transparent; }
      #login-ways button[aria-pressed="true"] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }
      .login-actions { display: flex; gap: var(--settings-space-2); flex-wrap: wrap; }
      #cancel, #done { border-color: transparent; background: transparent; color: var(--muted); }
      @media (hover: hover) { :is(#cancel,#done):hover:not(:disabled) { background: var(--hover); } }
      #events { white-space: pre-wrap; overflow-wrap: anywhere; }
      #events:empty { display: none; }
      #events:not(:empty) { padding: var(--settings-space-2) var(--settings-space-3); border-radius: var(--settings-radius-control); background: var(--panel); font-size: var(--settings-font-control);line-height:var(--line-control); }
      #events p { margin: 0; }
      #question { display: grid; gap: var(--settings-space-2); padding-top: var(--settings-space-3); border-top: 1px solid var(--line); }
      #question button { justify-self: start; }
      #prompt { margin: 0; overflow-wrap: anywhere; }
      #answer, #choices { width: 100%; }
      .settings-management #status:not(:empty) { margin: var(--settings-space-3) 0 0; }
      @media (max-width: 680px) {
        #login-auth { padding-inline: var(--settings-space-2); }
      }
    </style>
  </head>
  <body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">
    ${settingsProductRailMarkup({ panel: 'modelLogin' })}
    ${providerBrandIcons}
    <main class="settings-window">
      <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>模型账号登录</h1></header>
      <div class="settings-content">
      ${settingsPageHeader({ title: '模型账号登录', subtitle: '连接供应商账号或填写 API 密钥。' })}
      <div class="settings-form-stack model-login-surface">
      ${settingsFormGroup({ body: String.raw`<section class="model-login-ready">
        <span class="settings-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9m-3 3 3 3m-6 0 3 3"/></svg></span>
        <p id="login-ready-copy" class="settings-help">使用 Kada 提供的登录链接连接此电脑的模型账号。</p>
        <button id="begin" class="primary" type="button">继续登录</button>
      </section>
      <section id="panel" aria-label="供应商" hidden>
        <select id="provider" hidden aria-hidden="true"></select>
        <select id="way" hidden aria-hidden="true"></select>
        <div id="login-vendors"></div>
        <template id="login-vendor">
          <div class="login-vendor">
            <button type="button" class="login-provider" aria-expanded="false">
              <span class="login-provider-name"></span>
              <span class="provider-dot"></span>
              <svg class="login-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
            </button>
          </div>
        </template>
        <p id="login-empty" class="settings-list-empty" hidden>没有可用的供应商</p>
        <div id="login-auth" hidden>
          <div id="login-ways" role="group" aria-label="登录方式">
            <button type="button" value="oauth" aria-pressed="false">账号 / 订阅</button>
            <button type="button" value="api_key" aria-pressed="false">API key</button>
          </div>
          <label id="login-replace"><input id="replace" type="checkbox"> 替换此电脑上已保存的登录信息</label>
          <div class="login-actions">
            <button id="start" class="primary" type="button">开始登录</button>
            <button id="cancel" type="button">取消</button>
            <button id="done" type="button">结束</button>
          </div>
          <div id="events"></div>
          <form id="question" hidden>
            <p id="prompt"></p>
            <input id="answer" aria-labelledby="prompt" autocomplete="off" autocapitalize="none" spellcheck="false">
            <select id="choices" aria-labelledby="prompt" hidden></select>
            <button class="secondary" type="submit">提交</button>
          </form>
        </div>
      </section>` })}
      </div>
      <p id="status" role="status" aria-live="polite"></p>
      </div>
    </main>
    <script nonce="${nonce}">${settingsSidebarScript}${providerBrandIconScript}
      const el = id => document.getElementById(id);
      const roster = el("login-vendors"), auth = el("login-auth");
      const providerSelect = el("provider"), waySelect = el("way");
      const methods = [...el("login-ways").children];
      let ticket = location.hash.slice(1);
      let state;
      let questionId;
      let rosterKey;
      let expanded = false;
      let stopped = false;
      let busy = false;
      history.replaceState(null, "", location.pathname);
      if (ticket) el("login-ready-copy").textContent = "密钥与验证码只用于登录，不会进入对话记录。";

      async function api(action, input) {
        const response = await fetch("/remote/model-login/" + action, {
          method: input === undefined ? "GET" : "POST",
          credentials: "same-origin",
          redirect: "error",
          headers: input === undefined ? {} : { "Content-Type": "application/json" },
          ...(input === undefined ? {} : { body: JSON.stringify(input) }),
        });
        const value = await response.json();
        if (!response.ok) throw new Error(value.error || "原登录未完成。");
        return value;
      }

      function show(text, error = false) {
        el("status").textContent = text;
        el("status").classList.toggle("error", error);
      }

      function link(url, label, parent) {
        try {
          const target = new URL(url);
          if (
            target.protocol !== "https:" &&
            !(target.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(target.hostname))
          ) {
            return;
          }
          const anchor = document.createElement("a");
          anchor.href = target.href;
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          anchor.textContent = label || target.href;
          parent.append(anchor, document.createElement("br"));
        } catch {
          // Ignore login links that cannot be parsed as a URL.
        }
      }

      function ways() {
        const provider = state?.providers.find(row => row.id === providerSelect.value);
        const prior = waySelect.value;
        const options = methods.filter(button => provider?.[button.value === "oauth" ? "oauth" : "apiKey"]).map(button => {
          const option = document.createElement("option");
          option.value = button.value;
          option.textContent = button.textContent;
          return option;
        });
        waySelect.replaceChildren(...options);
        if (options.some(option => option.value === prior)) waySelect.value = prior;
        updateControls();
      }

      function updateControls() {
        el("begin").disabled = busy;
        if (!state) return;
        const locked = busy || !!state.running;
        providerSelect.disabled = waySelect.disabled = locked;
        for (const button of methods) {
          button.disabled = locked || ![...waySelect.options].some(option => option.value === button.value);
          button.setAttribute("aria-pressed", String(waySelect.value === button.value));
        }
        el("start").disabled = locked || !waySelect.value;
        el("cancel").disabled = busy || !state.running;
        el("done").disabled = busy;
        el("replace").disabled = locked || !waySelect.value;
        for (const row of roster.children) row.firstElementChild.disabled = locked;
      }

      function placeAuth() {
        let active;
        for (const row of roster.children) {
          const button = row.firstElementChild;
          const open = expanded && button.value === providerSelect.value;
          button.setAttribute("aria-expanded", String(open));
          if (open) {
            active = row;
            button.setAttribute("aria-controls", "login-auth");
          } else button.removeAttribute("aria-controls");
        }
        const parent = active || el("panel");
        if (auth.parentElement !== parent) parent.append(auth);
        auth.hidden = !active && !!state.providers.length;
        el("login-ways").hidden = el("login-replace").hidden = el("start").hidden = !state.providers.length;
      }

      function renderRoster() {
        const key = JSON.stringify(state.providers.map(provider => [provider.id, provider.name]));
        if (key !== rosterKey) {
          const prior = providerSelect.value;
          rosterKey = key;
          el("panel").append(auth);
          providerSelect.replaceChildren();
          roster.replaceChildren();
          for (const provider of state.providers) {
            const option = document.createElement("option");
            option.value = provider.id;
            option.textContent = provider.name;
            providerSelect.append(option);
            const row = el("login-vendor").content.firstElementChild.cloneNode(true);
            const button = row.firstElementChild;
            button.value = provider.id;
            button.prepend(providerBrandIcon(provider.id));
            button.querySelector(".login-provider-name").textContent = provider.name;
            roster.append(row);
          }
          if (state.providers.some(provider => provider.id === prior)) providerSelect.value = prior;
          else {
            const supported = state.providers.find(provider => provider.oauth || provider.apiKey);
            if (supported) providerSelect.value = supported.id;
            expanded = !!providerSelect.value;
          }
        }
        if (state.running) {
          providerSelect.value = state.running;
          expanded = true;
        }
        state.providers.forEach((provider, index) => {
          const running = state.running === provider.id;
          const failed = state.result?.provider === provider.id && !state.result.ok;
          const dot = roster.children[index].querySelector(".provider-dot");
          providerDot(dot, failed ? "warn" : provider.replaces ? "ready" : "idle",
            running ? "正在登录" : failed ? "登录未完成" : provider.replaces ? "本机已有凭据" : "本机暂无凭据");
        });
        el("login-empty").hidden = !!state.providers.length;
        placeAuth();
        ways();
      }

      function renderEvents(value) {
        const events = el("events");
        events.replaceChildren();
        for (const event of value.events) {
          const paragraph = document.createElement("p");
          paragraph.textContent = event.type === "device_code"
            ? "设备码：" + event.userCode
            : event.message || event.instructions || "";
          events.append(paragraph);
          if (event.type === "auth_url") link(event.url, "打开供应商授权页", events);
          if (event.type === "device_code") link(event.verificationUri, "打开设备码页面", events);
          if (event.type === "info") {
            for (const item of event.links || []) link(item.url, item.label, events);
          }
        }
      }

      function render(value) {
        if (state && value.sequence < state.sequence) return;
        if (state?.sequence !== value.sequence) renderEvents(value);
        state = value;
        el("begin").hidden = true;
        el("panel").hidden = false;
        renderRoster();

        if (value.question?.id !== questionId) {
          questionId = value.question?.id;
          el("answer").value = "";
          el("choices").replaceChildren();
        }
        el("question").hidden = !value.question;
        if (value.question) {
          el("prompt").textContent = value.question.message;
          const select = value.question.type === "select";
          el("answer").hidden = select;
          el("choices").hidden = !select;
          el("answer").type = value.question.type === "secret" ? "password" : "text";
          el("answer").placeholder = value.question.placeholder || "";
          if (select && !el("choices").options.length) {
            for (const item of value.question.options) {
              const option = document.createElement("option");
              option.value = item.id;
              option.textContent = item.label;
              el("choices").append(option);
            }
          }
        }

        if (value.result) show(value.result.message, !value.result.ok);
        else if (value.running) show("正在登录…");
      }

      async function poll() {
        while (!stopped) {
          await new Promise(resolve => setTimeout(resolve, 1200));
          if (stopped) return;
          try {
            const value = await api("state");
            if (!stopped && !busy) render(value);
          } catch (error) {
            if (stopped) return;
            show(error.message, true);
            if (!ticket) stopped = true;
          }
        }
      }

      async function perform(work) {
        if (busy) return;
        busy = true;
        updateControls();
        try {
          await work();
        } catch (error) {
          show(error.message, true);
        } finally {
          busy = false;
          updateControls();
        }
      }

      el("begin").onclick = () => void perform(async () => {
        if (ticket) {
          const separator = ticket.indexOf(":");
          if (separator < 0) throw new Error("原登录链接不可读。");
          await api("session", { id: ticket.slice(0, separator), ticket: ticket.slice(separator + 1) });
          ticket = "";
        }
        render(await api("state"));
        stopped = false;
        void poll();
      });
      roster.onclick = event => {
        const button = event.target.closest(".login-provider");
        if (!button || button.disabled) return;
        const switched = providerSelect.value !== button.value;
        if (switched) el("replace").checked = false;
        providerSelect.value = button.value;
        expanded = switched || !expanded;
        placeAuth();
        ways();
      };
      el("login-ways").onclick = event => {
        const button = event.target.closest("button");
        if (!button || button.disabled) return;
        waySelect.value = button.value;
        updateControls();
      };
      el("start").onclick = () => void perform(async () => {
        if (!el("replace").checked) throw new Error("请先确认本机 Pi 凭据替换范围。");
        await api("start", { provider: el("provider").value, way: el("way").value, replace: true });
        el("replace").checked = false;
        render(await api("state"));
      });
      el("cancel").onclick = () => void perform(async () => {
        await api("cancel", {});
        el("answer").value = "";
      });
      el("done").onclick = () => void perform(async () => {
        await api("done", {});
        stopped = true;
        el("answer").value = "";
        el("events").replaceChildren();
        el("panel").hidden = true;
        show("原登录链接已结束。");
      });
      el("question").onsubmit = event => {
        event.preventDefault();
        void perform(async () => {
          const id = questionId;
          const value = state.question.type === "select" ? el("choices").value : el("answer").value;
          el("answer").value = "";
          await api("answer", { id, value });
        });
      };
      addEventListener("pagehide", () => {
        el("answer").value = "";
        stopped = true;
      });
    </script>
  </body>
</html>`;
}
