export const followupsViewStyle = String.raw`
  #followups-view { display:flex; flex-direction:column; min-width:0; min-height:0; height:100%; overflow:hidden; padding:0; background:var(--surface,Canvas); color:var(--ink,CanvasText); }
  #followups-view .followups-layout { flex:1; min-height:0; width:100%; margin:0; display:grid; grid-template-columns:minmax(320px,380px) minmax(0,1fr); align-items:stretch; gap:0; }
  #followups-view .followups-main { display:flex; flex-direction:column; min-width:0; min-height:0; overflow-y:auto; border:0; border-inline-end:1px solid var(--line,GrayText); border-radius:0; padding:var(--settings-content-top) 20px var(--settings-content-bottom); background:var(--sidebar,Canvas); scrollbar-gutter:stable; }
  #followups-inspector { display:flex; flex-direction:column; min-width:0; min-height:0; overflow-y:auto; border:0; border-radius:0; padding:var(--settings-content-top) var(--settings-content-inline) var(--settings-content-bottom); background:var(--surface,Canvas); scrollbar-gutter:stable; }
  #followups-inspector > * { width:100%; max-width:calc(var(--settings-content-width) - 2 * var(--settings-content-inline)); margin-inline:auto; flex-shrink:0; }
  #followups-view .followups-heading { display:flex; flex:none; align-items:baseline; justify-content:space-between; gap:12px; margin-bottom:var(--space-section); }
  #followups-view .followups-subtitle { margin: 0; font-size:var(--font-control); line-height:var(--line-control); color: var(--muted, GrayText); }
  #followups-view .followups-heading button { flex:none; min-height:var(--settings-control-height); padding:7px 12px; font-size:var(--font-control);line-height:var(--line-control); font-weight:600; border-radius:var(--control-radius,8px); }
  #followups-view :is(.followups-tabs,.followups-search) { flex:none; }
  #followups-list { flex: 1; display: flex; flex-direction: column; min-height: 0; }
  #followups-view button.primary, #new-followup-dialog button.primary { background: var(--primary, CanvasText); color: var(--primary-fg, Canvas); border-color: var(--primary, CanvasText); }
  #followups-view button.primary:disabled, #new-followup-dialog button.primary:disabled { background:var(--panel);color:var(--muted);border-color:var(--line);box-shadow:none; }
  #followups-view .followups-tabs { display:flex; gap:0; padding:0; border:0; border-bottom:1px solid var(--line,GrayText); border-radius:0; background:transparent; }
  #followups-view .followups-tabs button { flex:1; min-width:0; min-height:var(--settings-control-height); padding:7px 4px; border:0; border-bottom:2px solid transparent; border-radius:0; background:transparent; font-size:var(--font-control);line-height:var(--line-control); font-weight:500; color:var(--muted,GrayText); white-space:nowrap; }
  #followups-view .followups-tabs button[aria-pressed=true] { background:transparent; border-bottom-color:var(--brand); color:var(--brand-ink,CanvasText); box-shadow:none; }
  #followups-view .followups-tab-count { margin-inline-start: 4px; font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 400; font-variant-numeric: tabular-nums; }
  #followups-view .followups-search { display:flex; align-items:center; gap:8px; min-height:var(--settings-control-height); padding:7px 10px; margin:12px 0; border:1px solid var(--control-line,GrayText); border-radius:var(--control-radius,8px); background:var(--surface,Canvas); box-shadow:none; }
  #followups-search-icon { display: flex; color: var(--muted, GrayText); }
  #followups-view .followups-search input { flex: 1; min-width: 0; padding: 0; border: 0; background: transparent; font-size:var(--font-control); line-height:var(--line-control); color: var(--ink, CanvasText); }
  #followups-view .followups-search input::placeholder { color: var(--muted, GrayText); opacity: 1; }
  #followups-view .followups-search:focus-within { outline: 2px solid var(--focus, Highlight); outline-offset: 2px; }
  #followups-view .followups-search input:focus-visible { outline: none; }
  #followups-view .followups-row { display: grid; grid-template-columns: 18px minmax(0,1fr) auto 14px; gap: 5px 10px; align-items: start; width: 100%; min-height: 80px; text-align: start; padding: 12px 10px; border: 0; border-bottom: 1px solid var(--line, GrayText); border-radius: 0; background: transparent; color: var(--ink, CanvasText); }
  #followups-view .followups-row[aria-current=true] { background: var(--brand-soft, var(--selected, Canvas)); box-shadow: inset 2px 0 var(--brand); }
  #followups-view .followups-row > svg:first-child { grid-row: 1 / span 2; margin-top: 3px; color: var(--muted, GrayText); }
  #followups-view .followups-row > svg:last-child { grid-column: 4; grid-row: 1 / span 2; align-self: center; width: 14px; color: var(--muted, GrayText); }
  #followups-view .followups-copy { grid-column:2 / 4; grid-row:1; min-width:0; }
  #followups-view .followups-row strong { display: block; font-size:var(--font-body); font-weight: 600; line-height:var(--line-body); overflow-wrap: anywhere; }
  #followups-view .followups-row small { display: block; margin-top: 3px; color: var(--muted, GrayText); font-size:var(--font-caption); line-height:var(--line-caption); overflow-wrap: anywhere; }
  #followups-view .followups-state { display: inline-flex; align-items: center; justify-self: start; gap: 6px; padding: 0; border: 0; border-radius: 0; font-size:var(--font-caption); font-weight: 500; line-height:var(--line-caption); white-space: nowrap; background: transparent; color: var(--muted, var(--ink, CanvasText)); }
  #followups-view .followups-state::before { content:""; width:6px; height:6px; flex:none; border-radius:50%; background:currentColor; }
  #followups-view .followups-row > .followups-state { grid-column:2; grid-row:2; justify-self:start; }
  #followups-view .followups-next { display:flex; flex-wrap:wrap; justify-content:end; align-self:center; gap:2px 6px; grid-column:3; grid-row:2; min-width:0; padding:0; border:0; font-size:var(--font-caption);line-height:var(--line-caption); font-variant-numeric:tabular-nums; color:var(--muted,GrayText); overflow-wrap:anywhere; text-align:end; }
  #followups-view .followups-next-time { font-variant-numeric: tabular-nums; }
  #followups-inspector { background:var(--surface,Canvas); }
  #followups-view .followups-detail-heading { display: flex; align-items: start; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
  #followups-view .followups-inspector h2 { flex: 1; min-width: 0; margin: 0; font-size:var(--font-section); font-weight: 600; line-height:var(--line-section); overflow-wrap: anywhere; }
  #followups-view .followups-inspector > p { margin: 0; font-size:var(--font-control); line-height:var(--line-control); color: var(--muted, GrayText); overflow-wrap: anywhere; }
  #followups-view .followups-inspector .actions { display: flex; gap: 8px; margin-block: 18px; }
  #followups-view .followups-inspector .actions:empty { display: none; }
  #followups-view .followups-inspector .actions button { display:inline-flex; align-items:center; justify-content:center; gap:6px; flex:0 1 auto; min-height:var(--settings-control-height); padding:7px 12px; font-size:var(--font-control);line-height:var(--line-control); font-weight:500; border:1px solid var(--control-line,GrayText); border-radius:var(--control-radius,8px); background:var(--surface,Canvas); color:var(--ink,CanvasText); }
  #followups-view .followups-facts { margin: 0; padding: 0; border:0; font-size:var(--font-control);line-height:var(--line-control); font-variant-numeric: tabular-nums; }
  #followups-view .followups-facts > div { display: grid; grid-template-columns: 68px minmax(0,1fr); align-items:baseline; gap: 12px; padding:7px 0; }
  #followups-view .followups-facts dt { color: var(--muted, GrayText); }
  #followups-view .followups-facts dd { min-width: 0; margin: 0; overflow-wrap: anywhere; }
  #followups-view .followups-thread-link { display: inline-flex; align-items: center; gap: 5px; min-height: 30px; padding: 0; border: 0; background: transparent; color: var(--link, LinkText); font-size:var(--font-control);line-height:var(--line-control); text-align: start; overflow-wrap: anywhere; }
  #followups-view .followups-thread-link .workspace-icon { flex: none; }
  #followups-view .followups-highlight { display: flex; align-items: start; gap: 9px; margin-top: 16px; padding: 0 0 16px; border-bottom: 1px solid var(--line, GrayText); background: transparent; color: var(--ink, CanvasText); font-variant-numeric: tabular-nums; }
  #followups-view .followups-highlight > svg { margin-top: 2px; }
  #followups-view .followups-highlight time { display: block; margin-top: 4px; font-size:var(--font-section); font-weight: 600; line-height:var(--line-section); overflow-wrap: anywhere; }
  #followups-view .followups-highlight small { display: block; font-size:var(--font-caption);line-height:var(--line-caption); color: inherit; }
  #followups-view .followups-paused { display: flex; align-items: start; gap: 8px; margin-top: 12px; padding: 0; background: transparent; color: var(--muted, GrayText); font-size:var(--font-control); line-height:var(--line-control); }
  #followups-view .followups-paused .workspace-icon { flex: none; margin-top: 2px; }
  #followups-view .followups-recent { margin-top: 20px; }
  #followups-view .followups-recent h3 { margin: 0 0 8px; font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  #followups-view .followups-recent > p { margin: 0; font-size:var(--font-control); line-height:var(--line-control); overflow-wrap: anywhere; }
  #followups-view .followups-run { display: flex; align-items: center; gap: 8px; padding: 10px 0; border-bottom: 1px solid var(--line, GrayText); font-size:var(--font-caption);line-height:var(--line-caption); font-variant-numeric: tabular-nums; }
  #followups-view .followups-run > svg { color: var(--muted, GrayText); }
  #followups-view .followups-run-copy { display: grid; flex: 1; min-width: 0; gap: 3px; overflow-wrap: anywhere; }
  #followups-view .followups-run small { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted, GrayText); }
  #followups-view .followups-run[data-status=completed] small { color: var(--mint-ink, var(--ink, CanvasText)); }
  #followups-view .followups-report-link { min-height: 30px; padding: 4px 0 4px 8px; border: 0; background: transparent; color: var(--link, LinkText); font-size:var(--font-caption);line-height:var(--line-caption); white-space: nowrap; }
  #followups-view .followups-empty { flex:1; min-height:var(--settings-empty-height); padding:24px 12px; border:0; border-radius:0; background:transparent; box-shadow:none; color:var(--muted,GrayText); }
  #followups-view .followups-empty strong { color:var(--ink,CanvasText); }
  #followups-view .followups-empty p { margin: 0; max-width: 300px; }
  #followups-view .followups-empty button { margin-top: 6px; min-height: 34px; padding: 6px 14px; border: 1px solid var(--control-line, GrayText); border-radius: var(--control-radius, 8px); background: var(--surface, Canvas); color: var(--ink, CanvasText); font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; }
  #followups-view .followups-mobile-back { display: none; }
  #followups-view :is(.followups-heading h2,.followups-inspector h2) { text-wrap: balance; }
  #followups-view :is(.followups-inspector,.followups-main) { overscroll-behavior: contain; }
  #followups-view :is(.followups-row,.followups-tabs button,.followups-mobile-back,.followups-inspector .actions button):focus-visible { outline:2px solid var(--focus,Highlight); outline-offset:2px; }
  #followups-error { color: var(--error, CanvasText); margin: 12px 20px 0; font-size:var(--font-control);line-height:var(--line-control); }
  #new-followup-dialog { background: var(--surface, Canvas); color: var(--ink, CanvasText); }
  #new-followup-title { font-size:var(--font-section);line-height:var(--line-section); font-weight: 600; }
  #new-followup-dialog label { display: block; margin-block: 14px 8px; font-size:var(--font-control);line-height:var(--line-control); }
  #new-followup-source { width: 100%; min-height: 34px; font-size:var(--font-control);line-height:var(--line-control); }
  #new-followup-error { color: var(--error, CanvasText); font-size:var(--font-control);line-height:var(--line-control); }
  @media (hover: hover) {
    #followups-view button.primary:disabled:hover, #new-followup-dialog button.primary:disabled:hover { background:var(--panel); }
    #followups-view .followups-row:hover:not([aria-current=true]) { background: var(--hover, var(--panel, Canvas)); }
    #followups-view .followups-inspector .actions button:not(.primary):hover { background: var(--hover, var(--panel, Canvas)); }
    #followups-view button.primary:hover, #new-followup-dialog button.primary:hover { background: var(--primary-hover, var(--primary, CanvasText)); }
    #followups-view .followups-report-link:hover { text-decoration: underline; }
  }
  @media(max-width:900px) { #followups-view .followups-layout { grid-template-columns:minmax(0,1fr); } #followups-view .followups-main { border-inline-end:0; } #followups-inspector { display:none; } #followups-view[data-detail] .followups-main { display:none; } #followups-view[data-detail] .followups-inspector { display:flex; } #followups-view .followups-mobile-back { display:inline-flex; align-items:center; min-height:44px; padding:0; margin-bottom:12px; color:var(--link); } }
  @media (min-width: 760px) {
    #followups-view .followups-next { grid-column: 3; justify-content: end; justify-self: end; max-width: 170px; text-align: end; }
  }
  @media (max-width: 680px) {
    #followups-view { padding:0; }
    #followups-view .followups-layout { min-height: 0; gap: 0; }
    #followups-view .followups-main, #followups-inspector { padding:16px 16px 24px; }
    #followups-view .followups-heading { gap: 8px; margin-bottom: 14px; }
    #followups-view .followups-heading h2 { font-size:var(--font-title);line-height:var(--line-title); }
    #followups-view button, #new-followup-dialog button { min-height: 44px; }
    #followups-view .followups-heading button, #followups-view .followups-tabs button, #followups-view .followups-report-link { min-height: 44px; }
    #followups-view .followups-tabs { overflow-x: auto; }
    #followups-view .followups-tabs button { flex: 1 0 auto; padding-inline: 7px; font-size:var(--font-control);line-height:var(--line-control); }
    #followups-view .followups-search { min-height: 44px; margin-block: 12px; border:1px solid var(--line,GrayText); border-radius:var(--control-radius,8px); background:var(--surface,Canvas); }
    #followups-view .followups-search input, #new-followup-source { font-size:var(--font-section);line-height:var(--line-section); min-height: 30px; }
    #new-followup-source { min-height: 44px; }
    #followups-view .followups-row { grid-template-columns: 18px minmax(0,1fr) auto; gap: 5px 8px; padding-inline: 4px; }
    #followups-view .followups-row[aria-current=true] { border-radius:var(--control-radius,8px); }
    #followups-view .followups-row small { display: block; overflow: visible; -webkit-line-clamp: unset; }
    #followups-view .followups-row > svg:last-child { display: none; }
    #followups-view .followups-inspector { display: none; }
    #followups-view[data-detail] .followups-main { display: none; }
    #followups-view[data-detail] .followups-inspector { display:flex; padding:16px 16px 24px; border:0; }
    #followups-view .followups-mobile-back { display: inline-flex; align-items: center; padding: 0; margin-bottom: 12px; color: var(--link, LinkText); font-size:var(--font-control);line-height:var(--line-control); }
    #followups-view .followups-inspector .actions { margin-block: 16px; }
    #followups-view .followups-inspector .actions button { min-height: 44px; }
    #followups-view .followups-run { flex-wrap: wrap; }
  }
`;

export const followupsViewMarkup = String.raw`
  <section id="followups-view" class="followups-view" hidden aria-label="跟进">
    <p id="followups-error" role="alert" hidden></p>
    <div class="followups-layout">
      <section class="followups-main"><div class="followups-heading"><h2>跟进</h2><p class="followups-subtitle">按周期自动核对进展并同步结果</p><button class="primary" id="new-followup" type="button">新建跟进</button></div>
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
    let projectRoutines = [], selectedRoutine, routineFilter = 'all', routineViewRead = 0, routineDetailRead = 0, routinesLoaded = false, routineListReturn, routinePaintedId;
    const routineGroup = rule => rule.status === 'scheduled' ? 'active' : rule.status === 'paused' ? 'paused' : 'ended';
    const routineGroupLabel = rule => ({ active: '进行中', paused: '已暂停', ended: '已结束' }[routineGroup(rule)]);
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
      const view = byId('followups-view'), main = view.querySelector('.followups-main'), list = byId('followups-list');
      const scrollTop = main.scrollTop, active = document.activeElement;
      const focusFilter = active instanceof HTMLElement && byId('followups-tabs').contains(active) ? active.dataset.filter : undefined;
      const focusRoutine = active instanceof HTMLElement ? active.closest('.followups-row')?.dataset.routineId : undefined;
      const tabs = byId('followups-tabs'); tabs.replaceChildren();
      for (const [value, label] of [['all','全部'],['active','进行中'],['paused','已暂停'],['ended','已结束']]) {
        const count = projectRoutines.filter(rule => value === 'all' || routineGroup(rule) === value).length;
        const tab = button(label, () => { routineFilter = value; renderFollowups(); void loadRoutineInspector(); });
        tab.dataset.filter = value; tab.append(element('span', ' ' + count, 'followups-tab-count')); tab.setAttribute('aria-pressed', String(routineFilter === value)); tabs.append(tab);
      }
      const query = byId('followups-search').value.trim().toLocaleLowerCase();
      const rows = projectRoutines.filter(rule => (routineFilter === 'all' || routineGroup(rule) === routineFilter) && (rule.objective + ' ' + rule.sourceTitle).toLocaleLowerCase().includes(query));
      if(!rows.some(rule=>rule.id===selectedRoutine))selectedRoutine=rows[0]?.id;
      list.replaceChildren();
      for (const rule of rows) {
        const row = button('', () => {
          selectedRoutine = rule.id;
          if (matchMedia('(max-width: 900px)').matches) { routineListReturn = { id:rule.id, scrollTop:main.scrollTop }; view.dataset.detail = 'true'; }
          renderFollowups(); void loadRoutineInspector();
          if (view.hasAttribute('data-detail')) byId('followups-inspector').querySelector('h2')?.focus({ preventScroll:true });
        }, 'followups-row');
        row.dataset.routineId = rule.id;
        row.setAttribute('aria-current', String(rule.id === selectedRoutine));
        const name = element('span', '', 'followups-copy'), title = element('strong', rule.sourceTitle);
        title.title = rule.sourceTitle; name.append(title, element('small', rule.objective));
        const state = element('span', routineGroupLabel(rule), 'followups-state'); state.dataset.status = rule.status;
        const next = element('span', '', 'followups-next');
        if (rule.status === 'scheduled' && rule.nextRunAt) {
          const time = element('time', routineDate(rule.nextRunAt, rule.schedule.timeZone), 'followups-next-time');
          time.dateTime = new Date(rule.nextRunAt).toISOString(); next.append(element('span', '下次', 'followups-next-label'), time);
        } else next.textContent = rule.status === 'paused' ? '已暂停 · 记录保留' : rule.status === 'scheduled' ? '等待下次排期' : '查看历史记录';
        row.append(icon('calendar'), name, state, next, icon('forward')); list.append(row);
      }
      if (!rows.length) {
        const empty = element('div', '', 'followups-empty');
        const badge = element('span', '', 'followups-empty-icon'); badge.append(icon(query ? 'search' : 'calendar'));
        empty.append(badge, element('strong', query ? '没有匹配的跟进' : projectRoutines.length ? '当前状态下没有跟进' : '还没有设置跟进'));
        empty.append(element('p', query ? '没有找到“' + byId('followups-search').value.trim() + '”相关的跟进。'
          : projectRoutines.length ? '切换到其他状态标签，或清除筛选条件。' : '先开始一个对话，再为它安排周期性定时跟进。'));
        if (query || routineFilter !== 'all') empty.append(button('清除筛选', () => {
          routineFilter = 'all'; byId('followups-search').value = ''; renderFollowups(); void loadRoutineInspector();
        }, 'subtle'));
        list.append(empty);
      }
      main.scrollTop = scrollTop;
      if (focusFilter) tabs.querySelector('[data-filter="' + CSS.escape(focusFilter) + '"]')?.focus({ preventScroll:true });
      else if (focusRoutine) (list.querySelector('[data-routine-id="' + CSS.escape(focusRoutine) + '"]') || list.querySelector('[data-routine-id="' + CSS.escape(selectedRoutine || '') + '"]') || list.querySelector('.followups-row'))?.focus({ preventScroll:true });
      const rule = projectRoutines.find(rule => rule.id === selectedRoutine);
      if (!rule) {
        delete byId('followups-view').dataset.detail;
        const emptyDetail = element('div', '', 'followups-empty');
        const badge = element('span', '', 'followups-empty-icon'); badge.append(icon('calendar'));
        emptyDetail.append(badge, element('strong', '选择一项跟进查看详情'), element('p', '点击左侧列表中的任意跟进，查看日程、预算与历史运行记录。'));
        byId('followups-inspector').replaceChildren(emptyDetail);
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
      const scrollTop = routinePaintedId === rule.id ? panel.scrollTop : 0;
      routinePaintedId = rule.id;
      const back = button('返回跟进列表', () => {
        delete byId('followups-view').dataset.detail;
        const main = byId('followups-view').querySelector('.followups-main'), target = byId('followups-list').querySelector('[data-routine-id="' + CSS.escape(routineListReturn?.id || selectedRoutine) + '"]') || byId('followups-list').querySelector('.followups-row');
        main.scrollTop = routineListReturn?.scrollTop || 0; target?.focus({ preventScroll:true });
      }, 'followups-mobile-back');
      back.dataset.followupFocus = 'back';
      const heading = element('div', '', 'followups-detail-heading'), state = element('span', routineGroupLabel(rule), 'followups-state');
      state.dataset.status = rule.status;
      const title = element('h2', rule.sourceTitle); title.tabIndex = -1; title.dataset.followupFocus = 'heading'; title.title = rule.sourceTitle; heading.append(title, state);
      const focus = panel.contains(document.activeElement) ? document.activeElement.dataset.followupFocus : undefined;
      panel.replaceChildren(back, heading, element('p', rule.objective));
      if (rule.status === 'scheduled' && rule.nextRunAt) {
        const next = element('div', '', 'followups-highlight followups-next-run'), text = element('span'), time = element('time', routineDate(rule.nextRunAt, rule.schedule.timeZone), 'followups-next-time');
        time.dateTime = new Date(rule.nextRunAt).toISOString(); text.append(element('small', '下次运行'), time); next.append(icon('calendar'), text); panel.append(next);
      } else if (rule.status === 'paused') {
        const paused = element('div', '', 'followups-paused'); paused.append(icon('clock'), element('span', '定时已暂停。恢复后按日程运行，已有报告和运行记录保留。')); panel.append(paused);
      }
      const actions = element('div', '', 'actions');
      if (rule.canEdit) { const edit = button('编辑日程', () => editFollowup(routineTask(rule), rule)); edit.dataset.followupFocus = 'edit'; edit.prepend(icon('queue-edit')); actions.append(edit); }
      if (['scheduled','paused'].includes(rule.status)) { const toggle = button(rule.status === 'paused' ? '恢复定时' : '暂停定时', async () => {
        await openFollowup(routineTask(rule), rule);
        if(followup.command)return;
        const action = rule.status === 'paused' ? 'resume' : 'pause';
        followup.command = { path: routinePath(rule.sourceId, rule.id) + '/' + action, body: { requestId: crypto.randomUUID(), expectedRevision: rule.revision }, action, rule, title: rule.sourceTitle };
        void submitFollowup();
      }); toggle.dataset.followupFocus = 'toggle'; toggle.prepend(icon('clock')); actions.append(toggle); } panel.append(actions);
      const facts = element('dl', '', 'followups-facts');
      const limits = [rule.budget.maxDurationMs / 60000 + ' 分钟'];
      if (rule.budget.maxEstimatedCostUsd !== null) limits.unshift('US$' + rule.budget.maxEstimatedCostUsd);
      if (rule.budget.maxTotalTokens) limits.push(rule.budget.maxTotalTokens + ' token');
      for (const [label, value] of [['频率',scheduleLabel(rule.schedule).split(' · ')[0]],['时区',rule.schedule.timeZone||'按触发条件'],['每次上限',limits.join(' · ')]]) { const row = element('div'); row.append(element('dt', label), element('dd', value)); facts.append(row); }
      const source = element('div'), destination = element('dd'), link = button(rule.sourceTitle, () => select(rule.sourceId), 'followups-thread-link'); link.dataset.followupFocus = 'source';
      link.prepend(icon('back')); destination.append(link); source.append(element('dt', '结果返回'), destination); facts.append(source); panel.append(facts);
      const recent = element('section', '', 'followups-recent'); recent.append(element('h3','最近运行'));
      if (!rule.history) recent.append(element('p','正在读取…','status-text'));
      else if (!rule.history.length) recent.append(element('p','尚无运行记录。','status-text'));
      else for (const run of rule.history) {
        const row = element('div','','followups-run'), copy = element('div','','followups-run-copy');
        row.dataset.status = run.taskStatus || run.status;
        copy.append(element('span',routineDate(run.scheduledAt, rule.schedule.timeZone)),element('small',routineHistoryStatus(run)));
        row.append(icon('calendar'),copy);
        if (run.taskStatus === 'completed') { const report = button('查看报告',()=>select(run.taskId),'followups-report-link'); report.dataset.followupFocus = 'report-' + run.taskId; row.append(report); }
        recent.append(row);
      }
      if (rule.history?.find(run=>run.taskSummary)) { const summary = rule.history.find(run=>run.taskSummary); recent.append(element('h3','最新简报'),element('p',summary.taskSummary)); } panel.append(recent);
      panel.scrollTop = scrollTop;
      if (focus) (panel.querySelector('[data-followup-focus="' + CSS.escape(focus) + '"]') || title).focus({preventScroll:true});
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
