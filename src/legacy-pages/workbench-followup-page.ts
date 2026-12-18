import { workspaceIcon } from '../workspace-shell.js';

export const workbenchFollowupStyle = String.raw`
  .followup-choices { margin-top: 20px; max-width: 630px; }
  .followup-choices h2, .followup-list h2 { margin-bottom: 12px; font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  .followup-option { display: flex; align-items: center; gap: 11px; min-height: 42px; margin-top: 8px;
    padding: 7px 12px; border: 1px solid var(--control-line); border-radius: var(--control-radius); background: var(--surface); }
  .followup-option:has(input:checked) { background: var(--brand-soft, var(--selected)); border-color: var(--brand-border, var(--control-line)); }
  .followup-option label { display: flex; align-items: center; gap: 11px; flex: 1; cursor: pointer; min-width: 0;
    font-size:var(--font-body);line-height:var(--line-body); font-weight: 500; }
  .followup-option input { width: 16px; height: 16px; flex: none; accent-color: var(--brand, var(--link)); }
  .followup-option .primary { font-size:var(--font-control);line-height:var(--line-control); flex: none; background: var(--primary); color: var(--primary-fg, var(--surface)); }
  .followup-option small { color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
  .followup-feedback { color: var(--muted); margin-top: 9px; font-size:var(--font-caption);line-height:var(--line-caption); }
  .followup-list { margin-top: 22px; max-width: 746px; }
  .followup-card { width: 100%; display: flex; align-items: center; gap: 13px; text-align: start;
    padding: 14px 16px; margin-top: 9px; border: 1px solid var(--line); border-radius: var(--panel-radius); background: var(--panel); }
  @media (hover: hover) { .followup-card:hover { background: var(--hover); } }
  .followup-card > span { flex: 1; min-width: 0; }
  .followup-card strong { display: block; font-size:var(--font-body);line-height:var(--line-body); font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .followup-card small { display: block; font-size:var(--font-caption);line-height:var(--line-caption); margin-top: 3px; color: var(--muted); }
  .followup-receipt { padding:16px; align-items:center; background:var(--panel); box-shadow:none; color:var(--ink); }
  .followup-receipt > .workspace-icon { width:24px; height:24px; color:var(--muted); flex:none; }
  .followup-receipt strong { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; white-space:normal; font-size:var(--font-body); line-height:var(--line-body); margin-bottom:7px; }
  .followup-receipt .receipt-facts { padding:0; border:0; }
  .followup-receipt small { font-size:var(--font-caption); line-height:var(--line-caption); margin-top:3px; }
  .followup-receipt .receipt-open { align-self:center; flex:none; font-size:var(--font-caption);line-height:var(--line-caption); padding:5px 0 5px 12px; color:var(--muted); background:transparent; }
  .followup-complete-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 18px; }
  .followup-complete-actions button { min-height:var(--settings-control-height); border:1px solid var(--control-line); padding:7px 12px; border-radius:var(--control-radius); font-size:var(--font-control);line-height:var(--line-control); }
  #followup-dialog { width: min(720px, calc(100vw - 32px)); padding: 24px;
    font-size:var(--font-body); line-height:var(--line-body); border-radius: 12px; overflow: auto; background: var(--surface); color: var(--ink); font-variant-numeric: tabular-nums; }
  #followup-dialog .dialog-bar { gap: 12px; margin-bottom: 14px; }
  #followup-dialog .followup-header-mark { width:32px;height:32px; }
  #followup-dialog .dialog-bar h2 { font-size:var(--font-section); font-weight:650;line-height:var(--line-section); }
  #followup-context { color:var(--ink);font-size:var(--font-body);line-height:var(--line-body);font-weight:550;margin-bottom:16px;overflow-wrap:anywhere; }
  #followup-executor { color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption);margin-top:-8px;margin-bottom:16px; }
  #followup-saved { margin-bottom: 0; padding: 9px 12px; background: var(--panel); border-radius: 8px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
  #followup-fields { display: grid; gap: 0; border: 0; padding: 0; margin: 0; min-width: 0; }
  #followup-fields:disabled :is(input, textarea, select) { background: var(--panel); color: var(--muted); }
  #followup-dialog label { display:block;color:var(--muted);font-size:var(--font-control);line-height:var(--line-control);font-weight:500;margin-top:16px;margin-bottom:6px; }
  #followup-dialog :is(input,select,textarea) {width:100%;min-height:36px;padding:7px 10px;font-size:var(--font-body);line-height:var(--line-body);}
  #followup-dialog :is(input,select) { height:var(--settings-control-height); padding-block:6px; border:1px solid var(--control-line); }
  #followup-objective {display:block;resize:vertical;height:50px;max-height:180px;line-height:var(--line-body);}
  .followup-grid { display: grid; grid-template-columns: minmax(0, 282fr) minmax(0, 274fr) minmax(0, 404fr); gap: 12px; }
  .followup-budget { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  .followup-next { margin-top: 14px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--mint-bg, var(--panel)); color: var(--mint-ink, var(--ink)); font-size:var(--font-caption);line-height:var(--line-caption); }
  #followup-dialog[data-mode=edit] #followup-next { display: none; }
  .followup-repeat-field, .followup-budget-summary, .followup-control-icon { display: none; }
  #followup-notice { margin: 14px 0; padding: 10px 13px; border-radius: 10px; background: var(--tint); overflow-wrap: anywhere; }
  #followup-notice[data-tone=error] { color: var(--error); background: var(--error-bg, var(--panel)); }
  #followup-dialog .actions { border-top: 1px solid var(--line); margin-top: 20px; padding-top: 16px; gap: 10px; }
  #followup-dialog .actions button { min-height: 36px; min-width: 112px; padding-inline: 16px; font-size:var(--font-control);line-height:var(--line-control); }
  #followup-dialog .actions button:not(.primary) { border: 1px solid var(--control-line); background: var(--surface); }
  @media (min-width: 681px) {
    #followup-dialog[data-mode=edit] .actions { margin-top: 24px; }
  }
  #followup-dialog[data-mode=new] { width: min(420px, calc(100vw - 32px)); padding: 20px; font-size:var(--font-body);line-height:var(--line-body); border-radius: 12px;
    box-shadow: var(--dialog-shadow); }
  #followup-dialog[data-mode=new]:not(:modal) { position: fixed; inset: var(--followup-top) auto auto var(--followup-left); margin: 0; z-index: 4; }
  #followup-dialog[data-mode=new] .dialog-bar { margin-bottom: 10px; }
  #followup-dialog[data-mode=new] .dialog-bar h2 { font-size:var(--font-section);line-height:var(--line-section); }
  #followup-dialog[data-mode=new] .followup-header-mark {display:none;}
  #followup-dialog[data-mode=new] #followup-context { margin-bottom: 12px; font-size:var(--font-body);line-height:var(--line-body); font-weight: 400; color: var(--muted); }
  #followup-dialog[data-mode=new] #followup-executor { display: none; }
  #followup-dialog[data-mode=new] :is(input, select, textarea) { font-size:var(--font-body);line-height:var(--line-body); min-height: 34px; padding: 5px 10px; }
  #followup-dialog[data-mode=new] label { font-size:var(--font-control);line-height:var(--line-control); margin-top: 9px; margin-bottom: 5px; }
  #followup-dialog[data-mode=new] .followup-grid { display: contents; }
  #followup-dialog[data-mode=new] :is(.followup-frequency-field, #followup-weekday-row) { display: none; }
  #followup-dialog[data-mode=new] .followup-control-row { display: grid; grid-template-columns: 28px minmax(0,1fr); gap: 10px; align-items: center; margin-top: 7px; }
  #followup-dialog[data-mode=new] .followup-control-row > label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  #followup-dialog[data-mode=new] .workspace-zone-status { grid-column: 2; margin-top: 0; }
  #followup-dialog[data-mode=new] .followup-control-icon { display: block; width: 20px; height: 20px; color: var(--muted); }
  #followup-dialog[data-mode=new] .followup-budget-summary { display: flex; align-items: center; gap: 10px; padding: 7px 10px;
    border-radius: 8px; background: var(--brand-soft, var(--panel)); color: var(--brand-ink, var(--ink)); font-size:var(--font-caption);line-height:var(--line-caption); }
  .followup-budget-summary > span:first-child { flex: 1; }
  #followup-adjust { color: var(--brand-ink, var(--link)); font-weight: 500; padding: 0; border: 0; background: transparent; }
  #followup-dialog[data-mode=new]:not([data-expanded]) :is(.followup-objective-field, #followup-limits) { display: none; }
  #followup-dialog[data-mode=new] .followup-budget { display: grid; gap: 12px; }
  #followup-dialog[data-mode=new] #followup-objective { height: 72px; }
  #followup-dialog[data-mode=new] .actions { gap: 12px; margin-top: 13px; }
  #followup-dialog[data-mode=new] .actions button { min-width: 0; min-height: 36px; padding-inline: 16px; font-size:var(--font-control);line-height:var(--line-control); }
  #followup-dialog[data-mode=detail] { width: min(1040px, calc(100vw - 32px)); background: var(--inspector-bg, var(--panel)); font-size:var(--font-body);line-height:var(--line-body); }
  #followup-dialog[data-mode=detail] > :is(.dialog-bar, #followup-context, #followup-executor) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .followup-overview { padding: 4px 0 20px; }
  .followup-overview-head { display: flex; align-items: start; gap: 14px; }
  .followup-overview-head > img { width: 36px; height: 36px; margin-top: 3px; }
  .followup-overview-copy { min-width: 0; flex: 1; }
  .followup-overview-copy h2 { font-size:var(--font-section); line-height:var(--line-section); font-weight: 650; }
  .followup-overview-copy p { margin-top: 6px; overflow-wrap: anywhere; }
  #followup-dialog .followup-overview .actions { margin: 0; gap: 10px; }
  #followup-dialog .followup-overview .actions button { min-width: 0; padding-inline: 12px; font-size:var(--font-control);line-height:var(--line-control); }
  .followup-schedule-status { margin-top: 18px; padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--mint-bg, var(--surface)); }
  .followup-schedule-status strong { color: var(--mint-ink, var(--ink)); font-weight: 550; margin-right: 20px; }
  .followup-schedule-status small { display: block; color: var(--muted); margin-top: 4px; }
  .followup-detail-grid { display: grid; grid-template-columns: minmax(0, 2.2fr) minmax(260px, 1fr); gap: 20px; }
  .followup-history, .followup-settings { min-width:0; padding:16px; border:1px solid var(--line); border-radius:var(--panel-radius); background:var(--surface); }
  .followup-history { margin: 0; }
  .followup-history h3, .followup-settings h3 { margin: 0 0 14px; font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  .followup-run { display: flex; align-items: start; gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--line); }
  .followup-run:last-child { border-bottom: 0; }
  .followup-run > img { width: 28px; height: 28px; margin-top: 4px; }
  .followup-run > div { flex: 1; min-width: 0; }
  .followup-run strong { font-size:var(--font-body);line-height:var(--line-body); font-weight: 550; }
  .followup-history .followup-run p, .followup-history > p { font-size:var(--font-control);line-height:var(--line-control); }
  .followup-run button { align-self: center; padding: 6px 10px; border: 1px solid var(--control-line); border-radius: 7px; font-size:var(--font-control);line-height:var(--line-control); }
  .followup-settings .followup-facts div { display: block; border: 0; padding: 0 0 16px; }
  .followup-settings .followup-facts dd { margin-top: 3px; font-weight: 500; }
  .followup-facts { margin: 0; }
  .followup-facts div { display: grid; grid-template-columns: 105px minmax(0, 1fr); gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .followup-facts dt { color: var(--muted); }
  .followup-facts dd { margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
  .followup-history p { margin-top: 7px; color: var(--muted); overflow-wrap: anywhere; }
  @media (max-width: 680px) {
    #followup-dialog { max-height: calc(100dvh - 24px); padding: 16px; border-radius: 12px; }
    .modal#followup-dialog[data-mode] :is(input,select,textarea) { font-size:var(--font-section);line-height:var(--line-section); min-height: 44px; }
    #followup-dialog[data-mode] .actions button, .followup-option .primary, .followup-complete-actions button, .followup-run button, #followup-adjust { min-height: 44px; }
    .followup-option label { min-height: 44px; }
    #followup-dialog[data-mode=new] #followup-context { font-size:var(--font-body);line-height:var(--line-body); }
    .followup-grid { gap: 9px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .followup-grid > :last-child { grid-column: 1 / -1; }
    .followup-budget > :last-child { grid-column: auto; }
    .followup-option { flex-wrap: wrap; }
    .followup-option small { margin-inline-start: 29px; }
    .followup-option .primary { margin-inline-start: auto; }
    .followup-facts div { grid-template-columns: 80px minmax(0, 1fr); gap: 9px; }
    #followup-dialog .actions { position: sticky; bottom: -19px; padding-block: 12px;
      background: var(--surface); border-top: 1px solid var(--line); }
    #followup-dialog .actions button { min-width: 0; padding-inline: 14px; }
    .followup-overview-head { flex-wrap: wrap; gap: 12px; }
    .followup-overview-head > img { width: 34px; height: 34px; }
    .followup-detail-grid { grid-template-columns: minmax(0, 1fr); }
    .followup-run { flex-wrap: wrap; }
    .followup-receipt { flex-wrap: wrap; padding: 15px; }
    .followup-receipt > .workspace-icon { width:22px; height:22px; }
    .followup-receipt .receipt-facts { padding-left:0; }
  }
`;

export const workbenchFollowupMarkup = String.raw`
  <dialog class="modal kada-controls" id="followup-dialog" aria-labelledby="followup-title">
    <div class="dialog-bar"><img class="followup-header-mark" src="/workbench/icon.svg" alt=""><h2 id="followup-title">定时更新报告</h2><span id="followup-badge" class="followup-badge"></span></div>
    <p id="followup-context"></p>
    <p id="followup-executor"></p>
    <p id="followup-saved" hidden></p>
    <p id="followup-notice" role="status" aria-live="polite" hidden></p>
    <div id="followup-detail" hidden></div>
    <form id="followup-form">
      <fieldset id="followup-fields">
        <div class="followup-objective-field">
        <label for="followup-objective">工作说明</label>
        <textarea id="followup-objective" rows="1" maxlength="32000" required></textarea>
        </div>
        <div class="followup-budget-summary"><span>每次运行上限</span><span id="followup-budget-text"></span><button type="button" id="followup-adjust" aria-expanded="false">调整</button></div>
        <div class="followup-repeat-field followup-control-row">${workspaceIcon('calendar').replace('class="workspace-icon"','class="workspace-icon followup-control-icon"')}
          <label for="followup-repeat">重复</label><select id="followup-repeat"><option value="daily">每天</option><option value="1">每周一</option><option value="2">每周二</option><option value="3">每周三</option><option value="4">每周四</option><option value="5">每周五</option><option value="6">每周六</option><option value="0">每周日</option></select>
        </div>
        <div class="followup-grid">
          <div class="followup-frequency-field"><label for="followup-frequency">频率</label><select id="followup-frequency"><option value="weekly">每周</option><option value="daily">每天</option></select></div>
          <div id="followup-weekday-row"><label for="followup-weekday">星期</label><select id="followup-weekday">
            <option value="1">周一</option><option value="2">周二</option><option value="3">周三</option><option value="4">周四</option><option value="5">周五</option><option value="6">周六</option><option value="0">周日</option>
          </select></div>
          <div class="followup-control-row">${workspaceIcon('clock').replace('class="workspace-icon"','class="workspace-icon followup-control-icon"')}<label for="followup-time">时间</label><input id="followup-time" type="time" required></div>
        </div>
        <div class="followup-control-row">${workspaceIcon('globe').replace('class="workspace-icon"','class="workspace-icon followup-control-icon"')}<label for="followup-zone">时区</label><input id="followup-zone" maxlength="100" required placeholder="例如 Asia/Shanghai"></div>
        <div id="followup-limits">
        <div class="followup-grid followup-budget">
          <div><label for="followup-cost">每次费用上限（USD）</label><input id="followup-cost" type="number" min="0.000001" step="any" required></div>
          <div><label for="followup-duration">每次时长上限（分钟）</label><input id="followup-duration" type="number" min="0.001" step="any" required></div>
        </div>
        <input id="followup-tokens" type="hidden">
        </div>
      </fieldset>
      <p id="followup-next" class="followup-next" aria-live="polite"></p>
      <div class="actions kada-action-row">
        <button type="button" id="followup-cancel">取消</button>
        <button type="submit" class="primary" id="followup-save">创建定时</button>
      </div>
    </form>
    <div id="followup-detail-actions" class="actions kada-action-row" hidden></div>
  </dialog>
`;

export const workbenchFollowupScript = String.raw`
    const followupDialog = byId('followup-dialog');
    const followupFields = byId('followup-fields');
    const followupChoices = new Map();
    const followupPending = new Map();
    let followup;
    const routinePath = (id, rule) => taskPath(id) + '/routines' + (rule ? '/' + encodeURIComponent(rule) : '');
    const routineStatus = rule => ({ scheduled: '定时跟进中', paused: '已暂停', cancelled: '已取消', completed: '已完成' }[rule.status] || rule.status);
    const routineOccurrenceStatus = status => ({ claimed: '已受理，检查中', notified: '已提醒', started: '执行中', budget_exhausted: '已达到运行上限', skipped: '本次未运行', failed: '本次运行失败', interrupted: '本次已停止' }[status] || '状态待核对');
    const routineHistoryStatus = run => run.taskStatus === 'completed' ? '已完成' : statuses[run.taskStatus] || routineOccurrenceStatus(run.status);
    function scheduleLabel(schedule) {
      if (!['weekly', 'daily'].includes(schedule.kind)) return '其他触发方式 · 请在原入口查看';
      return (schedule.kind === 'daily' ? '每天' : '每周' + '日一二三四五六'[schedule.weekday]) + ' ' + schedule.time + ' · ' + schedule.timeZone;
    }
    function routineDate(value, zone) {
      return new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'short',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(new Date(value));
    }
    function pendingFollowup(id) {
      if (followupPending.has(id)) return followupPending.get(id);
      const saved = sessionStorage.getItem(key + '.routine.' + id);
      if (!saved) return;
      try { const command = JSON.parse(saved); followupPending.set(id, command); return command; }
      catch { sessionStorage.removeItem(key + '.routine.' + id); }
    }
    function rememberFollowup(id, command) {
      if (command) followupPending.set(id, command); else followupPending.delete(id);
      try {
        if (command) sessionStorage.setItem(key + '.routine.' + id, JSON.stringify(command));
        else sessionStorage.removeItem(key + '.routine.' + id);
      } catch { /* The in-memory command remains available when session storage is full. */ }
    }
    function renderFollowup(task) {
      if (!task.followUp) return;
      const section = element('section', '', 'inline-state followup-container');
      if (task.delivery && task.status === 'completed' && !task.archived && !task.followUp.routines.length) {
        const choices = element('div', '', 'followup-choices');
        choices.append(element('h2', '下一步你可以：'));
        const selectedChoice = followupChoices.get(task.id);
        for (const [value, text] of [['schedule', '定时更新报告'], ['continue', '继续补充'], ['keep', '保留本次结果']]) {
          const row = element('div', '', 'followup-option');
          const label = element('label');
          const input = element('input'); input.type = 'radio'; input.name = 'report-followup'; input.value = value; input.checked = selectedChoice === value;
          input.addEventListener('change', () => {
            followupChoices.set(task.id, value);
            renderChat();
            if (value === 'continue') { field.focus(); if (!field.value) field.placeholder = '继续补充这份报告…'; }
            else byId('column').querySelector('input[name="report-followup"]:checked')?.focus({ preventScroll: true });
          });
          label.append(input, element('span', text)); row.append(label);
          if (value === 'schedule' && selectedChoice === value) {
            row.append(element('small', task.followUp.routines.length ? '将新增一条定时' : '定时尚未创建'), button('设置定时', event => openFollowup(task, undefined, event.currentTarget), 'primary followup-setup'));
          }
          choices.append(row);
        }
        if (selectedChoice === 'keep') choices.append(element('p', '本次结果保留在会话中。', 'followup-feedback'));
        section.append(choices);
      }
      const pending = pendingFollowup(task.id);
      if (pending) section.append(button('有一项提交待核对 · 查看', () => openFollowup(task), 'followup-card'));
      if (task.followUp.routines.length) {
        const list = element('div', '', 'followup-list');
        if (task.delivery) {
          const actions = element('div', '', 'followup-complete-actions');
          const file = task.files.find(file => file.state === 'verified' && !file.deliveryId);
          if (file) actions.append(button('查看报告', event => showPreview(task.id, file, event.currentTarget)));
          const saved = element('button', '已设置定时'); saved.type = 'button'; saved.disabled = true; actions.append(saved);
          actions.append(button('继续补充', () => field.focus())); list.append(actions);
        } else list.append(element('h2', '定时跟进'));
        for (const rule of task.followUp.routines) {
          const row = button('', () => openFollowup(task, rule), 'followup-card followup-receipt');
          row.append(icon('calendar'));
          const text = element('span', '', 'receipt-facts');
          const heading = { paused: '已暂停定时：', cancelled: '已取消定时：', completed: '已完成定时：', scheduled: '已创建定时任务：' }[rule.status];
          text.append(element('strong', heading + (task.brief?.outcome || rule.objective)));
          text.append(element('small', scheduleLabel(rule.schedule)));
          if (rule.nextRunAt && rule.status === 'scheduled') text.append(element('small', '下次运行：' + routineDate(rule.nextRunAt, rule.schedule.timeZone)));
          text.append(element('small', '每次上限 US$' + rule.budget.maxEstimatedCostUsd + ' · ' + rule.budget.maxDurationMs / 60000 + ' 分钟'));
          text.append(element('small', rule.lastOccurrence ? routineOccurrenceStatus(rule.lastOccurrence.status) : '尚未运行'));
          row.append(text, element('small', '查看定时', 'receipt-open')); list.append(row);
        }
        section.append(list);
      }
      return section.childNodes.length ? section : undefined;
    }
    function fillFollowup(values) {
      byId('followup-objective').value = values.objective;
      byId('followup-frequency').value = values.schedule.kind;
      byId('followup-weekday').value = values.schedule.weekday ?? 1;
      byId('followup-time').value = values.schedule.time;
      byId('followup-zone').value = values.schedule.timeZone;
      byId('followup-cost').value = values.budget.maxEstimatedCostUsd ?? '';
      byId('followup-duration').value = values.budget.maxDurationMs / 60000;
      byId('followup-tokens').value = values.budget.maxTotalTokens ?? '';
      byId('followup-weekday-row').hidden = values.schedule.kind !== 'weekly';
      byId('followup-repeat').value = values.schedule.kind === 'daily' ? 'daily' : String(values.schedule.weekday ?? 1);
      updateFollowupBudget();
    }
    function updateFollowupBudget() {
      const cost = byId('followup-cost').value, duration = byId('followup-duration').value;
      byId('followup-budget-text').textContent = cost && duration ? 'US$' + cost + ' · ' + duration + ' 分钟' : '请设置';
    }
    function expandFollowup() {
      followupDialog.setAttribute('data-expanded', '');
      byId('followup-adjust').setAttribute('aria-expanded', 'true');
      positionFollowup();
    }
    function positionFollowup() {
      if (!followupDialog.open || followupDialog.matches(':modal') || !followup) return;
      if (!followup.anchor?.isConnected && selected === followup.taskId) followup.anchor = byId('column').querySelector('.followup-setup');
      if (!followup.anchor?.isConnected) return;
      const rect = followup.anchor.getBoundingClientRect(), width = followupDialog.offsetWidth, height = followupDialog.offsetHeight;
      followupDialog.style.setProperty('--followup-left', Math.max(16, Math.min(innerWidth - width - 16, rect.right - width)) + 'px');
      followupDialog.style.setProperty('--followup-top', (rect.bottom + height + 24 < innerHeight ? rect.bottom + 10 : Math.max(16, rect.top - height - 10)) + 'px');
    }
    function followupValues() {
      const kind = byId('followup-frequency').value;
      const tokens = byId('followup-tokens').value;
      return { objective: byId('followup-objective').value.trim(),
        schedule: { kind, ...(kind === 'weekly' ? { weekday: Number(byId('followup-weekday').value) } : {}),
          time: byId('followup-time').value, timeZone: byId('followup-zone').value.trim() },
        budget: { maxEstimatedCostUsd: Number(byId('followup-cost').value), maxDurationMs: Math.round(Number(byId('followup-duration').value) * 60000),
          ...(tokens ? { maxTotalTokens: Number(tokens) } : {}) } };
    }
    function followupNotice(message = '', tone = '') {
      const node = byId('followup-notice'); node.hidden = !message; node.textContent = message; node.dataset.tone = tone;
    }
    function paintFollowup() {
      const s = followup; if (!s) return;
      const editing = s.mode !== 'detail';
      followupDialog.dataset.mode = s.mode;
      byId('followup-title').textContent = s.mode === 'new' ? '定时更新' : editing ? '编辑日程' : '定时详情';
      const badge = byId('followup-badge');
      badge.hidden = editing && !s.busy && !s.command;
      badge.textContent = s.busy ? '正在保存' : s.command ? '等待确认' : editing ? '' : routineStatus(s.rule);
      byId('followup-context').textContent = s.title;
      byId('followup-executor').textContent = s.executor;
      const saved = byId('followup-saved'); saved.hidden = !editing || !s.rule;
      saved.textContent = s.rule ? '当前已保存：' + scheduleLabel(s.rule.schedule) + (s.rule.status === 'paused' ? ' · 已暂停' : '') : '';
      byId('followup-form').hidden = !editing;
      byId('followup-detail').hidden = editing;
      byId('followup-detail-actions').hidden = editing;
      followupFields.disabled = Boolean(s.busy || s.command);
      byId('followup-cancel').disabled = Boolean(s.busy);
      byId('followup-cancel').textContent = s.command ? '关闭，稍后核对' : s.mode === 'edit' ? '取消编辑' : '取消';
      workspaceButtonBusy(byId('followup-save'), false);
      byId('followup-save').textContent = s.command ? '核对提交结果' : s.mode === 'edit' ? '保存日程' : '创建定时';
      workspaceButtonBusy(byId('followup-save'), Boolean(s.busy));
      if (!editing) paintFollowupDetail(s);
      positionFollowup();
    }
    function paintFollowupDetail(s) {
      const rule = s.rule;
      const actions = byId('followup-detail-actions');
      const detail = byId('followup-detail'); detail.replaceChildren();
      const overview = element('section', '', 'followup-overview');
      const head = element('div', '', 'followup-overview-head');
      const copy = element('div', '', 'followup-overview-copy'); copy.append(element('h2', s.title), element('p', rule.objective));
      head.append(assistantMark(), copy, actions); overview.append(head);
      const state = element('div', '', 'followup-schedule-status');
      const next = rule.status === 'paused' ? '恢复后按日程运行' : rule.nextRunAt ? '下次自动运行：' + routineDate(rule.nextRunAt, rule.schedule.timeZone) : '暂无下次运行';
      state.append(element('strong', routineStatus(rule)), element('span', next), element('small', '执行对象：' + s.executor)); overview.append(state);
      detail.append(overview);
      const grid = element('div', '', 'followup-detail-grid');
      const settings = element('aside', '', 'followup-settings'); settings.append(element('h3', '当前设置'));
      const facts = element('dl', '', 'followup-facts');
      const limits = ['US$' + rule.budget.maxEstimatedCostUsd, rule.budget.maxDurationMs / 60000 + ' 分钟'];
      if (rule.budget.maxTotalTokens) limits.push(rule.budget.maxTotalTokens + ' token');
      for (const [label, value] of [['频率', scheduleLabel(rule.schedule).split(' · ')[0]], ['时区', rule.schedule.timeZone || '按触发条件'], ['每次运行上限', limits.join(' · ')], ['结果去向', '当前会话']]) {
        const row = element('div'); row.append(element('dt', label), element('dd', value)); facts.append(row);
      }
      settings.append(facts);
      const history = element('section', '', 'followup-history'); history.append(element('h3', '运行记录'));
      if (!rule.history) history.append(element('p', '正在读取运行记录…'));
      else if (!rule.history.length) history.append(element('p', '尚无运行记录。下次运行后，结果会回到本会话。'));
      else for (const row of rule.history) {
        const run = element('article', '', 'followup-run');
        const body = element('div'); body.append(element('strong', routineDate(row.scheduledAt, rule.schedule.timeZone)), element('p', statuses[row.taskStatus] || statuses[row.status] || row.status));
        if (row.taskSummary) body.append(element('p', row.taskSummary));
        run.append(assistantMark(), body);
        if (row.taskStatus === 'completed') run.append(button('查看报告', () => select(row.taskId)));
        history.append(run);
      }
      grid.append(history, settings); detail.append(grid);
      actions.replaceChildren();
      actions.append(button('关闭', () => followupDialog.close()));
      if (s.command) actions.append(button('核对提交结果', () => submitFollowup(), 'primary'));
      else {
        if (s.rule.canEdit) actions.append(button('编辑日程', () => {
          ++s.read; s.mode = 'edit'; s.conflict = false; fillFollowup(s.rule); followupNotice(); paintFollowup(); void previewFollowup();
        }));
        if (['scheduled', 'paused'].includes(rule.status)) actions.append(button(rule.status === 'paused' ? '恢复定时' : '暂停定时', () => {
          const action = rule.status === 'paused' ? 'resume' : 'pause';
          s.command = { path: routinePath(s.taskId, rule.id) + '/' + action,
            body: { requestId: crypto.randomUUID(), expectedRevision: rule.revision }, action, rule, title: s.title };
          void submitFollowup();
        }));
      }
      for (const node of actions.querySelectorAll('button')) node.disabled = Boolean(s.busy);
    }
    async function editFollowup(task, rule) {
      await openFollowup(task, rule);
      if (followup.command) return;
      ++followup.read; followup.mode = 'edit'; fillFollowup(rule); paintFollowup(); void previewFollowup();
    }
    async function openFollowup(task, rule, anchor) {
      const command = pendingFollowup(task.id);
      const existing = command?.rule || rule;
      const s = { taskId: task.id, title: task.brief?.outcome || task.title || task.objective || '报告跟进',
        executor: existing?.assistant && task.followUp.executor === 'Kada' ? '已选助手' : task.followUp.executor, rule: existing, anchor,
        mode: command ? (command.action === 'create' ? 'new' : command.action === 'edit' ? 'edit' : 'detail') : rule ? 'detail' : 'new',
        command, read: 0, preview: 0, busy: false, fromFollowups:view==='followups' };
      followup = s;
      followupDialog.removeAttribute('data-expanded');
      byId('followup-adjust').setAttribute('aria-expanded', 'false');
      followupNotice(command ? '提交结果尚未确认。请核对原请求后再继续，避免重复创建或覆盖修改。' : '');
      if (s.mode !== 'detail') fillFollowup(command?.body || rule || {
        objective: task.delivery ? '根据当前项目资料更新这份报告：' + task.delivery.summary : '跟进“'+task.title+'”，整理最新进展。',
        schedule: { kind: 'weekly', weekday: 1, time: '09:00', timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
        budget: task.brief?.budget || { maxEstimatedCostUsd: null, maxDurationMs: 1200000 },
      });
      paintFollowup();
      if (s.mode === 'new' && (command || !byId('followup-cost').value)) expandFollowup();
      if (!followupDialog.open) {
        if (s.mode === 'new' && anchor && !narrow.matches) followupDialog.show();
        else followupDialog.showModal();
      }
      positionFollowup();
      if (!command && rule) void loadFollowup(s);
      else if (!command) void previewFollowup();
    }
    async function loadFollowup(s) {
      const read = ++s.read;
      try {
        const rule = await api(routinePath(s.taskId, s.rule.id));
        if (followup !== s || read !== s.read) return;
        s.rule = rule; s.readError = false; s.conflict = false;
        if (s.mode === 'edit') fillFollowup(rule);
        paintFollowup();
        if (s.accepted && (rule.revision !== s.accepted.revision || rule.status !== s.accepted.status)) {
          followupNotice('已确认保存，设置后来有变化，请核对当前详情。');
        }
      } catch (failure) {
        if (followup !== s || read !== s.read) return;
        s.readError = true; paintFollowup();
        followupNotice((s.receipt ? s.receipt + '；详情读取失败：' : '详情读取失败：') + failure.message, 'error');
      }
    }
    async function previewFollowup() {
      const s = followup; if (!s || s.mode === 'detail' || s.busy || s.command) return;
      const version = ++s.preview;
      byId('followup-weekday-row').hidden = byId('followup-frequency').value !== 'weekly';
      const next = byId('followup-next'); next.textContent = '正在核对下次运行时间…';
      try {
        const result = await api(routinePath(s.taskId) + '/preview', { schedule: followupValues().schedule });
        if (followup !== s || version !== s.preview || s.mode === 'detail') return;
        next.textContent = '下次运行：' + routineDate(result.nextRunAt, result.schedule.timeZone) + ' · ' + result.schedule.timeZone +
          (result.nextTiming?.explanation ? ' · ' + result.nextTiming.explanation : '') +
          (s.rule?.status === 'paused' ? '（已暂停）' : '');
        positionFollowup();
      } catch (failure) { if (followup === s && version === s.preview) next.textContent = '无法计算下次运行：' + failure.message; }
    }
    async function submitFollowup() {
      const s = followup; if (!s || s.busy) return;
      ++s.read;
      if (!s.command) {
        if (!byId('followup-form').checkValidity()) expandFollowup();
        if (!byId('followup-form').reportValidity()) return;
        s.command = { path: routinePath(s.taskId, s.rule?.id), body: { ...followupValues(), requestId: crypto.randomUUID(),
          ...(s.rule ? { expectedRevision: s.rule.revision } : {}) }, action: s.rule ? 'edit' : 'create', rule: s.rule, title: s.title };
      }
      const command = s.command;
      s.reconciled = false;
      rememberFollowup(s.taskId, command);
      s.busy = true; ++s.preview; followupNotice('正在保存，请稍候…'); paintFollowup();
      let saved;
      try { saved = await api(command.path, command.body); }
      catch (failure) {
        if (command.action === 'create' && failure.status === 409 && failure.current) {
          saved = failure.current;
          s.reconciled = true;
        } else {
          s.busy = false;
          const explicit = failure.status >= 400 && failure.status < 500 && failure.status !== 408;
          if (explicit) { rememberFollowup(s.taskId); s.command = null; s.conflict = failure.status === 409; }
          if (followup === s) {
            paintFollowup();
            if (s.mode === 'new') expandFollowup();
            followupNotice(explicit ? '保存失败，你填写的内容已保留。' + failure.message : '暂时无法确认是否保存成功。请先核对保存结果。', explicit ? 'error' : '');
          }
          if (current?.id === s.taskId) renderChat();
          return;
        }
      }
      rememberFollowup(s.taskId); s.command = null; s.busy = false; followupChoices.delete(s.taskId);
      s.rule = saved; s.accepted = saved; s.mode = 'detail';
      s.receipt = s.reconciled ? '定时已创建，设置后来有变化，请核对当前详情' :
        ({ create: '定时已创建', edit: '日程已保存', pause: '定时已暂停', resume: '定时已恢复' })[command.action];
      if (followup === s) {
        const promote = followupDialog.open && !followupDialog.matches(':modal');
        if (promote) { followupDialog.close(); followup = s; }
        followupNotice(s.receipt + '。结果将回到本会话。'); paintFollowup();
        if (promote && command.action !== 'create') followupDialog.showModal();
        if (command.action === 'create' || s.fromFollowups) { if (followupDialog.open) followupDialog.close(); followup = undefined; }
        void loadFollowup(s);
      }
      if (current?.id === s.taskId && current.followUp) {
        const rules = current.followUp.routines; const index = rules.findIndex(rule => rule.id === saved.id);
        if (index < 0) rules.push(saved); else rules[index] = saved;
        renderChat(command.action === 'create');
        void refreshTask(s.taskId, selectionVersion).catch(failure => { if (selected === s.taskId) error('日程已保存；会话读取失败：' + failure.message); });
      }
      if(view==='followups')void refreshFollowups();
    }
    byId('followup-form').addEventListener('submit', event => { event.preventDefault(); void submitFollowup(); });
    byId('followup-cancel').addEventListener('click', () => {
      if (followup?.busy) return;
      if(followup?.fromFollowups && !followup.command){followupDialog.close();return;}
      if (followup?.mode === 'edit' && !followup.command) { followup.mode = 'detail'; followupNotice(); paintFollowup(); }
      else followupDialog.close();
    });
    byId('followup-adjust').addEventListener('click', expandFollowup);
    for (const id of ['followup-cost', 'followup-duration']) byId(id).addEventListener('input', updateFollowupBudget);
    byId('followup-repeat').addEventListener('change', () => {
      const value = byId('followup-repeat').value;
      byId('followup-frequency').value = value === 'daily' ? 'daily' : 'weekly';
      if (value !== 'daily') byId('followup-weekday').value = value;
      void previewFollowup();
    });
    for (const id of ['followup-frequency', 'followup-weekday', 'followup-time', 'followup-zone']) byId(id).addEventListener('change', previewFollowup);
    followupDialog.addEventListener('cancel', event => { if (followup?.busy) event.preventDefault(); });
    followupDialog.addEventListener('close', () => { if (!followupDialog.open) followup = undefined; });
    document.addEventListener('pointerdown', event => {
      if (followupDialog.open && !followupDialog.matches(':modal') && !followup?.busy &&
          !followupDialog.contains(event.target) && !followup?.anchor?.contains(event.target)) followupDialog.close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && followupDialog.open && !followupDialog.matches(':modal')) {
        event.preventDefault(); if (!followup?.busy) followupDialog.close();
      }
    });
    window.addEventListener('resize', positionFollowup);
    byId('scroll').addEventListener('scroll', positionFollowup, { passive: true });
`;
