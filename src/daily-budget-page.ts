import { kadaWebTheme } from './web-theme.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

export const budgetSummaryScript = String.raw`
function budgetSummary(state) {
  const money = value => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'USD', minimumFractionDigits: 4, maximumFractionDigits: 6 }).format(value);
  return {
    used: money(state.usedUsd), remaining: state.remainingUsd === null ? '未设上限' : money(state.remainingUsd),
    limit: state.limitUsd === null ? '未设上限' : money(state.limitUsd),
    tokens: new Intl.NumberFormat('zh-CN').format(state.tokens),
    reset: new Intl.DateTimeFormat('zh-CN', { timeZone: state.timeZone, month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(state.resetsAt)) + ' · ' + state.timeZone,
    pricing: state.priceKnown ? '按 Pi 使用量估算。供应商账单与在途费用可能不同。' : '含未定价模型，费用估算可能不完整。',
  };
}
`;

export const dailyBudgetScript = String.raw`
${budgetSummaryScript}
const el = id => document.getElementById(id);
let token = sessionStorage.getItem('kada-daily-budget'), busy = false, zoneReady = false;
const limit = el('limit'), autoPause = el('budget-auto-pause');
const guard = workspaceUnsaved(() => ({ limit: limit.value, autoPause: autoPause.checked, zone: el('zone').value }));
autoPause.addEventListener('change', () => {
  limit.required = autoPause.checked;
  if (!autoPause.checked) limit.value = '';
  else limit.focus();
});
limit.addEventListener('input', () => {
  autoPause.checked = limit.required = limit.value !== '' || limit.validity.badInput;
});
document.querySelectorAll('#budget-back, .product-rail a[href], .settings-nav-item[href]').forEach(link => {
  link.addEventListener('click', event => {
    if (busy || !guard.allow()) event.preventDefault(); else guard.discard();
  });
});
async function api(path, input) {
  const response = await fetch('/daily-budget/' + path, {
    method: input ? 'POST' : 'GET', headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(input ? { 'Content-Type': 'application/json' } : {}) },
    ...(input ? { body: JSON.stringify(input) } : {}),
  });
  const value = await response.json();
  if (!response.ok) throw new Error(response.status === 400 ? '请检查每日上限和时区；时区需为有效的 IANA 名称，例如 Asia/Shanghai。'
    : response.status === 401 ? '预算连接已失效，请从 Kada 重新打开每日预算。' : '暂时无法保存或读取预算，请重试。当前输入保留。');
  return value;
}
async function load() {
  const state = await api('state'), summary = budgetSummary(state);
  for (const key of ['used','remaining','limit','tokens','reset','pricing']) el('budget-' + key).textContent = summary[key];
  const ratio = state.limitUsd === null ? 0 : state.usedUsd / state.limitUsd;
  const nearLimit = ratio >= 0.8;
  const tone = state.blocked ? 'error' : nearLimit || !state.priceKnown ? 'warn' : state.limitUsd === null ? '' : 'ready';
  el('budget-dot').dataset.state = tone;
  const status = el('budget-state');
  status.textContent = state.blocked ? '已达上限，暂停新模型工作' : nearLimit ? '接近上限' : !state.priceKnown ? '费用估算不完整' : '';
  status.dataset.blocked = String(state.blocked);
  const progress = el('budget-progress');
  progress.hidden = state.limitUsd === null;
  progress.value = Math.min(1, ratio);
  progress.dataset.state = tone;
  progress.dataset.blocked = String(state.blocked);
  autoPause.checked = limit.required = state.limitUsd !== null;
  limit.value = state.limitUsd ?? ''; el('zone').value = state.timeZone;
  if (!zoneReady) { workspaceTimeZone(el('zone'), 'budget-time-zones'); zoneReady = true; }
  el('zone').dispatchEvent(new Event('input'));
  guard.reset(); el('budget-content').hidden = false;
}
el('form').addEventListener('submit', async event => {
  event.preventDefault(); if (busy) return;
  busy = true; workspaceButtonBusy(el('budget-save'), true); el('budget-fields').disabled = true;
  el('status').textContent = '正在保存…'; el('status').classList.remove('error');
  try {
    await api('save', { limitUsd: limit.value ? Number(limit.value) : null, timeZone: el('zone').value });
    await load(); el('status').textContent = '预算已保存。';
  } catch (error) { el('status').textContent = error.message; el('status').classList.add('error'); }
  finally { busy = false; el('budget-fields').disabled = false; workspaceButtonBusy(el('budget-save'), false); }
});
(async () => {
  const ticket = location.hash.slice(1); history.replaceState(null, '', location.pathname);
  if (ticket) { token = (await api('session', { ticket })).token; sessionStorage.setItem('kada-daily-budget', token); }
  await load();
})().catch(error => { el('status').textContent = error.message; el('status').classList.add('error'); });
`;

export const dailyBudgetPage = `<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>每日预算 · Kada</title>
<style>${kadaWebTheme}${workspaceSettingsStyle}
  .settings-shell .settings-window { display:flex; flex-direction:column; min-width:0; background:var(--inspector-bg); }
  .settings-management .budget-content { flex:1; min-height:0; width:min(100%,844px); overflow:auto; }
  .budget-overview { display:grid; justify-content:stretch; gap:10px; }
  .budget-overview .c1-hero-main { flex-wrap:wrap; }
  .budget-overview .c1-hero-copy { flex:1; }
  .budget-overview .c1-hero-title { flex-wrap:wrap; gap:4px 8px; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
  #budget-used { font-size:22px; }
  #budget-limit { font-weight:500; color:var(--muted); }
  #budget-progress { --budget-progress-color:var(--primary); appearance:none; display:block; width:100%; height:6px; border:0; border-radius:999px; overflow:hidden; background:var(--panel); accent-color:var(--budget-progress-color); }
  #budget-progress::-webkit-progress-bar { background:var(--panel); border-radius:999px; }
  #budget-progress::-webkit-progress-value { background:var(--budget-progress-color); border-radius:999px; }
  #budget-progress::-moz-progress-bar { background:var(--budget-progress-color); border-radius:999px; }
  #budget-progress[data-state=warn] { --budget-progress-color:var(--amber-ink); }
  #budget-progress[data-state=error] { --budget-progress-color:var(--error); }
  .budget-meta { display:flex; flex-wrap:wrap; gap:2px 16px; color:var(--muted); font-size:12px; }
  .budget-indicator { display:flex; align-items:center; gap:7px; }
  #budget-state { margin:0; }
  #budget-state:empty { position:absolute; }
  #budget-state[data-blocked=true], #status.error { color:var(--error); }
  #budget-fields { min-width:0; margin:0; padding:0; }
  .budget-control { display:grid; width:min(50%,240px); min-width:0; }
  .budget-control input { width:100%; }
  #budget-save { flex:none; min-width:82px; min-height:36px; margin-inline-start:auto; }
  #budget-pricing, #status { margin:0; color:var(--muted); font-size:12px; }
  #status:not(:empty) { margin-top:12px; }
  @media(min-width:681px) { .settings-shell .settings-window { min-height:0; height:100%; overflow:hidden; } }
  @media(max-width:680px) { .settings-management .budget-content { padding:20px 16px; } #budget-save { min-height:44px; } }
</style></head><body class="kada-controls light-workspace workspace-settings product-ui settings-shell settings-management">${settingsProductRailMarkup({ panel: 'dailyBudget' })}<main class="settings-window">
<header class="kada-titlebar"><a id="budget-back" class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>每日预算</h1></header>
<div class="settings-content budget-content">
  <section id="budget-content" class="c1-stack" hidden aria-label="本机每日使用量">
    <div class="c1-hero budget-overview">
      <div class="c1-hero-main"><div class="c1-hero-copy">
        <div class="c1-hero-meta">今日支出 · USD</div>
        <div class="c1-hero-title"><span id="budget-used"></span><span aria-hidden="true">/</span><span id="budget-limit"></span></div>
      </div><div class="budget-indicator"><span id="budget-dot" class="c1-dot" aria-hidden="true"></span><p id="budget-state" class="c1-hero-meta" role="status"></p></div></div>
      <progress id="budget-progress" max="1" value="0" aria-label="每日预算使用进度" hidden></progress>
      <div class="budget-meta"><span>重置 <span id="budget-reset"></span></span><span>剩余 <span id="budget-remaining"></span></span><span><span id="budget-tokens"></span> Token</span></div>
    </div>
    <form id="form">
      <fieldset id="budget-fields" class="c1-surface" aria-label="预算设置">
        <div class="c1-row"><div class="c1-row-copy"><label for="limit">每日上限</label><small>美元（USD）</small></div><div class="c1-row-control budget-control"><input id="limit" type="number" min="0.000001" step="any" placeholder="不限"></div></div>
        <div class="c1-row"><div class="c1-row-copy"><label for="budget-auto-pause">达到上限时暂停</label><small>暂停新的模型工作，保留原任务</small></div><div class="c1-row-control"><input id="budget-auto-pause" type="checkbox" role="switch"></div></div>
        <div class="c1-row"><div class="c1-row-copy"><label for="zone">重置时区</label><small>每天 00:00</small></div><div class="c1-row-control budget-control"><input id="zone" required></div></div>
      </fieldset>
      <div id="save" class="c1-footer"><p id="budget-pricing"></p><button id="budget-save" class="primary" type="submit">保存</button></div>
    </form>
  </section>
  <p id="status" role="status"></p>
</div></main>
<script nonce="__BUDGET_NONCE__">${workspaceSettingsScript}${workspaceFeedbackScript}${dailyBudgetScript}</script></body></html>`;
