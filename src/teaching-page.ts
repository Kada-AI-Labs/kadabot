import { kadaWebTheme } from "./web-theme.js";
import { settingsSidebarScript, workspaceSettingsStyle } from "./workspace-settings.js";
import { settingsProductRailMarkup } from "./workbench-product-shell.js";

export function teachingPage(nonce: string) {
  return String.raw`<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>示范教助手 · Kada</title>
    <style>
      ${kadaWebTheme}
      ${workspaceSettingsStyle}
      label { display: grid; gap: 6px; margin: 12px 0; }
      input, textarea, select { max-width: 100%; box-sizing: border-box; }
      input:not([type=checkbox]), select { width: 100%; }
      #keys { width: 130px; flex: 1 1 130px; }
      textarea { width: 100%; min-height: 70px; }
      #screen { display: block; width: 100%; height: auto; touch-action: none; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
      .actions { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
      pre { white-space: pre-wrap; overflow-wrap: anywhere; }
      article { border: 1px solid var(--line); border-radius: 12px; background: var(--surface); padding: 16px; margin: 12px 0; }
      #recording { margin-top: 20px; }
      #status { white-space: pre-wrap; }
      #drafts > .settings-empty { min-height: 0; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); padding: 56px 24px; }
    </style>
  </head>
  <body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">
    ${settingsProductRailMarkup({ panel: 'teaching' })}
    <main class="settings-window">
      <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>示范教助手</h1></header>
      <div class="settings-content">
      <header class="settings-page-head"><div><h2>示范教助手</h2><p class="settings-subtitle">演示桌面操作，审阅后保存为当前项目的 Skill。</p></div></header>
      <p class="settings-help">选择原电脑，接管后在下面的画面中演示。10 分钟后结束录制。每次输入只发送一次，未知结果先观察。停止后审阅 Skill 草稿，再明确保存；录制不是已验证的自动化。</p>
      <form id="create" class="settings-card">
        <label>Skill 名称（小写短横线）<input id="name" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxlength="64"></label>
        <label>示范目标<textarea id="goal" required maxlength="300"></textarea></label>
        <label>已有桌面<select id="profile"></select></label>
        <button class="primary">接管并开始示范</button>
      </form>
      <section id="recording" class="settings-card" hidden>
        <h2 id="recording-name"></h2>
        <div class="actions">
          <button id="frame">刷新画面</button>
          <button id="stop">停止并生成草稿</button>
        </div>
        <p>先在画面中点击定位。输入文字和快捷键通过下方按钮发送；这不是全系统录屏。密码／验证码请勾选“敏感输入”，其内容不会写入步骤。</p>
        <img id="screen" alt="原桌面的新画面">
        <label><input id="sensitive" type="checkbox" checked> 敏感输入，不录入文字／按键</label>
        <label>文字<textarea id="text" autocomplete="off" autocapitalize="none" spellcheck="false"></textarea></label>
        <label><input id="enter" type="checkbox"> 输入后按 Enter</label>
        <div class="actions">
          <button id="type">在当前点击位置输入</button>
          <button id="up">向上滚动</button>
          <button id="down">向下滚动</button>
          <input id="keys" placeholder="Ctrl+S" autocomplete="off">
          <button id="shortcut">发送快捷键</button>
        </div>
      </section>
      <section id="drafts"></section>
      <p id="status" role="status" aria-live="polite"></p>
      </div>
    </main>
    <script nonce="${nonce}">${settingsSidebarScript}
      const el = id => document.getElementById(id);
      let ticket = location.hash.slice(1);
      let token = sessionStorage.getItem("kada-teaching");
      let state;
      let current;
      let frame;
      let point = { x: 0.5, y: 0.5 };
      let busy = false;
      let createRequest;
      history.replaceState(null, "", location.pathname);

      async function api(path, input) {
        const response = await fetch("/teaching/" + path, {
          method: input === undefined ? "GET" : "POST",
          redirect: "error",
          headers: {
            ...(token ? { Authorization: "Bearer " + token } : {}),
            ...(input === undefined ? {} : { "Content-Type": "application/json" }),
          },
          ...(input === undefined ? {} : { body: JSON.stringify(input) }),
        });
        const value = await response.json();
        if (!response.ok) throw new Error(value.error || "原示范操作未确认。");
        return value;
      }

      async function perform(work) {
        if (busy) return;
        busy = true;
        document.querySelectorAll("button").forEach(button => button.disabled = true);
        el("status").textContent = "";
        try {
          await work();
        } catch (error) {
          frame = undefined;
          el("status").textContent = error.message;
        } finally {
          busy = false;
          document.querySelectorAll("button").forEach(button => button.disabled = false);
        }
      }

      function node(tag, text) {
        const result = document.createElement(tag);
        if (text !== undefined) result.textContent = text;
        return result;
      }

      async function load() {
        state = await api("state");
        const prior = el("profile").value;
        el("profile").replaceChildren();
        for (const row of state.profiles) {
          const option = node("option", row.title);
          option.value = JSON.stringify({ profile: row.profile, driver: row.driver });
          el("profile").append(option);
        }
        if ([...el("profile").options].some(option => option.value === prior)) {
          el("profile").value = prior;
        }

        el("create").hidden = !state.profiles.length || state.items.some(row => row.status === "recording");
        current = state.items.find(row => row.status === "recording");
        el("recording").hidden = !current;
        el("recording-name").textContent = current ? current.name : "";
        el("drafts").replaceChildren();
        if (!state.profiles.length || !state.items.length) {
          const empty = node("div");
          empty.className = "settings-empty";
          const icon = node("span");
          icon.className = "settings-empty-icon";
          icon.setAttribute("aria-hidden", "true");
          icon.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>';
          empty.append(icon,
            node("strong", state.profiles.length ? "尚无示范记录" : "暂无可用桌面"),
            node("p", state.profiles.length ? "填写示范目标，接管已有桌面后开始演示。" : "当前没有可用的已授权人类输入桌面。请在原电脑选择现成驱动；此入口不会安装或启用驱动。"),
          );
          el("drafts").append(empty);
        }

        for (const item of state.items.filter(row => row.status !== "recording")) {
          const card = node("article");
          card.append(
            node("h2", item.name + " · " + item.status),
            node("p", item.goal),
            node("pre", JSON.stringify(item.playbook, null, 2)),
          );
          if (item.status === "draft") {
            const save = node("button", "已审阅，保存为原项目 Skill");
            save.onclick = () => void perform(async () => {
              await api(item.id + "/save", { requestId: crypto.randomUUID(), confirmed: true });
              await load();
            });
            card.append(save);
          } else {
            card.append(node("p", "原 Skill：" + item.savedPath + " · " + item.savedVersion));
          }
          el("drafts").append(card);
        }
      }

      async function observe() {
        if (!current) return;
        const result = await api(current.id + "/frame", {});
        frame = result;
        el("screen").src = "data:" + result.mimeType + ";base64," + result.data;
      }

      async function input(value) {
        if (!current || !frame) throw new Error("先读取新画面再输入。");
        const original = frame;
        frame = undefined;
        const result = await api(current.id + "/input", {
          requestId: crypto.randomUUID(),
          frameId: original.id,
          input: value,
          sensitive: el("sensitive").checked,
        });
        if (result.unknown) throw new Error("原输入结果未知；请刷新画面，不要重复输入。");
        await observe();
      }

      el("create").onsubmit = event => {
        event.preventDefault();
        void perform(async () => {
          const target = JSON.parse(el("profile").value);
          const fields = { name: el("name").value, goal: el("goal").value, ...target };
          const fingerprint = JSON.stringify(fields);
          if (createRequest?.fingerprint !== fingerprint) {
            createRequest = { fingerprint, id: crypto.randomUUID() };
          }
          await api("start", { ...fields, requestId: createRequest.id });
          await load();
          await observe();
        });
      };
      el("frame").onclick = () => void perform(observe);
      el("stop").onclick = () => void perform(async () => {
        await api(current.id + "/stop", {});
        frame = undefined;
        el("screen").removeAttribute("src");
        await load();
      });
      el("screen").onclick = event => {
        if (busy) return;
        const box = el("screen").getBoundingClientRect();
        point = {
          x: Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)),
          y: Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)),
        };
        void perform(() => input({ kind: "click", ...point, button: "left", count: 1 }));
      };
      el("type").onclick = () => void perform(async () => {
        const text = el("text").value;
        el("text").value = "";
        await input({ kind: "type", ...point, text, pressEnter: el("enter").checked });
      });
      el("up").onclick = () => void perform(() => input({ kind: "scroll", ...point, direction: "up", amount: 3 }));
      el("down").onclick = () => void perform(() => input({ kind: "scroll", ...point, direction: "down", amount: 3 }));
      el("shortcut").onclick = () => void perform(async () => {
        const keys = el("keys").value;
        el("keys").value = "";
        await input({ kind: "shortcut", keys });
      });

      (async () => {
        if (ticket) {
          token = (await api("session", { ticket })).token;
          sessionStorage.setItem("kada-teaching", token);
        }
        await load();
      })().catch(error => el("status").textContent = error.message);
      addEventListener("pagehide", () => {
        el("text").value = "";
        el("keys").value = "";
        el("screen").removeAttribute("src");
      });
    </script>
  </body>
</html>`;
}
