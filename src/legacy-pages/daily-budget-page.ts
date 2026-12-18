// rakazo @ e64d732 (Apache-2.0): apps/web/src/components/billing/SpendingLimitSettings.tsx
// and settings/SettingsRows.tsx informed the spend summary, amount control and grouped rules.
// OpenMausBot @ 3aec210 (Apache-2.0): src/components/UsageSection.tsx and
// SettingsPrimitives.tsx informed the usage metrics and grouped rows adapted to Kada's budget API.
import { kadaWebTheme } from '../web-theme.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from '../workspace-settings.js';
import { workspaceFeedbackScript, workspaceFeedbackStyle } from '../workspace-feedback.js';
import { settingsProductRailMarkup } from '../workbench-product-shell.js';
import { settingsFormGroup, settingsPageHeader, settingsSwitchRow } from '../settings-components.js';

export const budgetSummaryScript = String.raw`
function budgetSummary(state) {
  const money = value => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'USD', minimumFractionDigits: 4, maximumFractionDigits: 6 }).format(value);
  const ratio = state.limitUsd === null ? 0 : state.usedUsd / state.limitUsd;
  let tone = 'ready', status = '预算正常';
  if (state.blocked) {
    tone = 'error'; status = '已达上限，新模型工作已暂停';
  } else if (!state.priceKnown) {
    tone = 'warn'; status = '费用估算不完整';
  } else if (ratio >= 0.8) {
    tone = 'warn'; status = '接近上限';
  } else if (state.limitUsd === null) {
    tone = ''; status = '未设上限';
  }
  return {
    used: money(state.usedUsd), remaining: state.remainingUsd === null ? '未设上限' : money(state.remainingUsd),
    limit: state.limitUsd === null ? '未设上限' : money(state.limitUsd),
    tokens: new Intl.NumberFormat('zh-CN').format(state.tokens),
    reset: new Intl.DateTimeFormat('zh-CN', { timeZone: state.timeZone, month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(state.resetsAt)) + ' · ' + state.timeZone,
    pricing: state.priceKnown ? '按 Pi 使用量估算。供应商账单与在途费用可能不同。' : '含未定价模型，费用估算可能不完整。',
    ratio, tone, status,
  };
}
`;

export const dailyBudgetScript = String.raw`
${budgetSummaryScript}
const el = id => document.getElementById(id);
let token = sessionStorage.getItem('kada-daily-budget'), busy = false, zoneReady = false;
const limit = el('limit'), autoPause = el('budget-auto-pause');
const zone = el('zone'), save = el('budget-save'), footerStatus = el('status');
const presets = el('budget-presets').querySelectorAll('button[data-amount]');
const guard = workspaceUnsaved(() => ({ limit: limit.value, autoPause: autoPause.checked, zone: zone.value }));
function syncBudgetForm() {
  const dirty = guard.dirty();
  for (const preset of presets) {
    const selected = autoPause.checked && limit.valueAsNumber === Number(preset.dataset.amount);
    preset.setAttribute('aria-pressed', String(selected));
  }
  save.disabled = busy || !dirty;
  save.hidden = !dirty && !busy;
  el('save').hidden = !dirty && !busy;
  footerStatus.classList.remove('error');
  footerStatus.classList.toggle('budget-dirty', dirty);
  footerStatus.textContent = dirty ? '有未保存修改' : '';
}
autoPause.addEventListener('change', () => {
  limit.required = autoPause.checked;
  if (!autoPause.checked) limit.value = '';
  else limit.focus();
  syncBudgetForm();
});
limit.addEventListener('input', () => {
  autoPause.checked = limit.required = limit.value !== '' || limit.validity.badInput;
  syncBudgetForm();
});
zone.addEventListener('input', syncBudgetForm);
for (const preset of presets) {
  preset.addEventListener('click', () => {
    limit.value = preset.dataset.amount;
    autoPause.checked = limit.required = true;
    syncBudgetForm();
  });
}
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
function renderBudget(state) {
  const summary = budgetSummary(state);
  for (const key of ['used', 'remaining', 'limit', 'tokens', 'reset', 'pricing']) el('budget-' + key).textContent = summary[key];
  el('budget-indicator').dataset.state = summary.tone;
  el('budget-dot').dataset.state = summary.tone;
  const status = el('budget-state');
  status.textContent = state.blocked ? '已达上限，暂停新模型工作' : summary.status;
  status.dataset.blocked = String(state.blocked);
  const progress = el('budget-progress');
  progress.hidden = state.limitUsd === null;
  progress.value = Math.min(1, summary.ratio);
  progress.dataset.state = summary.tone;
  progress.dataset.blocked = String(state.blocked);
  autoPause.checked = limit.required = state.limitUsd !== null;
  limit.value = state.limitUsd ?? '';
  zone.value = state.timeZone;
  if (!zoneReady) {
    workspaceTimeZone(el('zone'), 'budget-time-zones');
    zoneReady = true;
  }
  guard.reset();
  zone.dispatchEvent(new Event('input'));
  el('budget-content').hidden = false;
}
el('form').addEventListener('submit', async event => {
  event.preventDefault();
  if (busy || !guard.dirty()) return;
  busy = true;
  workspaceButtonBusy(save, true);
  el('budget-fields').disabled = true;
  footerStatus.classList.remove('error', 'budget-dirty');
  footerStatus.textContent = '正在保存…';
  try {
    renderBudget(await api('save', { limitUsd: limit.value ? Number(limit.value) : null, timeZone: zone.value }));
    footerStatus.textContent = '预算已保存。';
  } catch (error) {
    footerStatus.textContent = error.message;
    footerStatus.classList.add('error');
  } finally {
    busy = false;
    el('budget-fields').disabled = false;
    workspaceButtonBusy(save, false);
    save.disabled = !guard.dirty();
    save.hidden = !guard.dirty();
    el('save').hidden = !guard.dirty() && !footerStatus.textContent;
  }
});
(async () => {
  const ticket = location.hash.slice(1); history.replaceState(null, '', location.pathname);
  if (ticket) { token = (await api('session', { ticket })).token; sessionStorage.setItem('kada-daily-budget', token); }
  renderBudget(await api('state'));
})().catch(error => {
  const loadError = el('budget-load-error');
  loadError.hidden = false;
  loadError.textContent = error.message;
});
`;

export const dailyBudgetPage = `<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>每日预算 · Kada</title>
<style>${kadaWebTheme}${workspaceSettingsStyle}${workspaceFeedbackStyle}
  .settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
  .budget-content .settings-subtitle { margin-top: var(--settings-space-1); font-size: var(--settings-font-control);line-height:var(--line-control); }
  .budget-overview { display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;min-width:0;margin:0;border-block:1px solid var(--line);font-variant-numeric:tabular-nums; }
  .budget-metric { min-width:0;padding:18px;border-inline-end:1px solid var(--line); }
  .budget-metric:first-child { padding-inline-start:0; }
  .budget-metric:last-child { border-inline-end:0;padding-inline-end:0; }
  .budget-metric dt { color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption); }
  .budget-metric dd { margin:4px 0 0;font-size:var(--font-glyph);line-height:var(--line-title);font-weight:650;letter-spacing:-.02em;overflow-wrap:anywhere; }
  .budget-amount { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--settings-space-1); margin-top: var(--settings-space-1); overflow-wrap: anywhere; }
  #budget-used { font-size:var(--font-display); line-height:var(--line-display); font-weight:650;letter-spacing:-.02em; }
  #budget-limit { color:var(--muted);font-size:var(--settings-font-control);line-height:var(--line-control);font-weight:450;letter-spacing:normal; }
  #budget-reset { padding-top:4px;font-size:var(--settings-font-body);line-height:var(--settings-line-body);font-weight:560;letter-spacing:normal; }
  .budget-amount-separator { color: var(--muted); }
  #budget-indicator {
    display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:0;
    border:0;border-radius:0;background:transparent;
    color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550;
  }
  #budget-indicator[data-state=ready] { color:var(--ink); }
  #budget-indicator[data-state=warn] { color:var(--amber-ink); }
  #budget-indicator[data-state=error] { color:var(--error); }
  #budget-indicator:has(#budget-state:empty) { display:none; }
  #budget-progress {
    --budget-progress-color: var(--brand);
    appearance:none;display:block;width:100%;height:4px;margin-top:-14px;border:0;border-radius:2px;
    overflow: hidden; background: var(--panel); accent-color: var(--budget-progress-color);
  }
  #budget-progress::-webkit-progress-bar { background: var(--panel); border-radius: var(--settings-radius-pill); }
  #budget-progress::-webkit-progress-value { background: var(--budget-progress-color); border-radius: var(--settings-radius-pill); }
  #budget-progress::-moz-progress-bar { background: var(--budget-progress-color); border-radius: var(--settings-radius-pill); }
  #budget-progress[data-state=warn] { --budget-progress-color: var(--amber-ink); }
  #budget-progress[data-state=error] { --budget-progress-color: var(--error); }
  #budget-fields { min-width: 0; margin: 0; padding: 0; border: 0; }
  .budget-control { display:flex;align-items:center;justify-content:flex-end;gap:var(--settings-space-2);width:min(50%,210px);min-width:0; }
  .budget-control.budget-limit-controls { width:auto;max-width:65%;flex-wrap:wrap; }
  .budget-control input { width: 100%; }
  .budget-limit-control {
    display:flex;align-items:stretch;width:108px;min-width:0;border:1px solid transparent;
    border-radius:var(--settings-radius-control);background:var(--panel);
  }
  .budget-limit-control:focus-within { border-color:var(--brand);background:var(--surface); }
  .budget-currency {
    display:grid;place-items:center;padding-inline:var(--settings-space-2);
    border-radius:var(--settings-radius-control) 0 0 var(--settings-radius-control);background:transparent;
    color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550;
  }
  .budget-control #limit { min-width: 0; padding-inline: var(--settings-space-2); border: 0; background: transparent; outline: none; }
  #budget-presets { display:inline-flex;justify-content:flex-end;gap:0;padding:2px;border-radius:var(--settings-radius-control);background:var(--panel); }
  #budget-presets button {
    min-height:28px;padding:4px 10px;border:0;border-radius:5px;box-shadow:none;
    background:transparent;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--line-caption);
  }
  #budget-presets button:hover:not(:disabled):not([aria-pressed=true]) { background:var(--hover); }
  #budget-presets button[aria-pressed=true] { background:var(--surface);color:var(--ink);font-weight:600; }
  #save { margin: 0; padding: 0; border: 0; background: transparent; }
  #budget-save { flex:none;min-height:var(--settings-control-height);padding:var(--settings-space-1) 13px; }
  #budget-save.workspace-action-busy { min-width: 100px; }
  .budget-content #status:not(:empty) { margin: 0; padding: 0; border: 0; background: transparent; font-size: var(--settings-font-caption);line-height:var(--line-caption); }
  .budget-content #status.budget-dirty { color: var(--amber-ink); font-weight: 550; }
  .budget-content #status.error { color: var(--error); }
  #budget-pricing { margin:0;padding-inline:0;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--line-caption); }
  @media (max-width: 680px) {
    #budget-presets button, #budget-save { min-height: var(--settings-control-height); }
    #budget-presets button { min-width: 44px; }
  }
  @media (max-width: 600px) {
    .budget-overview { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .budget-metric { padding:14px 12px; }
    .budget-metric:nth-child(2) { border-inline-end:0;padding-inline-end:0; }
    .budget-metric:nth-child(3) { padding-inline-start:0; }
    .budget-metric:nth-child(n+3) { border-top:1px solid var(--line); }
    #budget-fields .c1-row:has(.budget-control) { flex-direction: column; align-items: stretch; gap: var(--settings-space-2); }
    .budget-control,.budget-control.budget-limit-controls { width:100%;max-width:100%;justify-content:flex-start; }
    #budget-presets { justify-content: flex-start; }
  }
</style></head><body class="kada-controls light-workspace workspace-settings product-ui settings-shell settings-management">${settingsProductRailMarkup({ panel: 'dailyBudget' })}<main class="settings-window">
<header class="kada-titlebar"><a id="budget-back" class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>每日预算</h1></header>
<div class="settings-content budget-content">
  ${settingsPageHeader({ title:'每日预算', subtitle:'设置每日模型花费上限，达到上限时暂停新的模型工作。', actions:'<div id="budget-indicator"><span id="budget-dot" class="c1-dot" aria-hidden="true"></span><span id="budget-state" role="status"></span></div>' })}
  <p id="budget-load-error" class="error" role="alert" hidden></p>
  <div id="budget-content" class="settings-form-stack" hidden>
    <dl class="budget-overview">
      <div class="budget-metric"><dt>今日已支出 · USD</dt><dd class="budget-amount"><span id="budget-used"></span><span class="budget-amount-separator" aria-hidden="true">/</span><span id="budget-limit"></span></dd></div>
      <div class="budget-metric"><dt>今日剩余</dt><dd id="budget-remaining"></dd></div>
      <div class="budget-metric"><dt>Token 用量</dt><dd id="budget-tokens"></dd></div>
      <div class="budget-metric"><dt>下次重置</dt><dd id="budget-reset"></dd></div>
    </dl>
    <progress id="budget-progress" max="1" value="0" aria-label="每日预算使用进度" hidden></progress>

    <form id="form">
      ${settingsFormGroup({ title: '预算规则', titleId: 'budget-rules-title', body: `<fieldset id="budget-fields" aria-labelledby="budget-rules-title">
          ${settingsSwitchRow({ id: 'budget-auto-pause', label: '达到上限时暂停', description: '暂停新的模型工作，保留原有任务与聊天记录', descriptionId: 'budget-pause-help' })}
          <div class="settings-form-row c1-row">
            <div class="c1-row-copy">
              <label for="limit">每日上限</label>
              <small id="budget-limit-help">按自然日累计估算金额，留空表示不设上限</small>
            </div>
            <div class="budget-control budget-limit-controls">
              <div id="budget-presets" role="group" aria-label="快捷金额">
                <button type="button" data-amount="2" aria-pressed="false">$2</button>
                <button type="button" data-amount="5" aria-pressed="false">$5</button>
                <button type="button" data-amount="10" aria-pressed="false">$10</button>
                <button type="button" data-amount="20" aria-pressed="false">$20</button>
              </div>
              <div class="budget-limit-control">
                <span id="budget-currency" class="budget-currency">USD</span>
                <input id="limit" type="number" min="0.000001" step="any" placeholder="不限" aria-describedby="budget-currency budget-limit-help">
              </div>
            </div>
          </div>
          <div class="settings-form-row c1-row">
            <div class="c1-row-copy">
              <label for="zone">重置时区</label>
              <small>每天当地 00:00 自动重置今日支出</small>
            </div>
            <div class="budget-control"><input id="zone" placeholder="Asia/Shanghai" required></div>
          </div>
        </fieldset>`, footer: `<div id="save" class="c1-footer settings-footer" hidden>
          <p id="status" role="status"></p>
          <button id="budget-save" class="primary" type="submit" hidden disabled>保存</button>
        </div>` })}
    </form>
    <p id="budget-pricing"></p>


  </div>
</div></main>
<script nonce="__BUDGET_NONCE__">${workspaceSettingsScript}${workspaceFeedbackScript}${dailyBudgetScript}</script></body></html>`;
