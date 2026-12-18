// rakazo@e64d732 (Apache-2.0): apps/web/src/components/teach/TeachRecordingChrome.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (10-minute recording chrome, default-on protected input, hairline rows).
// OpenMausBot@3aec210 (Apache-2.0): src/components/remote-desktop-panel.tsx and
// src/components/SettingsPrimitives.tsx (desktop viewport and rounded surface cards).
// Codync@9dae3e2 (Apache-2.0): apps/desktop/src/renderer/components/RecordingPill.tsx (recording status pill).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (master-detail surfaces).
// Adapted to the Kada Settings shell, theme tokens, and existing teaching session protocol.
import { kadaWebTheme } from "../web-theme.js";
import { brandIcon } from '../brand-icons.js';
import { settingsSidebarScript, workspaceSettingsStyle } from "../workspace-settings.js";
import { settingsProductRailMarkup } from "../workbench-product-shell.js";
import { masterDetailSurface, settingsEmptyCard, settingsPageHeader } from '../settings-components.js';
import { workspaceIcon } from '../workspace-shell.js';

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
      .settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
      .teaching-crumb { display: inline-flex; align-items: center; gap: var(--settings-space-2); color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; }
      .teaching-crumb > span { color: color-mix(in srgb, var(--muted) 55%, transparent); }
      .settings-management .teaching-titlebar #mode-pill[data-recording] { color: var(--error); background: var(--error-bg); }
      .teaching-page {     color: var(--ink); font-size: var(--settings-font-body);line-height:var(--line-body); }
      .teaching-page [hidden] { display: none !important; }
      .teaching-page :is(h1,h2,h3,p) { margin: 0; }
      .teaching-page :is(#teaching-overview,.teaching-meta) { margin-top: var(--settings-space-1); color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); }
      .teaching-page .teaching-mono { font-family:var(--mono-font); }
      .teaching-page :is(.teaching-actions,.teaching-card-head,.teaching-head-copy,.teaching-form-foot,.teaching-title-line,.teaching-save) {
        display: flex; align-items: center; gap: var(--settings-space-2); flex-wrap: wrap; min-width: 0;
      }
      .teaching-page :is(.teaching-card-head,.teaching-form-foot,.teaching-save) { justify-content: space-between; }
      .teaching-form-foot button { margin-inline-start: auto; }
      .teaching-page :is(.teaching-card-head,.teaching-switch,.teaching-save,.teaching-draft-rail) { background: transparent; }
      .teaching-page button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-3); border-radius: var(--settings-radius-control); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 500; }
      .teaching-page button.primary { border-color: var(--primary); background: var(--primary); color: var(--primary-fg); }
      .teaching-page button.primary:hover:enabled { background: var(--primary-hover); }
      .teaching-page :is(.teaching-actions,.teaching-save) button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); border-radius: var(--settings-radius-control); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
      .teaching-page :is(.teaching-fields,#drafts) { min-width: 0; margin: 0; border-radius: var(--settings-radius-card); }
      .teaching-page > .teaching-fields { border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none; }
      .teaching-page #drafts { display: flex; flex-direction: column; }
      .settings-content .settings-split > .teaching-detail-pane { padding: 0; }
      .teaching-card-head { padding: var(--settings-space-2) var(--settings-space-4); border-bottom: 1px solid var(--line); }
      .settings-list-tools .teaching-card-head { padding: 0; border: 0; }
      .teaching-card-head :is(h2,strong), .teaching-no-driver h2 { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
      .teaching-page small { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
      .teaching-page #recording-name { overflow-wrap: anywhere; }
      .teaching-page :is(.teaching-form-body,.teaching-console,.teaching-no-driver) { display: grid; gap: var(--settings-space-2); padding: var(--settings-space-3) var(--settings-space-4) var(--settings-space-3); }
      .teaching-page .teaching-no-driver { gap: var(--settings-space-1); }
      .teaching-page .teaching-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--settings-space-2); }
      .teaching-field { display: grid; gap: var(--settings-space-1); min-width: 0; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
      .teaching-page .teaching-field :is(input,select,textarea) {
        box-sizing:border-box;width:100%;min-width:0;color:var(--ink);font-size:var(--settings-font-control);line-height:var(--line-control);font-weight:400;
      }
      .teaching-page .teaching-field :is(input,select) { min-height:var(--settings-control-height); }
      .teaching-page .teaching-field :is(input,textarea) { padding: var(--settings-space-1) var(--settings-space-2); }
      .teaching-page .teaching-field textarea { min-height: 52px; resize: vertical; }
      .teaching-page #status:not(:empty) { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border-color: var(--brand-border); border-radius: var(--settings-radius-control); background: var(--brand-soft); color: var(--brand-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: pre-wrap; overflow-wrap: anywhere; }

      .teaching-screen { margin: var(--settings-space-3) var(--settings-space-4) 0; overflow: hidden; border: 1px solid var(--line); border-radius: var(--settings-radius-control); background: var(--panel); }
      #screen { display: block; width: 100%; height: auto; touch-action: none; cursor: crosshair; }
      #screen:not([hidden]) + .teaching-screen-hint { display: none; }
      .teaching-screen-hint { display:grid;place-content:center;justify-items:center;gap:var(--settings-space-1);min-height:112px;padding:var(--settings-space-4);background:var(--panel);color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--line-caption);text-align:center; }
      .teaching-icon { width: 15px; height: 15px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
      .teaching-screen-hint .teaching-icon { width: 22px; height: 22px; }
      .teaching-page .teaching-switch { display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-2); min-height: var(--settings-control-height); padding: var(--settings-space-2) 0; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; font-size: var(--settings-font-caption);line-height:var(--line-caption); cursor: pointer; }
      .teaching-page .teaching-switch input { width: 34px; height: 19px; min-height: 19px; }
      .teaching-page .teaching-switch input::before { width: 15px; height: 15px; }
      .teaching-page .teaching-switch input:checked { background: var(--brand); }
      .teaching-page .teaching-switch input:checked::before { transform: translateX(15px); }
      .teaching-page .teaching-shortcut { display: flex; align-items: end; gap: var(--settings-space-2); }
      .teaching-shortcut .teaching-field { width: min(100%, 130px); }
      .teaching-page #shortcut { min-height: 31px; }
      .teaching-page .teaching-badge { display: inline-flex; align-items: center; flex: none; gap: var(--settings-space-1); min-height: 19px; padding: 0 var(--settings-space-2); border: 1px solid; border-radius: var(--settings-radius-pill); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
      .teaching-badge.mint { border-color: color-mix(in srgb, var(--mint-ink) 20%, transparent); background: var(--mint-bg); color: var(--mint-ink); }
      .teaching-badge.warn { border-color: color-mix(in srgb, var(--amber-ink) 28%, transparent); background: var(--amber-bg); color: var(--amber-ink); }
      .teaching-badge.danger { border-color: color-mix(in srgb, var(--error) 20%, transparent); background: var(--error-bg); color: var(--error); }

      .teaching-draft-rail { min-width: 0; border-inline-end: 1px solid var(--line); }
      .teaching-filters { display: flex; gap: var(--settings-space-1); }
      .teaching-page .teaching-filters button { flex: 1; min-height: var(--settings-control-height); padding: 0 var(--settings-space-1); border-color: var(--line); border-radius:var(--settings-radius-control); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: nowrap; }
      .teaching-filters button[aria-pressed="true"] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 600; }
      .teaching-page #draft-list .teaching-draft-item { display: flex; align-items: flex-start; gap: var(--settings-space-2); width: 100%; margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border: 0; border-bottom: 1px solid var(--line); border-inline-start: 2px solid transparent; border-radius: 0; background: transparent; text-align: start; }
      .teaching-page #draft-list .teaching-draft-item:hover:enabled { background: var(--hover); }
      .teaching-page #draft-list .teaching-draft-item[aria-current="true"] { border-inline-start-color: var(--brand); background: var(--brand-soft); }
      .teaching-draft-item[aria-current="true"] strong { color: var(--brand-ink); }
      .teaching-draft-item .c1-dot { margin-top: var(--settings-space-1); }
      .teaching-draft-item > span:last-child { min-width: 0; }
      .teaching-draft-item :is(strong,small) { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .teaching-draft-item strong { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
      .teaching-draft-item small { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
      .teaching-page #draft-list button:focus-visible { outline-offset: -2px; }

      .teaching-detail { display: flex; flex-direction: column; gap: var(--settings-space-3); min-width: 0; padding: var(--settings-space-3) var(--settings-space-4) var(--settings-space-4); overflow-wrap: anywhere; }
      .teaching-detail > .settings-empty { flex: 1; min-height: 0; }
      .teaching-detail-head { display: flex; align-items: flex-start; gap: var(--settings-space-2); }
      .teaching-detail-head > div { min-width: 0; }
      .teaching-lead-tile { display: inline-grid; place-items: center;   flex: none; border: 1px solid var(--brand-border);   color: var(--brand-ink); }
      .teaching-title-line h3 { font-size: var(--settings-font-section);line-height:var(--line-section); font-weight: 650; }
      .teaching-page .teaching-steps { margin: 0; padding: 0; list-style: none; border: 0; border-radius: 0; background: transparent; }
      .teaching-steps > li { display: flex; align-items: flex-start; gap: var(--settings-space-2); padding: var(--settings-space-2) var(--settings-space-3); border-bottom: 1px solid var(--line); font-size: var(--settings-font-control);line-height:var(--line-control); }
      .teaching-steps > li:last-child { border-bottom: 0; }
      .teaching-step-number { display: inline-grid; place-items: center; width: 19px; height: 19px; flex: none; margin-top: var(--settings-space-1); border-radius: 50%; background: var(--brand-soft); color: var(--brand-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 650; }
      .teaching-page .teaching-disclosure { padding: 0; border: 0; border-top: 1px solid var(--line); border-radius: 0; background: transparent; }
      .teaching-disclosure > summary { padding: var(--settings-space-2) 0; font-size: var(--settings-font-control);line-height:var(--line-control); cursor: pointer; }
      .teaching-review { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--settings-space-2) var(--settings-space-3); margin: 0; padding: var(--settings-space-2) 0 var(--settings-space-3); border-top: 1px solid var(--line); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
      .teaching-review dt { color: var(--muted); font-weight: 550; }
      .teaching-review dd { margin: 0; white-space: pre-wrap; }
      .teaching-save { margin-top: auto; padding: var(--settings-space-3) 0; border: 0; border-top: 1px solid var(--line); border-radius: 0; }
      .teaching-save > div { min-width: 0; }
      .teaching-save :is(strong,small) { display: block; }
      .teaching-save strong { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
      @media (max-width: 680px) {
        .teaching-page :is(.teaching-switch,.teaching-disclosure > summary) { min-height: var(--settings-control-height); }
        .teaching-page .teaching-field :is(input,select,textarea) { min-height: var(--settings-control-height); font-size: var(--settings-font-section); line-height: var(--line-section); }
        .teaching-page button, .teaching-page :is(.teaching-actions,.teaching-filters,.teaching-save) button, .teaching-page #shortcut { min-height: var(--settings-control-height); }
      }
      @media (max-width: 660px) {
        .teaching-page :is(.teaching-form-grid,.teaching-split) { grid-template-columns: minmax(0, 1fr); }
        .teaching-draft-rail { border-inline-end: 0; border-bottom: 1px solid var(--line); }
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
        ${settingsPageHeader({ title: '示范教助手', subtitle: '演示操作，审阅后保存为助手技能。', subtitleId: 'teaching-overview', actions: '<button id="new-teaching" class="primary" type="button" disabled>新建示范</button>' })}
        <div hidden><span id="profile-count"></span><span id="draft-count"></span><span id="saved-count"></span></div>
        <p id="status" role="status" aria-live="polite" hidden></p>
        <form id="create" class="teaching-fields c1-surface" aria-labelledby="create-title" hidden>
          <header class="teaching-card-head">
            <div class="teaching-head-copy">
              <h2 id="create-title">新建桌面示范</h2>
              <small id="name-rule">技能名称仅限小写字母、数字与短横线</small>
            </div>
          </header>
          <div class="teaching-form-body">
            <div class="teaching-form-grid">
              <label class="teaching-field">技能名称
                <input id="name" class="teaching-mono" aria-describedby="name-rule" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxlength="64">
              </label>
              <label class="teaching-field">已有桌面<select id="profile"></select></label>
            </div>
            <label class="teaching-field">示范目标<textarea id="goal" required maxlength="300"></textarea></label>
            <div class="teaching-form-foot">
              <small>录制过程限时 10 分钟，敏感输入默认开启且不写入步骤。</small>
              <button id="cancel-teaching" type="button">取消</button>
              <button class="primary" type="submit">接管并开始示范</button>
            </div>
          </div>
        </form>
        <section id="no-driver" class="teaching-no-driver" aria-labelledby="no-driver-title" hidden>
          <h2 id="no-driver-title">暂无已授权桌面</h2>
          <p class="teaching-meta">请在原电脑配置并授权桌面驱动，再重新打开此页开始示范。</p>
        </section>
        <section id="recording" class="teaching-fields c1-surface" aria-labelledby="recording-label recording-name" hidden>
          <header class="teaching-card-head">
            <div class="teaching-head-copy">
              <span id="recording-label" class="teaching-badge danger settings-badge"><span class="c1-dot" data-state="error" aria-hidden="true"></span>正在录制</span>
              <strong id="recording-name" class="teaching-mono"></strong>
              <small>录制限时 10 分钟，输入结果未知时请核对自动更新的画面</small>
            </div>
            <div class="teaching-actions">
              <button id="stop" class="primary" type="button">停止录制</button>
            </div>
          </header>
          <div class="teaching-screen">
            <canvas id="screen" hidden role="img" aria-label="原桌面画面"></canvas>
            <div class="teaching-screen-hint">
              <svg class="teaching-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>
              <span>进入录制或完成操作后会自动读取桌面画面。在画面中点击即可定位。</span>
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
        <section id="drafts" aria-labelledby="drafts-title">
          ${masterDetailSurface({ id: 'teaching-master-detail', empty: true, listLabel: '示范记录', listClassName: 'teaching-draft-rail', detailClassName: 'teaching-detail-pane', splitClassName: 'teaching-split', list: String.raw`
          <div class="settings-list-tools"><header class="teaching-card-head">
            <div class="teaching-head-copy">
              <h2 id="drafts-title">示范记录</h2>
              <small id="drafts-summary">读取中…</small>
            </div>
          </header>
              <div id="draft-filters" class="teaching-filters" role="group" aria-label="筛选示范记录">
                <button type="button" data-filter="all" aria-pressed="true">全部</button>
                <button type="button" data-filter="draft" aria-pressed="false">待审阅</button>
                <button type="button" data-filter="saved" aria-pressed="false">已保存</button>
              </div></div>
              <nav id="draft-list" aria-label="示范记录"></nav>
              <div id="draft-list-empty" class="settings-list-empty" hidden><strong>暂无示范记录</strong><p>新的示范记录会显示在这里。</p></div>
            `, detail: String.raw`<section id="draft-detail" class="teaching-detail" aria-label="记录详情">${settingsEmptyCard({ icon: workspaceIcon('product-skills'), title: '选择示范记录', description: '查看步骤并保存为助手技能。' })}</section>`, emptyState: settingsEmptyCard({ icon: workspaceIcon('product-skills'), title: '还没有示范记录', description: '演示一次操作，让助手学会新的方法。', actions: '<button id="teaching-empty-new" type="button" disabled>新建示范</button>' }) })}
        </section>
      </div>
    </main>
    <template id="teaching-record-icon">
      ${brandIcon('teach')}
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
      let creating = false;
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
          try { await observe(); }
          catch (error) {
            frame = undefined;
            showStatus([el("status").textContent, "画面读取失败：" + error.message].filter(Boolean).join(" "));
          }
          busy = false;
          document.querySelectorAll("button").forEach(button => button.disabled = false);
          for (const id of ["new-teaching", "teaching-empty-new"]) el(id).disabled = !state?.profiles.length || !!current;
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
          const hasRecords = !!el("draft-list").querySelector("button");
          const title = hasRecords ? "选择示范记录" : "暂无示范记录";
          const empty = settingsEmptyState(title, !hasRecords && current ? "停止录制后，可在这里审阅示范草稿。" : "接管已有桌面后开始演示。");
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
        el("draft-list-empty").hidden = !state || Boolean(visible);
      }

      function renderLibrary() {
        const prior = selectedId;
        const list = el("draft-list");
        list.replaceChildren();
        const items = state.items.filter(row => row.status !== "recording");
        el("teaching-master-detail").dataset.empty = String(items.length === 0);
        el("drafts").hidden = items.length === 0 && (Boolean(current) || creating);
        el("drafts-summary").textContent = items.length + " 条记录";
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
        if (current) creating = false;
        el("create").hidden = !creating || !profileCount || !!current;
        el("no-driver").hidden = !!profileCount || !!current;
        el("recording").hidden = !current;
        el("recording-name").textContent = current ? current.name : "";
        el("teaching-overview").textContent = current ? "正在录制，停止后即可审阅步骤。" : "演示操作，审阅后保存为助手技能。";
        for (const id of ["new-teaching", "teaching-empty-new"]) el(id).disabled = !profileCount || !!current;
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
        if (result.unknown) throw new Error("原输入结果未知；请核对自动更新的画面，不要重复输入。");
      }

      for (const id of ["new-teaching", "teaching-empty-new"]) el(id).onclick = () => {
        if (busy || current || !state?.profiles.length) return;
        creating = true;
        el("create").hidden = false;
        renderLibrary();
        el("name").focus();
      };
      el("cancel-teaching").onclick = () => {
        if (busy) return;
        creating = false;
        el("create").hidden = true;
        renderLibrary();
        el("new-teaching").focus();
      };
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
        });
      };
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

      void perform(async () => {
        if (ticket) {
          token = (await api("session", { ticket })).token;
          sessionStorage.setItem("kada-teaching", token);
        }
        await load();
      });
      addEventListener("pagehide", () => {
        el("text").value = "";
        el("keys").value = "";
        clearScreen();
      });
    </script>
  </body>
</html>`;
}
