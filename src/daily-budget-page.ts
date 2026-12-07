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
    status: state.blocked ? '已达每日上限，新模型工作已暂停。原任务记录保留。' : state.limitUsd === null ? '当前未设置每日总上限，每任务预算仍生效。' : '每日额度内，新模型工作可继续。每任务预算仍生效。',
    pricing: state.priceKnown ? '费用为 Pi 使用量估算，不能限制供应商最终账单或已在途费用。' : '包含未定价模型，费用估算可能不完整，不能作为供应商最终账单或硬费用上限。',
  };
}
`;

export const dailyBudgetScript = String.raw`
${budgetSummaryScript}
const el = id => document.getElementById(id);
let token = sessionStorage.getItem('kada-daily-budget'), busy = false, zoneReady = false;
const guard = workspaceUnsaved(() => ({ limit: el('limit').value, zone: el('zone').value }));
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
  el('budget-state').textContent = summary.status;
  el('budget-state').dataset.blocked = String(state.blocked);
  const progress = el('budget-progress');
  progress.hidden = state.limitUsd === null;
  progress.value = state.limitUsd === null ? 0 : Math.min(1, state.usedUsd / state.limitUsd);
  progress.dataset.blocked = String(state.blocked);
  el('limit').value = state.limitUsd ?? ''; el('zone').value = state.timeZone;
  if (!zoneReady) { workspaceTimeZone(el('zone'), 'budget-time-zones'); zoneReady = true; }
  el('zone').dispatchEvent(new Event('input'));
  guard.reset(); el('budget-content').hidden = false;
}
el('form').addEventListener('submit', async event => {
  event.preventDefault(); if (busy) return;
  busy = true; workspaceButtonBusy(el('budget-save'), true); el('budget-fields').disabled = true;
  el('status').textContent = '正在保存…'; el('status').classList.remove('error');
  try {
    await api('save', { limitUsd: el('limit').value ? Number(el('limit').value) : null, timeZone: el('zone').value });
    await load(); el('status').textContent = '本机总预算已保存，原任务仍保留。';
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
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>每日总预算 · Kada</title>
<style>${kadaWebTheme}${workspaceSettingsStyle}
  .settings-shell .settings-window { display:flex; flex-direction:column; min-width:0; background:var(--inspector-bg); }
  .budget-header { display:flex; align-items:center; gap:20px; }
  .budget-header a { display:inline-flex; align-items:center; color:var(--muted); font-size:13px; text-decoration:none; }
  .budget-content { flex:1; min-height:0; width:min(100%,860px); margin:0 auto; padding:28px; overflow:auto; }
  .budget-overview,#budget-fields { background:var(--surface); box-shadow:var(--card-shadow); }
  .budget-overview { padding:22px; }
  #budget-state { margin:0 0 16px; }
  #budget-progress { appearance:none; width:100%; height:7px; margin:0 0 20px; border:0; border-radius:999px; overflow:hidden; background:var(--panel); accent-color:var(--brand); }
  #budget-progress:not([hidden]) { display:block; }
  #budget-progress::-webkit-progress-bar { background:var(--panel); border-radius:999px; }
  #budget-progress::-webkit-progress-value { background:var(--brand); border-radius:999px; }
  #budget-progress::-moz-progress-bar { background:var(--brand); border-radius:999px; }
  #budget-progress[data-blocked=true] { accent-color:var(--error); }
  #budget-progress[data-blocked=true]::-webkit-progress-value { background:var(--error); }
  #budget-progress[data-blocked=true]::-moz-progress-bar { background:var(--error); }
  .budget-summary { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:0; margin:0 0 18px; padding:0 0 20px; border-bottom:1px solid var(--line); }
  .budget-summary div + div { padding-left:20px; border-left:1px solid var(--line); }
  .budget-summary div { min-width:0; } .budget-summary dt { color:var(--muted);font-size:12px; }
  .budget-summary dd { margin:8px 0 0; font-size:22px; line-height:1.3; font-weight:600; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
  .budget-meta { color:var(--muted);font-size:13px;line-height:1.8; }
  #budget-state[data-blocked=true],#status.error { color:var(--error); }
  #budget-state { line-height:1.8; } #form { margin-top:24px; }
  #budget-fields { padding:20px;margin:0;display:grid;gap:18px;min-width:0; }
  #budget-fields label { display:grid;gap:8px;font-weight:500; }
  #budget-fields input { width:100%; } #budget-save { min-height:40px; }
  #status { min-height:22px;margin-top:16px; } .budget-actions { display:flex;justify-content:end;margin-top:24px; }
  @media(min-width:681px) { .settings-shell .settings-window { min-height:0; height:100%; overflow:hidden; } }
  @media(max-width:680px) { .budget-content { padding:20px 16px; } .budget-overview,#budget-fields { padding:16px; } .budget-summary { grid-template-columns:minmax(0,1fr);gap:14px; } .budget-summary div { display:flex;align-items:center;justify-content:space-between;gap:12px; } .budget-summary div + div { padding-left:0; border-left:0; } .budget-summary dd { margin:0;font-size:20px; } #budget-save { min-height:44px;width:100%; } }
</style></head><body class="kada-controls light-workspace workspace-settings product-ui settings-shell">${settingsProductRailMarkup({ panel: 'dailyBudget' })}<main class="settings-window">
<header class="kada-titlebar budget-header"><a id="budget-back" class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>每日总预算</h1></header>
<div class="budget-content"><section id="budget-content" hidden aria-label="本机每日使用量">
<div class="settings-card budget-overview"><p id="budget-state" role="status"></p><progress id="budget-progress" max="1" value="0" aria-label="每日预算使用进度" hidden></progress><dl class="budget-summary">
<div><dt>今日已用（USD）</dt><dd id="budget-used"></dd></div><div><dt>今日剩余（USD）</dt><dd id="budget-remaining"></dd></div><div><dt>每日上限（USD）</dt><dd id="budget-limit"></dd></div></dl>
<p class="budget-meta">已计量 Token：<span id="budget-tokens"></span></p><p class="budget-meta">下次重置：<span id="budget-reset"></span></p><p id="budget-pricing" class="budget-meta"></p></div>
<form id="form"><fieldset id="budget-fields" class="settings-card"><label>每日 USD 上限（空白表示关闭）<input id="limit" type="number" min="0.000001" step="any"></label><label>时区<input id="zone" required></label></fieldset><div class="budget-actions"><button id="budget-save" class="primary" type="submit">保存本机总预算</button></div></form></section><p id="status" role="status"></p></div></main>
<script nonce="__BUDGET_NONCE__">${workspaceSettingsScript}${workspaceFeedbackScript}${dailyBudgetScript}</script></body></html>`;
