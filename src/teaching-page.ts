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
      .settings-shell .settings-window { background: var(--inspector-bg); }
      .teaching-fields { display: grid; gap: 12px; }
      .teaching-fields .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: min(56%, 25rem); min-width: 0; }
      .teaching-fields .c1-row:has(textarea) { align-items: start; }
      .teaching-fields .c1-footer { justify-content: flex-end; margin-top: 0; }
      .settings-management .teaching-fields .c1-row:has(> input[type=checkbox]) { gap: 16px; }
      input, textarea, select { max-width: 100%; box-sizing: border-box; }
      #keys { width: 130px; flex: 1 1 130px; }
      textarea { min-height: 70px; }
      #screen { display: block; width: 100%; height: auto; touch-action: none; background: var(--panel); }
      #screen[hidden], .teaching-fields[hidden] { display: none; }
      .actions { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
      .teaching-fields .c1-row .actions { justify-content: flex-end; margin: 0; }
      .teaching-note { margin: 0; color: var(--muted); font-size: 13px; }
      #drafts { margin-top: 24px; }
      #drafts > h2 { margin: 0 0 10px; font-size: 16px; }
      #drafts .layout { min-height: min(480px, 65dvh); }
      .settings-management #drafts .layout > nav { gap: 0; padding: 8px; }
      .settings-management #drafts .layout > nav .c1-row { display: flex; min-height: 52px; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; box-shadow: none; }
      .settings-management #drafts .layout > nav .c1-row:last-child { border-bottom: 0; }
      .settings-management #drafts .layout > nav .c1-row:is(:hover,[aria-current=true]) { border-radius: 8px; background: var(--brand-soft); color: var(--brand-ink); }
      #draft-detail > .settings-empty:only-child { min-height: min(360px, 50dvh); }
      #draft-detail :is(p,li,.c1-row-copy) { overflow-wrap: anywhere; }
      .teaching-steps { margin: 14px 0; padding: 0; list-style: none; }
      .teaching-steps > li { display: list-item; list-style: decimal inside; color: var(--ink); }
      .teaching-steps > li::marker { color: var(--muted); }
      .teaching-review { margin: 0 0 14px; }
      .teaching-review dt { font-weight: 550; }
      .teaching-review dd { margin: 2px 0 12px; overflow-wrap: anywhere; white-space: pre-wrap; }
      #status { white-space: pre-wrap; }
      @media (max-width: 520px) {
        .teaching-fields .c1-row:has(:is(select,textarea,input:not([type=checkbox]))) { flex-direction: column; align-items: stretch; gap: 6px; }
        .teaching-fields .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: 100%; }
        .teaching-fields .c1-row .actions { justify-content: flex-start; }
      }
    </style>
  </head>
  <body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">
    ${settingsProductRailMarkup({ panel: 'teaching' })}
    <main class="settings-window">
      <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>示范教助手</h1></header>
      <div class="settings-content">
      <div class="c1-stack">
        <header class="c1-hero"><div class="c1-hero-main"><span class="c1-hero-icon" aria-hidden="true">▣</span><div class="c1-hero-copy"><h2 class="c1-hero-title">示范教助手</h2><p id="teaching-overview" class="c1-hero-meta">演示桌面操作，审阅后保存为项目 Skill。</p></div></div></header>
        <form id="create" class="teaching-fields" hidden>
          <div class="c1-surface">
            <label class="c1-row"><span class="c1-row-copy"><strong>Skill 名称</strong><small>使用小写字母、数字与短横线</small></span><input id="name" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxlength="64"></label>
            <label class="c1-row"><span class="c1-row-copy">示范目标</span><textarea id="goal" required maxlength="300"></textarea></label>
            <label class="c1-row"><span class="c1-row-copy">已有桌面</span><select id="profile"></select></label>
          </div>
          <div class="c1-footer"><button class="primary">接管并开始示范</button></div>
        </form>
        <section id="recording" class="teaching-fields" hidden>
          <div class="c1-row c1-surface">
            <div class="c1-row-copy"><strong id="recording-name"></strong><small>录制限时 10 分钟，输入结果未知时先刷新画面。</small></div>
            <div class="actions"><button id="frame" type="button">刷新画面</button><button id="stop" type="button" class="primary">停止录制</button></div>
          </div>
          <p class="teaching-note">在画面中点击定位，使用下方按钮发送文字与按键。输入密码或验证码前请勾选敏感输入。</p>
          <div class="c1-surface">
            <canvas id="screen" hidden role="img" aria-label="原桌面画面"></canvas>
            <label class="c1-row"><span class="c1-row-copy">敏感输入<span class="teaching-note"> · 文字与按键不写入步骤</span></span><input id="sensitive" type="checkbox" checked></label>
            <label class="c1-row"><span class="c1-row-copy">文字</span><textarea id="text" autocomplete="off" autocapitalize="none" spellcheck="false"></textarea></label>
            <label class="c1-row"><span class="c1-row-copy">输入后按 Enter</span><input id="enter" type="checkbox"></label>
            <div class="c1-row"><span class="c1-row-copy">桌面输入</span><div class="actions"><button id="type" type="button">输入文字</button><button id="up" type="button">向上滚动</button><button id="down" type="button">向下滚动</button></div></div>
            <div class="c1-row"><label for="keys" class="c1-row-copy">快捷键</label><input id="keys" placeholder="Ctrl+S" autocomplete="off"><button id="shortcut" type="button">发送</button></div>
          </div>
        </section>
      </div>
      <p id="status" role="status" aria-live="polite"></p>
      <section id="drafts">
        <h2>示范记录</h2>
        <div class="layout"><nav id="draft-list" aria-label="示范记录"></nav><section id="draft-detail"></section></div>
      </section>
      </div>
    </main>
    <script nonce="${nonce}">${settingsSidebarScript}
      const el = id => document.getElementById(id);
      let ticket = location.hash.slice(1);
      let token = sessionStorage.getItem("kada-teaching");
      let state;
      let current;
      let frame;
      let screenVersion = 0;
      let point = { x: 0.5, y: 0.5 };
      let busy = false;
      let createRequest;
      let selectedId;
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

      function selectDraft(item) {
        selectedId = item?.id;
        for (const button of el("draft-list").querySelectorAll("button")) {
          button.setAttribute("aria-current", String(button.dataset.id === selectedId));
        }
        const detail = el("draft-detail");
        detail.replaceChildren();
        if (!item) {
          const empty = node("div");
          empty.className = "settings-empty";
          const icon = node("span", "▣");
          icon.className = "settings-empty-icon";
          icon.setAttribute("aria-hidden", "true");
          const hasRecords = !!el("draft-list").querySelector("button");
          const title = hasRecords ? "选择示范记录" : "暂无示范记录";
          const message = state.profiles.length ? "接管已有桌面后开始演示。" : "先在原电脑选择已授权的桌面驱动。";
          empty.append(icon, node("strong", title));
          if (!hasRecords) empty.append(node("p", message));
          detail.append(empty);
          return;
        }
        const heading = node("h2", item.name);
        heading.className = "c1-hero-title";
        detail.append(heading, node("p", item.goal));
        if (item.playbook) {
          const steps = node("ol");
          steps.className = "c1-surface teaching-steps";
          for (const step of item.playbook.steps) {
            const entry = node("li", step);
            entry.className = "c1-row";
            steps.append(entry);
          }
          const more = node("details");
          const notes = node("dl");
          notes.className = "teaching-review";
          for (const [label, value] of [
            ["使用场景", item.playbook.whenToUse],
            ["所需输入", item.playbook.inputs.join("、")],
            ["验证方式", item.playbook.howToCheck],
            ["交付内容", item.playbook.whatToReturn],
            ["审批边界", item.playbook.approvalBoundaries],
            ["失败处理", item.playbook.failureHandling],
          ]) {
            if (value) notes.append(node("dt", label), node("dd", value));
          }
          more.append(node("summary", "Skill 草稿详情"), notes);
          detail.append(steps, more);
        }
        const actions = node("div");
        actions.className = "c1-row c1-surface";
        const copy = node("div");
        copy.className = "c1-row-copy";
        if (item.status === "draft") {
          copy.append(node("strong", "保存 Skill"), node("small", "先审阅示范步骤。"));
          const save = node("button", "已审阅，保存");
          save.className = "primary";
          save.type = "button";
          save.onclick = () => void perform(async () => {
            await api(item.id + "/save", { requestId: crypto.randomUUID(), confirmed: true });
            await load();
          });
          actions.append(copy, save);
        } else {
          copy.append(node("strong", "已保存 Skill"), node("small", item.savedPath + " · " + item.savedVersion));
          actions.append(copy);
        }
        detail.append(actions);
      }

      function renderLibrary() {
        const prior = selectedId;
        const list = el("draft-list");
        list.replaceChildren();
        const items = state.items.filter(row => row.status !== "recording");
        for (const item of items) {
          const summary = node("button");
          summary.type = "button";
          summary.className = "c1-row";
          summary.dataset.id = item.id;
          const copy = node("span");
          copy.className = "c1-row-copy";
          copy.append(node("strong", item.name));
          if (item.playbook) copy.append(node("small", item.playbook.steps.length + " 个步骤"));
          const dot = node("span");
          dot.className = "c1-dot";
          dot.dataset.state = item.status === "saved" ? "ready" : "warn";
          dot.title = item.status === "saved" ? "已保存" : "草稿待审阅";
          dot.setAttribute("role", "img");
          dot.setAttribute("aria-label", dot.title);
          summary.append(copy, dot);
          summary.onclick = () => { if (!busy) selectDraft(item); };
          list.append(summary);
        }
        selectDraft(items.find(item => item.id === prior));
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
        el("teaching-overview").textContent = current ? "正在录制" :
          state.profiles.length ? "演示桌面操作，审阅后保存为项目 Skill。" : "暂无已授权桌面";
        renderLibrary();
      }

      async function observe() {
        if (!current) return;
        const version = screenVersion;
        const result = await api(current.id + "/frame", {});
        const bytes = Uint8Array.from(atob(result.data), character => character.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([bytes], { type: result.mimeType }));
        const screen = el("screen");
        try {
          if (version !== screenVersion) return;
          screen.width = bitmap.width;
          screen.height = bitmap.height;
          screen.getContext("2d").drawImage(bitmap, 0, 0);
          screen.hidden = false;
          frame = result;
        } finally {
          bitmap.close();
        }
      }

      function clearScreen() {
        screenVersion++;
        frame = undefined;
        const screen = el("screen");
        screen.width = 0;
        screen.hidden = true;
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
        selectedId = current.id;
        await api(current.id + "/stop", {});
        clearScreen();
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
        clearScreen();
      });
    </script>
  </body>
</html>`;
}
