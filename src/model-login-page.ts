import { kadaWebTheme } from "./web-theme.js";
import { settingsSidebarScript, workspaceSettingsStyle } from "./workspace-settings.js";
import { settingsProductRailMarkup } from "./workbench-product-shell.js";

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
      .settings-management .settings-content > .model-login-ready { width: min(100%, 680px); margin: 24px auto; padding: 48px 24px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); }
      .model-login-ready { display: grid; justify-items: center; gap: 16px; text-align: center; }
      .model-login-ready .settings-empty-icon { margin: 0; }
      .model-login-ready h3 { margin: 0; font-size: 20px; line-height: 1.4; }
      .model-login-ready .settings-help { max-width: 48ch; margin: 0; }
      .model-login-ready .actions { justify-content: center; margin: 4px 0 0; }
      .model-login-ready a { display: inline-flex; align-items: center; min-height: 36px; padding: 7px 14px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); color: var(--ink); font-size: 13px; font-weight: 500; text-decoration: none; }
      .settings-content:has(#panel:not([hidden])) > .model-login-ready { display: none; }
      #panel { margin-top: 20px; }
      label { display: grid; gap: 6px; margin: 14px 0; }
      input:not([type=checkbox]), select { width: 100%; box-sizing: border-box; }
      #events { white-space: pre-wrap; overflow-wrap: anywhere; }
      #events:not(:empty) { margin: 16px 0; padding: 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); font-size: 13px; }
      #question { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); }
      .actions { display: flex; gap: 8px; flex-wrap: wrap; margin: 16px 0; }
      a { overflow-wrap: anywhere; }
      .error { color: var(--error); }
      @media (max-width: 680px) {
        .settings-management .settings-content > .model-login-ready { margin: 16px auto; padding: 36px 20px; }
        .model-login-ready :is(button,a) { min-height: 44px; }
      }
    </style>
  </head>
  <body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">
    ${settingsProductRailMarkup({ panel: 'modelLogin' })}
    <main class="settings-window">
      <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>模型账号登录</h1></header>
      <div class="settings-content">
      <header class="settings-page-head"><div><h2>模型账号登录</h2><p class="settings-subtitle">通过这台电脑的 Pi 连接模型账号。</p></div></header>
      <section class="settings-card model-login-ready">
        <span class="settings-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9m-3 3 3 3m-6 0 3 3"/></svg></span>
        <h3>连接此电脑的模型账号</h3>
        <p class="settings-help">通过本机 Pi 完成模型供应商授权后，此电脑上的助手即可直接调用对应模型；密钥与验证码不会进入对话记录。</p>
        <div class="actions"><button id="begin" class="primary" type="button">接回原登录链接</button><a class="secondary" href="/workbench?view=settings">返回设置</a></div>
      </section>
      <section id="panel" class="settings-card" hidden>
        <label>Provider<select id="provider"></select></label>
        <label>登录方式<select id="way"></select></label>
        <label><input id="replace" type="checkbox"> 允许替换这台电脑的原 Pi 模型凭据</label>
        <div class="actions">
          <button id="start" class="primary" type="button">开始本次登录</button>
          <button id="cancel" class="secondary" type="button">取消当前登录</button>
          <button id="done" class="secondary" type="button">结束此链接</button>
        </div>
        <div id="events"></div>
        <form id="question" hidden>
          <p id="prompt"></p>
          <input id="answer" autocomplete="off" autocapitalize="none" spellcheck="false">
          <select id="choices" hidden></select>
          <button class="primary" type="submit">提交原问题</button>
        </form>
      </section>
      <p id="status" role="status" aria-live="polite"></p>
      </div>
    </main>
    <script nonce="${nonce}">${settingsSidebarScript}
      const el = id => document.getElementById(id);
      let ticket = location.hash.slice(1);
      let state;
      let questionId;
      let stopped = false;
      let busy = false;
      history.replaceState(null, "", location.pathname);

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
        const provider = state?.providers.find(row => row.id === el("provider").value);
        el("way").replaceChildren();
        for (const [id, label] of [["oauth", "账号 / 订阅"], ["api_key", "API key"]]) {
          if (!provider?.[id === "oauth" ? "oauth" : "apiKey"]) continue;
          const option = document.createElement("option");
          option.value = id;
          option.textContent = label;
          el("way").append(option);
        }
      }

      function render(value) {
        state = value;
        el("begin").hidden = true;
        el("panel").hidden = false;
        const prior = el("provider").value;
        el("provider").replaceChildren();
        for (const provider of value.providers) {
          const option = document.createElement("option");
          option.value = provider.id;
          option.textContent = provider.name + (provider.replaces ? " · 会替换原凭据" : "");
          el("provider").append(option);
        }
        if (value.providers.some(row => row.id === prior)) el("provider").value = prior;

        const selectedWay = el("way").value;
        ways();
        if ([...el("way").options].some(row => row.value === selectedWay)) el("way").value = selectedWay;

        el("start").disabled = !!value.running || busy;
        el("provider").disabled = !!value.running;
        el("way").disabled = !!value.running;
        el("events").replaceChildren();
        for (const event of value.events) {
          const paragraph = document.createElement("p");
          paragraph.textContent = event.type === "device_code"
            ? "设备码：" + event.userCode
            : event.message || event.instructions || "";
          el("events").append(paragraph);
          if (event.type === "auth_url") link(event.url, "打开原 Provider 授权页", el("events"));
          if (event.type === "device_code") link(event.verificationUri, "打开设备码页面", el("events"));
          if (event.type === "info") {
            for (const item of event.links || []) link(item.url, item.label, el("events"));
          }
        }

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
        else if (value.running) show("原 Pi 正在登录。链接到期或关闭后不自动重启登录。");
      }

      async function poll() {
        while (!stopped) {
          try {
            render(await api("state"));
          } catch (error) {
            show(error.message, true);
            if (!ticket) stopped = true;
          }
          if (!stopped) await new Promise(resolve => setTimeout(resolve, 1200));
        }
      }

      async function perform(work) {
        if (busy) return;
        busy = true;
        try {
          await work();
        } catch (error) {
          show(error.message, true);
        } finally {
          busy = false;
        }
      }

      el("begin").onclick = () => void perform(async () => {
        if (ticket) {
          const separator = ticket.indexOf(":");
          if (separator < 0) throw new Error("原登录链接不可读。");
          await api("session", { id: ticket.slice(0, separator), ticket: ticket.slice(separator + 1) });
          ticket = "";
        }
        stopped = false;
        void poll();
      });
      el("provider").onchange = ways;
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
