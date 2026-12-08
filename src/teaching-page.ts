// rakazo@e64d732 (Apache-2.0): apps/web/src/components/teach/TeachRecordingChrome.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (10-minute recording chrome, default-on protected input, hairline rows).
// OpenMausBot@3aec210 (Apache-2.0): src/components/remote-desktop-panel.tsx and
// src/components/SettingsPrimitives.tsx (desktop viewport and rounded surface cards).
// Codync@9dae3e2 (Apache-2.0): apps/desktop/src/renderer/components/RecordingPill.tsx (recording status pill).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (KPI strip and master-detail surfaces).
// Adapted to the Kada Settings shell, theme tokens, and existing teaching session protocol.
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
      .settings-shell .settings-window { min-width: 0; background: var(--inspector-bg, #f7f8fa); }
      .teaching-crumb { display: inline-flex; align-items: center; gap: 8px; color: var(--muted, #556274); font-size: 12.5px; font-weight: 500; }
      .teaching-crumb > span { color: color-mix(in srgb, var(--muted, #556274) 55%, transparent); }
      .settings-management .teaching-titlebar #mode-pill[data-recording] { color: var(--error, #b42318); background: var(--error-bg, #feecec); }
      .teaching-page { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 14px; color: var(--ink, #17202e); font-size: 13.5px; }
      .teaching-page [hidden] { display: none !important; }
      .teaching-page :is(h1,h2,h3,p) { margin: 0; }
      .teaching-page :is(#teaching-overview,.teaching-meta) { margin-top: 3px; color: var(--muted, #556274); font-size: 12.5px; }
      .teaching-page .teaching-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
      .teaching-page :is(.teaching-actions,.teaching-card-head,.teaching-head-copy,.teaching-form-foot,.teaching-title-line,.teaching-save) {
        display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0;
      }
      .teaching-page :is(.teaching-card-head,.teaching-form-foot,.teaching-save) { justify-content: space-between; }
      .teaching-form-foot button { margin-inline-start: auto; }
      .teaching-page :is(.teaching-card-head,.teaching-switch,.teaching-save,.teaching-draft-rail) { background: var(--inspector-bg, #f7f8fa); }
      .teaching-page button { min-height: 30px; padding: 4px 11px; border-radius: 8px; font-size: 12px; font-weight: 500; }
      .teaching-page button.primary { border-color: var(--primary, #1f242d); background: var(--primary, #1f242d); color: var(--primary-fg, #fff); }
      .teaching-page button.primary:hover:enabled { background: var(--primary-hover, #323946); }
      .teaching-page :is(.teaching-actions,.teaching-save) button { min-height: 26px; padding: 3px 9px; border-radius: 7px; font-size: 11.5px; }
      .teaching-page .teaching-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; font-variant-numeric: tabular-nums; }
      .teaching-page .teaching-kpi { padding: 11px 14px; border-radius: 11px; }
      .teaching-kpi span { display: block; color: var(--muted, #556274); font-size: 11.5px; }
      .teaching-kpi strong { display: block; margin-top: 2px; font-size: 18px; line-height: 1.25; font-weight: 650; }
      .teaching-page :is(.teaching-fields,#drafts) { min-width: 0; margin: 0; border-radius: 12px; }
      .teaching-card-head { padding: 10px 15px; border-bottom: 1px solid var(--line, rgba(15, 23, 42, .09)); }
      .teaching-card-head :is(h2,strong), .teaching-no-driver h2 { font-size: 13px; font-weight: 600; }
      .teaching-page small { color: var(--muted, #556274); font-size: 11.5px; }
      .teaching-page #recording-name { overflow-wrap: anywhere; }
      .teaching-page :is(.teaching-form-body,.teaching-console,.teaching-no-driver) { display: grid; gap: 10px; padding: 13px 15px 14px; }
      .teaching-page .teaching-no-driver { gap: 3px; }
      .teaching-page .teaching-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .teaching-field { display: grid; gap: 3px; min-width: 0; color: var(--muted, #556274); font-size: 11.5px; font-weight: 550; }
      .teaching-page .teaching-field :is(input,select,textarea) {
        box-sizing: border-box; width: 100%; min-width: 0; border: 1px solid var(--control-line, rgba(15, 23, 42, .14));
        border-radius: 7px; background-color: var(--surface, #fff); color: var(--ink, #17202e); font-size: 12.5px; font-weight: 400;
      }
      .teaching-page .teaching-field :is(input,select) { min-height: 31px; }
      .teaching-page .teaching-field :is(input,textarea) { padding: 6px 9px; }
      .teaching-page .teaching-field textarea { min-height: 52px; resize: vertical; }
      .teaching-page #status:not(:empty) { margin: 0; padding: 8px 12px; border-color: var(--brand-border, rgba(112, 64, 191, .24)); border-radius: 9px; background: var(--brand-soft, rgba(112, 64, 191, .09)); color: var(--brand-ink, #572da6); font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; }

      .teaching-screen { margin: 12px 15px 0; overflow: hidden; border: 1px solid var(--line, rgba(15, 23, 42, .09)); border-radius: 10px; background: var(--panel, #f3f5f8); }
      #screen { display: block; width: 100%; height: auto; touch-action: none; cursor: crosshair; }
      #screen:not([hidden]) + .teaching-screen-hint { display: none; }
      .teaching-screen-hint { display: grid; place-content: center; justify-items: center; gap: 6px; min-height: 112px; padding: 18px; background: linear-gradient(135deg, var(--panel, #f3f5f8), color-mix(in srgb, var(--panel, #f3f5f8) 95%, var(--ink, #17202e))); color: var(--muted, #556274); font-size: 12px; text-align: center; }
      .teaching-icon { width: 15px; height: 15px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
      .teaching-screen-hint .teaching-icon { width: 22px; height: 22px; }
      .teaching-page .teaching-switch { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 7px 11px; border: 1px solid var(--line, rgba(15, 23, 42, .09)); border-radius: 8px; font-size: 12px; cursor: pointer; }
      .teaching-page .teaching-switch input { width: 34px; height: 19px; min-height: 19px; }
      .teaching-page .teaching-switch input::before { width: 15px; height: 15px; }
      .teaching-page .teaching-switch input:checked { background: var(--brand, #7040bf); }
      .teaching-page .teaching-switch input:checked::before { transform: translateX(15px); }
      .teaching-page .teaching-shortcut { display: flex; align-items: end; gap: 7px; }
      .teaching-shortcut .teaching-field { width: min(100%, 130px); }
      .teaching-page #shortcut { min-height: 31px; }
      .teaching-page .teaching-badge { display: inline-flex; align-items: center; flex: none; gap: 5px; min-height: 19px; padding: 0 7px; border: 1px solid; border-radius: 999px; font-size: 11px; font-weight: 550; }
      .teaching-badge.mint { border-color: color-mix(in srgb, var(--mint-ink, #0f764b) 20%, transparent); background: var(--mint-bg, #e7f8ef); color: var(--mint-ink, #0f764b); }
      .teaching-badge.warn { border-color: color-mix(in srgb, var(--amber-ink, #9a4d09) 28%, transparent); background: var(--amber-bg, #fef7e6); color: var(--amber-ink, #9a4d09); }
      .teaching-badge.danger { border-color: color-mix(in srgb, var(--error, #b42318) 20%, transparent); background: var(--error-bg, #feecec); color: var(--error, #b42318); }

      .teaching-split { display: grid; grid-template-columns: minmax(150px, min(33%, 214px)) minmax(0, 1fr); min-height: 290px; }
      .teaching-draft-rail { min-width: 0; border-inline-end: 1px solid var(--line, rgba(15, 23, 42, .09)); }
      .teaching-filters { display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid var(--line, rgba(15, 23, 42, .09)); }
      .teaching-page .teaching-filters button { flex: 1; min-height: 23px; padding: 0 4px; border-color: var(--line, rgba(15, 23, 42, .09)); border-radius: 999px; color: var(--muted, #556274); font-size: 11px; white-space: nowrap; }
      .teaching-filters button[aria-pressed="true"] { border-color: var(--brand-border, rgba(112, 64, 191, .24)); background: var(--brand-soft, rgba(112, 64, 191, .09)); color: var(--brand-ink, #572da6); font-weight: 600; }
      .teaching-page #draft-list .teaching-draft-item { display: flex; align-items: flex-start; gap: 8px; width: 100%; margin: 0; padding: 10px 12px; border: 0; border-bottom: 1px solid var(--line, rgba(15, 23, 42, .09)); border-inline-start: 2px solid transparent; border-radius: 0; background: transparent; text-align: start; }
      .teaching-page #draft-list .teaching-draft-item:hover:enabled { background: var(--hover, rgba(15, 23, 42, .036)); }
      .teaching-page #draft-list .teaching-draft-item[aria-current="true"] { border-inline-start-color: var(--brand, #7040bf); background: var(--brand-soft, rgba(112, 64, 191, .09)); }
      .teaching-draft-item[aria-current="true"] strong { color: var(--brand-ink, #572da6); }
      .teaching-draft-item .c1-dot { margin-top: 6px; }
      .teaching-draft-item > span:last-child { min-width: 0; }
      .teaching-draft-item :is(strong,small) { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .teaching-draft-item strong { font-size: 12.5px; font-weight: 600; }
      .teaching-draft-item small { font-size: 11px; }
      .teaching-page #draft-list button:focus-visible { outline-offset: -2px; }
      .teaching-page #draft-list-empty { padding: 10px 12px; color: var(--muted, #556274); font-size: 11.5px; }

      .teaching-detail { display: flex; flex-direction: column; gap: 11px; min-width: 0; padding: 14px 16px 16px; overflow-wrap: anywhere; }
      .teaching-detail > .settings-empty { flex: 1; min-height: 0; }
      .teaching-detail-head { display: flex; align-items: flex-start; gap: 10px; }
      .teaching-detail-head > div { min-width: 0; }
      .teaching-lead-tile { display: inline-grid; place-items: center; width: 32px; height: 32px; flex: none; border: 1px solid var(--brand-border, rgba(112, 64, 191, .24)); border-radius: 8px; background: var(--brand-soft, rgba(112, 64, 191, .09)); color: var(--brand-ink, #572da6); }
      .teaching-title-line h3 { font-size: 14.5px; font-weight: 650; }
      .teaching-steps { margin: 0; padding: 0; list-style: none; border-radius: 10px; }
      .teaching-steps > li { display: flex; align-items: flex-start; gap: 9px; padding: 8px 12px; border-bottom: 1px solid var(--line, rgba(15, 23, 42, .09)); font-size: 12.5px; }
      .teaching-steps > li:last-child { border-bottom: 0; }
      .teaching-step-number { display: inline-grid; place-items: center; width: 19px; height: 19px; flex: none; margin-top: 1px; border-radius: 50%; background: var(--brand-soft, rgba(112, 64, 191, .09)); color: var(--brand-ink, #572da6); font-size: 11px; font-weight: 650; }
      .teaching-page .teaching-disclosure { padding: 0 12px; border-radius: 10px; }
      .teaching-disclosure > summary { padding: 8px 0; font-size: 12.5px; cursor: pointer; }
      .teaching-review { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px 12px; margin: 0; padding: 9px 0 12px; border-top: 1px solid var(--line, rgba(15, 23, 42, .09)); font-size: 12px; }
      .teaching-review dt { color: var(--muted, #556274); font-weight: 550; }
      .teaching-review dd { margin: 0; white-space: pre-wrap; }
      .teaching-save { margin-top: auto; padding: 10px 13px; border: 1px solid var(--line, rgba(15, 23, 42, .09)); border-radius: 10px; }
      .teaching-save > div { min-width: 0; }
      .teaching-save :is(strong,small) { display: block; }
      .teaching-save strong { font-size: 12.5px; font-weight: 600; }
      @media (max-width: 680px) {
        .teaching-page button, .teaching-page :is(.teaching-actions,.teaching-filters,.teaching-save) button, .teaching-page #shortcut { min-height: 44px; }
      }
      @media (max-width: 660px) {
        .teaching-page :is(.teaching-kpis,.teaching-form-grid,.teaching-split) { grid-template-columns: minmax(0, 1fr); }
        .teaching-draft-rail { border-inline-end: 0; border-bottom: 1px solid var(--line, rgba(15, 23, 42, .09)); }
      }
    </style>
  </head>
  <body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">
    ${settingsProductRailMarkup({ panel: 'teaching' })}
    <main class="settings-window">
      <header class="kada-titlebar teaching-titlebar">
        <a class="settings-back" href="/workbench?view=settings">← 返回设置</a>
        <span class="teaching-crumb"><span aria-hidden="true">/</span>示范教助手</span>
        <p id="mode-pill">读取中…</p>
      </header>
      <div class="settings-content teaching-page">
        <header>
          <h1 class="settings-page-title">示范教助手</h1>
          <p id="teaching-overview">演示桌面操作并自动整理为步骤草稿，经你审阅后再保存为项目 Skill。</p>
        </header>
        <div class="teaching-kpis" role="group" aria-label="示范概览">
          <div class="c1-surface teaching-kpi"><span>可用桌面驱动</span><strong id="profile-count">—</strong></div>
          <div class="c1-surface teaching-kpi"><span>草稿待审阅</span><strong id="draft-count">—</strong></div>
          <div class="c1-surface teaching-kpi"><span>已保存 Skill</span><strong id="saved-count">—</strong></div>
        </div>
        <p id="status" role="status" aria-live="polite" hidden></p>
        <form id="create" class="teaching-fields c1-surface" aria-labelledby="create-title" hidden>
          <header class="teaching-card-head">
            <div class="teaching-head-copy">
              <h2 id="create-title">新建桌面示范</h2>
              <small id="name-rule">Skill 名称仅限小写字母、数字与短横线</small>
            </div>
          </header>
          <div class="teaching-form-body">
            <div class="teaching-form-grid">
              <label class="teaching-field">Skill 名称
                <input id="name" class="teaching-mono" aria-describedby="name-rule" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxlength="64">
              </label>
              <label class="teaching-field">已有桌面<select id="profile"></select></label>
            </div>
            <label class="teaching-field">示范目标<textarea id="goal" required maxlength="300"></textarea></label>
            <div class="teaching-form-foot">
              <small>录制过程限时 10 分钟，敏感输入默认开启且不写入步骤。</small>
              <button class="primary" type="submit">接管并开始示范</button>
            </div>
          </div>
        </form>
        <section id="no-driver" class="teaching-no-driver c1-surface" aria-labelledby="no-driver-title" hidden>
          <h2 id="no-driver-title">暂无已授权桌面</h2>
          <p class="teaching-meta">请在原电脑配置并授权桌面驱动，再重新打开此页开始示范。</p>
        </section>
        <section id="recording" class="teaching-fields c1-surface" aria-labelledby="recording-label recording-name" hidden>
          <header class="teaching-card-head">
            <div class="teaching-head-copy">
              <span id="recording-label" class="teaching-badge danger"><span class="c1-dot" data-state="error" aria-hidden="true"></span>正在录制</span>
              <strong id="recording-name" class="teaching-mono"></strong>
              <small>录制限时 10 分钟，输入结果未知时先刷新画面</small>
            </div>
            <div class="teaching-actions">
              <button id="frame" type="button">刷新画面</button>
              <button id="stop" class="primary" type="button">停止录制</button>
            </div>
          </header>
          <div class="teaching-screen">
            <canvas id="screen" hidden role="img" aria-label="原桌面画面"></canvas>
            <div class="teaching-screen-hint">
              <svg class="teaching-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>
              <span>点击「刷新画面」读取原桌面帧。在画面中点击即可定位。</span>
            </div>
          </div>
          <div class="teaching-console">
            <label class="teaching-switch">
              <span><strong>敏感输入</strong> · 文字与按键不写入步骤</span>
              <input id="sensitive" type="checkbox" role="switch" aria-describedby="sensitive-note" checked>
            </label>
            <small id="sensitive-note">输入密码或验证码前请保持开启。</small>
            <label class="teaching-switch">输入后按 Enter<input id="enter" type="checkbox" role="switch"></label>
            <label class="teaching-field">文字<textarea id="text" autocomplete="off" autocapitalize="none" spellcheck="false"></textarea></label>
            <div class="teaching-actions">
              <button id="type" type="button">输入文字</button>
              <button id="up" type="button">向上滚动</button>
              <button id="down" type="button">向下滚动</button>
            </div>
            <div class="teaching-shortcut teaching-actions">
              <label class="teaching-field">快捷键<input id="keys" class="teaching-mono" placeholder="Ctrl+S" autocomplete="off"></label>
              <button id="shortcut" type="button">发送</button>
            </div>
          </div>
        </section>
        <section id="drafts" class="c1-surface" aria-labelledby="drafts-title">
          <header class="teaching-card-head">
            <div class="teaching-head-copy">
              <h2 id="drafts-title">示范记录</h2>
              <small id="drafts-summary">读取中…</small>
            </div>
          </header>
          <div class="teaching-split">
            <aside class="teaching-draft-rail">
              <div id="draft-filters" class="teaching-filters" role="group" aria-label="筛选示范记录">
                <button type="button" data-filter="all" aria-pressed="true">全部</button>
                <button type="button" data-filter="draft" aria-pressed="false">待审阅</button>
                <button type="button" data-filter="saved" aria-pressed="false">已保存</button>
              </div>
              <nav id="draft-list" aria-label="示范记录"></nav>
              <p id="draft-list-empty" hidden>此筛选下暂无记录。</p>
            </aside>
            <section id="draft-detail" class="teaching-detail" aria-label="记录详情">
              <div class="settings-empty"><strong>选择示范记录</strong></div>
            </section>
          </div>
        </section>
      </div>
    </main>
    <template id="teaching-record-icon">
      <span class="teaching-lead-tile" aria-hidden="true">
        <svg class="teaching-icon" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3V9Z"/></svg>
      </span>
    </template>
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
      let draftFilter = "all";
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

      function showStatus(message) {
        const status = el("status");
        status.hidden = !message;
        status.textContent = message;
      }

      async function perform(work) {
        if (busy) return;
        busy = true;
        document.querySelectorAll("button").forEach(button => button.disabled = true);
        showStatus("");
        try {
          await work();
        } catch (error) {
          frame = undefined;
          showStatus(error.message);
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
          const hasRecords = !!el("draft-list").querySelector("button");
          const title = hasRecords ? "选择示范记录" : "暂无示范记录";
          empty.append(el("teaching-record-icon").content.cloneNode(true), node("strong", title));
          if (!hasRecords && current) empty.append(node("p", "停止录制后，可在这里审阅示范草稿。"));
          else if (!hasRecords && state.profiles.length) empty.append(node("p", "接管已有桌面后开始演示。"));
          detail.append(empty);
          return;
        }
        const saved = item.status === "saved";
        const head = node("div");
        head.className = "teaching-detail-head";
        const identity = node("div");
        const titleLine = node("div");
        titleLine.className = "teaching-title-line";
        const heading = node("h3", item.name);
        heading.className = "teaching-mono";
        const badge = node("span", saved ? "已保存" : "草稿待审阅");
        badge.className = saved ? "teaching-badge mint" : "teaching-badge warn";
        titleLine.append(heading, badge);
        const goal = node("p", item.goal);
        goal.className = "teaching-meta";
        identity.append(titleLine, goal);
        head.append(el("teaching-record-icon").content.cloneNode(true), identity);
        detail.append(head);
        if (item.playbook) {
          const steps = node("ol");
          steps.className = "c1-surface teaching-steps";
          steps.setAttribute("role", "list");
          for (const [index, step] of item.playbook.steps.entries()) {
            const entry = node("li");
            const number = node("span", index + 1);
            number.className = "teaching-step-number";
            number.setAttribute("aria-hidden", "true");
            entry.append(number, node("span", step));
            steps.append(entry);
          }
          const more = node("details");
          more.className = "teaching-disclosure";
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
        actions.className = "teaching-save";
        const copy = node("div");
        if (item.status === "draft") {
          copy.append(node("strong", "保存 Skill"), node("small", "先审阅示范步骤。"));
          const save = node("button", "已审阅，保存");
          save.className = "primary";
          save.type = "button";
          save.onclick = () => void perform(async () => {
            await api(item.id + "/save", { requestId: crypto.randomUUID(), confirmed: true });
            await load();
            showStatus("已保存为项目 Skill。");
          });
          actions.append(copy, save);
        } else if (saved) {
          const savedInfo = node("small", item.savedPath + " · " + item.savedVersion);
          savedInfo.className = "teaching-mono";
          copy.append(node("strong", "已保存 Skill"), savedInfo);
          const stored = node("span", "已入库");
          stored.className = "teaching-badge mint";
          actions.append(copy, stored);
        }
        detail.append(actions);
      }

      function applyDraftFilter() {
        let visible = false;
        for (const button of el("draft-list").querySelectorAll("button")) {
          button.hidden = draftFilter !== "all" && button.dataset.status !== draftFilter;
          if (!button.hidden) visible = true;
        }
        el("draft-list-empty").hidden = !state || draftFilter === "all" || visible;
      }

      function renderLibrary() {
        const prior = selectedId;
        const list = el("draft-list");
        list.replaceChildren();
        const items = state.items.filter(row => row.status !== "recording");
        el("drafts-summary").textContent = items.length + " 条记录 · 审阅后可保存为项目 Skill";
        for (const item of items) {
          const summary = node("button");
          summary.type = "button";
          summary.className = "teaching-draft-item";
          summary.dataset.id = item.id;
          summary.dataset.status = item.status;
          const saved = item.status === "saved";
          const copy = node("span");
          const name = node("strong", item.name);
          name.className = "teaching-mono";
          const statusLabel = saved ? "已保存" : "草稿待审阅";
          const stepCount = item.playbook ? item.playbook.steps.length + " 个步骤 · " : "";
          copy.append(name, node("small", stepCount + statusLabel));
          const dot = node("span");
          dot.className = "c1-dot";
          dot.dataset.state = saved ? "ready" : "warn";
          dot.setAttribute("aria-hidden", "true");
          summary.append(dot, copy);
          summary.onclick = () => { if (!busy) selectDraft(item); };
          list.append(summary);
        }
        selectDraft(items.find(item => item.id === prior));
        applyDraftFilter();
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

        const profileCount = state.profiles.length;
        current = state.items.find(row => row.status === "recording");
        el("profile-count").textContent = profileCount;
        el("draft-count").textContent = state.items.filter(row => row.status === "draft").length;
        el("saved-count").textContent = state.items.filter(row => row.status === "saved").length;
        const mode = el("mode-pill");
        mode.toggleAttribute("data-recording", !!current);
        mode.textContent = current ? "正在录制" : "已授权桌面 " + profileCount + " 台";
        el("create").hidden = !profileCount || !!current;
        el("no-driver").hidden = !!profileCount || !!current;
        el("recording").hidden = !current;
        el("recording-name").textContent = current ? current.name : "";
        el("teaching-overview").textContent = current ? "正在录制桌面示范，停止后可审阅步骤草稿。" :
          profileCount ? "演示桌面操作并自动整理为步骤草稿，经你审阅后再保存为项目 Skill。" :
          "授权桌面驱动后，即可录制示范并整理为项目 Skill。";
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
      const filters = el("draft-filters").querySelectorAll("button");
      for (const button of filters) {
        button.onclick = () => {
          draftFilter = button.dataset.filter;
          for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === button));
          applyDraftFilter();
        };
      }

      (async () => {
        if (ticket) {
          token = (await api("session", { ticket })).token;
          sessionStorage.setItem("kada-teaching", token);
        }
        await load();
      })().catch(error => showStatus(error.message));
      addEventListener("pagehide", () => {
        el("text").value = "";
        el("keys").value = "";
        clearScreen();
      });
    </script>
  </body>
</html>`;
}
