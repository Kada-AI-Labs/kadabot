export const followupsViewStyle = String.raw`
  .followups-view { min-height: 0; overflow: auto; padding: 28px 27px; }
  .followups-layout { display: grid; grid-template-columns: minmax(420px, 1.45fr) minmax(300px, 1fr); min-height: 100%; gap: 25px; }
  .followups-main { min-width: 0; }
  .followups-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
  .followups-heading h2 { font-size: 32px; font-weight: 600; }
  .followups-heading button { min-height: 42px; padding-inline: 20px; font-size: 18px; }
  .followups-tabs { display: flex; border: 1px solid var(--line); border-radius: 16px; padding: 5px; gap: 4px; }
  .followups-tabs button { position: relative; flex: 1; padding: 7px 9px; border-radius: 12px; font-size: 17px; color: var(--muted); white-space: nowrap; }
  .followups-tabs button + button::before { content: ""; position: absolute; inset-block: 7px; inset-inline-start: -3px; width: 1px; background: var(--line); }
  .followups-tabs button[aria-pressed=true] { background: var(--brand-selection); color: var(--ink); }
  .followups-search { display: flex; align-items: center; gap: 12px; border: 1px solid var(--line); border-radius: 13px; padding: 7px 15px; margin: 15px 0 25px; }
  .followups-search input { flex: 1; min-width: 0; border: 0; background: transparent; outline: 0; font-size: 18px; }
  .followups-search input::placeholder { color: var(--muted); opacity: 1; }
  .followups-row { display: grid; grid-template-columns: 32px minmax(130px,1fr) auto minmax(130px,.7fr) 18px; gap: 14px; align-items: center;
    width: 100%; text-align: start; padding: 13px 12px; border-bottom: 1px solid var(--line); border-radius: 0; }
  .followups-row[aria-current=true] { background: var(--selected); border-radius: 13px; border-color: transparent; }
  @media (hover: hover) { .followups-row:hover { background: var(--hover); } }
  .followups-row > span { min-width: 0; }
  .followups-row strong { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 20px; font-weight: 550; overflow-wrap: anywhere; }
  .followups-row small { display: block; color: var(--muted); font-size: 15px; margin-top: 3px; }
  .followups-state { display: inline-block; padding: 3px 13px; border-radius: 18px; font-size: 16px; font-weight: 450; background: #e3f5ed; color: #285c49; }
  .followups-state[data-status=paused] { background: #eee9fa; color: #71608d; }
  .followups-state[data-status=cancelled] { background: var(--panel); color: var(--muted); }
  .followups-tabs button,.followups-inspector .actions button{font-weight:450;color:var(--ink);}
  .followups-inspector .actions button.primary{color:white;}
  .followups-next { font-size: 16px; border-left: 1px solid var(--line); padding-left: 14px; }
  .followups-inspector { border-left: 1px solid var(--line); padding-left: 23px; min-width: 0; }
  .followups-inspector h2 { font-size: 29px; font-weight: 600; line-height: 1.3; margin: 7px 0 12px; overflow-wrap: anywhere; }
  .followups-inspector > p { font-size: 18px; color: var(--muted); }
  .followups-inspector .actions { display: flex; gap: 12px; margin-block: 24px; }
  .followups-inspector .actions button { flex: 1; min-height: 44px; font-size: 18px; border: 1px solid var(--control-line); }
  .followups-facts { margin: 0; padding: 0; list-style: none; }
  .followups-facts li { display: flex; gap: 17px; align-items: center; font-size: 19px; padding: 10px 0; overflow-wrap: anywhere; }
  .followups-highlight { margin-top: 20px; padding: 13px 18px; display: flex; align-items: center; gap: 16px; background: #e6f7ef; border-radius: 13px; }
  .followups-highlight strong { display: block; font-size: 24px; font-weight: 550; }
  .followups-highlight small { display: block; color: var(--muted); font-size: 16px; }
  .followups-recent { margin-top: 22px; }
  .followups-recent h3 { font-size: 20px; font-weight: 550; margin: 0 0 12px; }
  .followups-run { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 17px; }
  .followups-run span { flex: 1; }
  .followups-run button { color: var(--link); white-space: nowrap; }
  .followups-empty { padding: 22px 10px; color: var(--muted); font-size: 17px; }
  #followups-error { color: var(--error); margin-bottom: 12px; }
  #new-followup-dialog label { display: block; margin-block: 14px 8px; }
  #new-followup-source { width: 100%; font: inherit; min-height: 44px; }
  @media(max-width:1100px) { .followups-layout { grid-template-columns: minmax(0,1fr); } .followups-inspector { border-left: 0; padding: 20px 0; border-top: 1px solid var(--line); } }
  @media(max-width:680px) { .followups-view { padding: 20px 15px; } .followups-heading h2 { font-size: 25px; } .followups-row { grid-template-columns: 24px minmax(0,1fr) auto; gap: 9px; } .followups-row > .followups-next { grid-column: 2/-1; border: 0; padding: 0; } .followups-row > svg:last-child { display:none; } .followups-tabs { overflow-x:auto; } .followups-tabs button { font-size:14px; } }
`;

export const followupsViewMarkup = String.raw`
  <section id="followups-view" class="followups-view" hidden aria-label="跟进">
    <p id="followups-error" role="alert" hidden></p>
    <div class="followups-layout">
      <section class="followups-main"><div class="followups-heading"><h2>跟进</h2><button class="primary" id="new-followup" type="button">新建跟进</button></div>
        <nav class="followups-tabs" id="followups-tabs" aria-label="跟进状态"></nav>
        <label class="followups-search"><span id="followups-search-icon"></span><input type="search" id="followups-search" placeholder="搜索跟进" aria-label="搜索跟进"></label>
        <div id="followups-list"></div>
      </section>
      <aside class="followups-inspector" id="followups-inspector" aria-label="跟进详情"></aside>
    </div>
  </section>
  <dialog class="modal kada-controls" id="new-followup-dialog" aria-labelledby="new-followup-title"><form id="new-followup-form">
    <h2 id="new-followup-title">新建跟进</h2><label for="new-followup-source">结果回到哪个会话？</label><select id="new-followup-source" required></select>
    <p id="new-followup-error" role="alert"></p><div class="actions kada-action-row"><button type="button" id="new-followup-cancel">取消</button><button type="submit" class="primary">设置定时</button></div>
  </form></dialog>
`;

export const followupsViewScript = String.raw`
    let projectRoutines = [], selectedRoutine, routineFilter = 'all', routineViewRead = 0, routineDetailRead = 0, routinesLoaded = false;
    const routineGroup = rule => rule.status === 'scheduled' ? 'active' : rule.status === 'paused' ? 'paused' : 'ended';
    async function openFollowups(remember = true) {
      closePreview(); closeReport();
      if (followupDialog.open) followupDialog.close();
      if (remember) rememberView('followups', null);
      changeView('followups'); updateAddress({ view: 'followups' });
      await refreshFollowups();
    }
    async function refreshFollowups() {
      const read = ++routineViewRead;
      const finishLoading = !routinesLoaded ? workspaceLoading(byId('followups-list')) : () => {};
      byId('followups-list').setAttribute('aria-busy', 'true');
      byId('followups-error').hidden = true;
      try {
        const result = await api('/routines');
        if (read !== routineViewRead || view !== 'followups') return;
        projectRoutines = result.routines;
        routinesLoaded = true;
        if (!projectRoutines.some(rule => rule.id === selectedRoutine)) selectedRoutine = projectRoutines[0]?.id;
        renderFollowups(); void loadRoutineInspector();
      } catch (failure) { if (view === 'followups' && read === routineViewRead) { byId('followups-error').textContent = failure.message; byId('followups-error').hidden = false; } }
      finally { finishLoading(); if (read === routineViewRead) byId('followups-list').removeAttribute('aria-busy'); }
    }
    function renderFollowups() {
      byId('new-followup').textContent = directory.threads.length ? '新建跟进' : '开始新对话';
      const tabs = byId('followups-tabs'); tabs.replaceChildren();
      for (const [value, label] of [['all','全部'],['active','进行中'],['paused','已暂停'],['ended','已结束']]) {
        const count = projectRoutines.filter(rule => value === 'all' || routineGroup(rule) === value).length;
        const tab = button(label + ' ' + count, () => { routineFilter = value; renderFollowups(); void loadRoutineInspector(); }); tab.setAttribute('aria-pressed', String(routineFilter === value)); tabs.append(tab);
      }
      const query = byId('followups-search').value.trim().toLocaleLowerCase();
      const rows = projectRoutines.filter(rule => (routineFilter === 'all' || routineGroup(rule) === routineFilter) && (rule.objective + ' ' + rule.sourceTitle).toLocaleLowerCase().includes(query));
      if(!rows.some(rule=>rule.id===selectedRoutine))selectedRoutine=rows[0]?.id;
      const list = byId('followups-list'); list.replaceChildren();
      for (const rule of rows) {
        const row = button('', () => {
          selectedRoutine = rule.id;
          if (narrow.matches) byId('followups-view').dataset.detail = 'true';
          renderFollowups(); void loadRoutineInspector();
        }, 'followups-row');
        row.setAttribute('aria-current', String(rule.id === selectedRoutine));
        const name = element('span'), title = element('strong', rule.sourceTitle);
        title.title = rule.sourceTitle; name.append(title, element('small', rule.objective));
        const state = element('span', routineStatus(rule), 'followups-state'); state.dataset.status = rule.status;
        const next = element('span', rule.status === 'scheduled' && rule.nextRunAt ? routineDate(rule.nextRunAt, rule.schedule.timeZone) : rule.status === 'paused' ? '已有报告保留' : '查看历史记录', 'followups-next');
        row.append(icon('calendar'), name, state, next, icon('forward')); list.append(row);
      }
      if (!rows.length) {
        const empty = element('div', '', 'followups-empty');
        empty.append(element('p', query ? '没有找到“' + byId('followups-search').value.trim() + '”相关的跟进。'
          : projectRoutines.length ? '当前状态下没有跟进。' : '还没有设置跟进。'));
        if (query || routineFilter !== 'all') empty.append(button('清除筛选', () => {
          routineFilter = 'all'; byId('followups-search').value = ''; renderFollowups(); void loadRoutineInspector();
        }, 'subtle'));
        else {
          if (!directory.threads.length) empty.append(element('p', '先开始一个对话，再为它设置定时跟进。'));
          empty.append(button(directory.threads.length ? '新建跟进' : '开始新对话', () => byId('new-followup').click(), 'subtle'));
        }
        list.append(empty);
      }
      const rule = projectRoutines.find(rule => rule.id === selectedRoutine);
      if (!rule) {
        delete byId('followups-view').dataset.detail;
        byId('followups-inspector').replaceChildren(element('p', '选择一项跟进查看详情。', 'followups-empty'));
      }
    }
    function routineTask(rule) { return { id: rule.sourceId, title: rule.sourceTitle, followUp: { executor: rule.executor, routines: [rule] }, delivery: null }; }
    async function loadRoutineInspector() {
      const rule = projectRoutines.find(rule => rule.id === selectedRoutine); if (!rule) return;
      const read = ++routineDetailRead;
      paintRoutineInspector(rule);
      try {
        const detail = await api(routinePath(rule.sourceId, rule.id));
        if (read !== routineDetailRead || view !== 'followups' || selectedRoutine !== rule.id) return;
        paintRoutineInspector({ ...rule, ...detail });
      } catch (failure) { if (read === routineDetailRead && view === 'followups') byId('followups-inspector').append(element('p', '详情读取失败：' + failure.message, 'queue-error')); }
    }
    function paintRoutineInspector(rule) {
      const panel = byId('followups-inspector');
      const back = button('返回跟进列表', () => {
        delete byId('followups-view').dataset.detail;
        for (const row of byId('followups-list').querySelectorAll('.followups-row')) if (row.getAttribute('aria-current') === 'true') row.focus({ preventScroll: true });
      }, 'followups-mobile-back');
      panel.replaceChildren(back, element('h2', rule.sourceTitle), element('p', rule.objective));
      const actions = element('div', '', 'actions');
      if (rule.canEdit) actions.append(button('编辑日程', async () => { await openFollowup(routineTask(rule), rule); if(followup.command)return; ++followup.read; followup.mode = 'edit'; fillFollowup(rule); paintFollowup(); }, 'primary'));
      if (['scheduled','paused'].includes(rule.status)) actions.append(button(rule.status === 'paused' ? '恢复定时' : '暂停定时', async () => {
        await openFollowup(routineTask(rule), rule);
        if(followup.command)return;
        const action = rule.status === 'paused' ? 'resume' : 'pause';
        followup.command = { path: routinePath(rule.sourceId, rule.id) + '/' + action, body: { requestId: crypto.randomUUID(), expectedRevision: rule.revision }, action, rule, title: rule.sourceTitle };
        void submitFollowup();
      })); panel.append(actions);
      const facts = element('ul', '', 'followups-facts');
      for (const [symbol, value] of [['calendar',scheduleLabel(rule.schedule).split(' · ')[0]],['globe',rule.schedule.timeZone||'按触发条件'],['clock','每次上限 US$' + rule.budget.maxEstimatedCostUsd + ' · ' + rule.budget.maxDurationMs / 60000 + ' 分钟'],['folder','结果回到 ' + rule.sourceTitle]]) { const row = element('li'); row.append(icon(symbol), element('span', value)); facts.append(row); } panel.append(facts);
      if (rule.status === 'scheduled' && rule.nextRunAt) { const next = element('div', '', 'followups-highlight'), text = element('span'); text.append(element('small','下次运行'), element('strong', routineDate(rule.nextRunAt, rule.schedule.timeZone))); next.append(icon('calendar'),text); panel.append(next); }
      const recent = element('section', '', 'followups-recent'); recent.append(element('h3','最近运行'));
      if (!rule.history) recent.append(element('p','正在读取…','status-text'));
      else if (!rule.history.length) recent.append(element('p','尚无运行记录。','status-text'));
      else for (const run of rule.history) { const row = element('div','','followups-run'); row.append(icon('calendar'),element('span',routineDate(run.scheduledAt, rule.schedule.timeZone)),element('small',routineHistoryStatus(run))); if (run.taskStatus === 'completed') row.append(button('查看报告',()=>select(run.taskId))); recent.append(row); }
      if (rule.history?.find(run=>run.taskSummary)) { const summary = rule.history.find(run=>run.taskSummary); recent.append(element('h3','最新简报'),element('p',summary.taskSummary)); } panel.append(recent);
    }
    byId('followups-search-icon').append(icon('search'));
    byId('followups-search').addEventListener('input', ()=>{renderFollowups();void loadRoutineInspector();});
    byId('followups').addEventListener('click',()=>void openFollowups());
    byId('new-followup').addEventListener('click',()=>{
      if (!directory.threads.length) { void select(null); return; }
      const source = byId('new-followup-source'); source.replaceChildren();
      for (const thread of directory.threads) { const option = element('option',thread.title); option.value=thread.id; source.append(option); }
      byId('new-followup-error').textContent=''; byId('new-followup-dialog').showModal();
    });
    byId('new-followup-cancel').addEventListener('click',()=>byId('new-followup-dialog').close());
    byId('new-followup-form').addEventListener('submit',async event=>{
      event.preventDefault();
      try { const task=await api(taskPath(byId('new-followup-source').value)); if (!task.followUp) throw new Error('请选择支持定时的本机会话。'); byId('new-followup-dialog').close(); await openFollowup(task); }
      catch(failure){byId('new-followup-error').textContent=failure.message;}
    });
`;
