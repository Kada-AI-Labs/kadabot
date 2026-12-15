export const overviewStyle = String.raw`
  .overview-view { min-width:0; min-height:0; overflow:auto; padding:var(--settings-content-top) var(--settings-content-inline) var(--settings-content-bottom); background:var(--surface); font-size:var(--font-body);line-height:var(--line-body); font-variant-numeric:tabular-nums; scrollbar-gutter:stable; }
  .overview-shell { width:min(100%,calc(var(--settings-content-width) - 2 * var(--settings-content-inline))); min-height:100%; margin-inline:auto; display:flex; flex-direction:column; }
  .overview-heading { display:flex; align-items:baseline; justify-content:space-between; gap:16px; margin-bottom:var(--space-group); }
  .overview-heading p { margin-top: 7px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
  .overview-view button { font-size:var(--font-control);line-height:var(--line-control); min-height:var(--settings-control-height); }
  .overview-layout { display: grid; grid-template-columns: minmax(0,1fr) 292px; gap: 28px; }
  .overview-main, .overview-aside { min-width:0; }
  .overview-main { display:flex; flex-direction:column; }
  .overview-main > .product-page-empty { flex:1; min-height:var(--settings-empty-height); box-shadow:none; border-radius:var(--panel-radius); }
  .overview-layout { flex:1; }
  .overview-section + .overview-section { margin-top:var(--space-group); }
  .overview-section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
  .overview-section h3 { margin: 0; font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  .overview-section h3 span { margin-left: 10px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 400; }
  .overview-row { display: flex; align-items: center; gap: 14px; padding: 16px 0; border-bottom: 1px solid var(--line); }
  .overview-view .overview-row > svg { flex: none; width: 32px; height: 32px; padding: 7px; border-radius: 9px; background: var(--panel); color: var(--muted); }
  .overview-view .overview-row[data-kind=pending] > svg { background: var(--amber-bg, var(--panel)); color: var(--amber-ink, var(--warning)); }
  .overview-view .overview-row[data-kind=running] > svg { background: var(--brand-soft, var(--selected)); color: var(--brand-ink, var(--link)); }
  .overview-view .overview-row[data-kind=delivered] > svg { background: var(--mint-bg, var(--panel)); color: var(--mint-ink, var(--ink)); }
  .overview-row-copy { min-width: 0; flex: 1; }
  .overview-row strong { display: block; font-size:var(--font-body);line-height:var(--line-body); font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .overview-row p { margin-top: 5px; font-size:var(--font-caption); line-height:var(--line-caption); color: var(--muted); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .overview-row small { display: block; font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted); margin-top: 6px; }
  .overview-row button { flex: none; border: 1px solid var(--line); border-radius: var(--control-radius); padding: 6px 11px; background: var(--surface); }
  .overview-empty { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted); padding: 18px 0 12px; }
  .overview-file-list { margin-left: 36px; padding-top: 4px; }
  .overview-file-list button { display: flex; align-items: center; width: 100%; padding: 9px 10px; gap: 9px; border-radius: 8px; text-align: start; color: var(--ink); }
  .overview-file-list button span { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
  .overview-file-list .workspace-icon { width: 16px; height: 16px; flex: none; color: var(--muted); }
  .overview-file-list .workspace-icon:first-child { color: var(--brand-ink, var(--muted)); }
  @media (hover: hover) { .overview-file-list button:hover:not(:disabled) { background: var(--hover); } }
  .overview-aside { background:var(--inspector-bg,var(--panel)); border:0; border-inline-start:1px solid var(--line); border-radius:0; padding:0 0 0 var(--space-group); align-self:stretch; box-shadow:none; }
  .overview-aside h3 { font-size:var(--font-section);line-height:var(--line-section);margin:0 0 var(--space-heading); }
  .overview-upcoming { display: flex; width: 100%; align-items: start; gap: 9px; text-align: start; padding: 10px 0; }
  .overview-upcoming > .workspace-icon { margin-top: 2px; width: 15px; height: 15px; color: var(--muted); }
  .overview-upcoming span { min-width: 0; }
  .overview-upcoming b { font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; }
  .overview-upcoming small { display: block; font-size:var(--font-caption); color: var(--muted); line-height:var(--line-caption); margin-top: 5px; overflow-wrap: anywhere; }
  .overview-counts { margin: 22px 0 0; padding-top: 18px; border-top: 1px solid var(--line); display: grid; gap: 12px; font-size:var(--font-caption);line-height:var(--line-caption); }
  .overview-counts > div { display: flex; justify-content: space-between; }
  .overview-counts dt { color: var(--muted); }
  .overview-counts dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
  .overview-error { color:var(--error); font-size:var(--font-control);line-height:var(--line-control); padding:12px 14px; margin:0 0 var(--space-section); border:1px solid var(--line); border-radius:var(--control-radius); background:var(--error-bg); }
  #app[data-view=dashboard] .toolbar h1 { text-align: start; }
  @media (max-width:1000px) { .overview-layout { grid-template-columns:minmax(0,1fr); gap:var(--space-group); } .overview-aside { border-inline-start:0; border-top:1px solid var(--line); padding:var(--space-section) 0 0; } }
  @media (max-width: 680px) {
    .overview-view { padding: 16px 16px 24px; }
    .overview-heading { align-items:baseline; gap:12px; margin-bottom:22px; }
    .overview-heading h2 { display: none; }
    .overview-heading p { margin: 0; font-size:var(--font-control); line-height:var(--line-control); }
    .overview-heading > div { min-width: 0; }
    .overview-heading > button { flex: none; min-height: 44px; padding-inline: 12px; font-size:var(--font-control);line-height:var(--line-control); }
    .overview-section + .overview-section { margin-top: 23px; }
    .overview-section h3 { font-size:var(--font-body);line-height:var(--line-body); }
    .overview-row { display: grid; grid-template-columns: 30px minmax(0,1fr) auto; gap: 10px; padding: 15px 0; align-items: center; }
    .overview-view .overview-row > svg { width: 30px; height: 30px; padding: 6px; }
    .overview-row strong { font-size:var(--font-body); line-height:var(--line-body); white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .overview-row p { font-size:var(--font-caption); -webkit-line-clamp: 2; line-height:var(--line-caption); }
    .overview-row > button { min-height: 44px; margin: 0; font-size:var(--font-caption);line-height:var(--line-caption); padding-inline: 9px; }
    .overview-empty { padding: 10px 0 14px; line-height:var(--line-body); }
    .overview-file-list { margin-left: 32px; }
    .overview-file-list button { min-height: 48px; font-size:var(--font-control);line-height:var(--line-control); padding: 10px 8px; }
    .overview-layout { gap: 22px; }
    .overview-aside { padding: 18px; }
    .overview-upcoming { min-height: 58px; }
    .overview-upcoming b { font-size:var(--font-control);line-height:var(--line-control); }
    .overview-counts { grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px; }
    .overview-counts > div { display: grid; gap: 6px; }
    .overview-counts dd { font-size:var(--font-section);line-height:var(--line-section); font-weight: 550; }
  }
`;

export const overviewMarkup = String.raw`
  <section id="overview-view" class="overview-view" aria-label="工作面板" hidden>
    <div class="overview-shell">
      <div class="overview-heading"><div><h2>工作面板</h2><p id="overview-summary">正在读取任务进展…</p></div><button type="button" class="primary" id="overview-new">交代一件事</button></div>
      <p class="overview-error" id="overview-error" role="alert" hidden></p>
      <div class="overview-layout"><div class="overview-main" id="overview-main"></div><aside class="overview-aside" id="overview-aside" aria-label="近期任务安排"></aside></div>
    </div>
  </section>
`;

export const overviewScript = String.raw`
    let overviewData, overviewRead = 0, overviewUpdatedAt = 0, overviewBusy = false;
    async function openOverview(remember = true) {
      closePreview(); closeReport();
      if (followupDialog.open) followupDialog.close();
      if (remember) rememberView('dashboard', null);
      changeView('dashboard'); updateAddress({ view: 'dashboard' });
      await refreshOverview();
    }
    async function refreshOverview() {
      const read = ++overviewRead;
      overviewBusy = true;
      byId('overview-view').setAttribute('aria-busy', 'true');
      const finishLoading = !overviewData ? workspaceLoading(byId('overview-main')) : () => {};
      byId('overview-error').hidden = true;
      try {
        const data = await api('/overview');
        if (view !== 'dashboard' || read !== overviewRead) return;
        overviewData = data; overviewUpdatedAt = Date.now();
        renderOverview();
      } catch (failure) {
        if (view !== 'dashboard' || read !== overviewRead) return;
        byId('overview-error').textContent = failure.message;
        byId('overview-error').hidden = false;
        if (!overviewData) byId('overview-summary').textContent = '暂时无法读取任务进展。';
      } finally {
        finishLoading();
        if (read === overviewRead) {
          overviewUpdatedAt = Date.now();
          overviewBusy = false;
          byId('overview-view').removeAttribute('aria-busy');
        }
      }
    }
    function renderOverview() {
      if (!overviewData) return;
      const data = overviewData;
      byId('overview-summary').textContent = data.pending.length || data.running.length
        ? '有 ' + data.pending.length + ' 件事需要你处理，' + data.running.length + ' 件事正在进行。'
        : '没有等待你处理的任务。可以交代一件新工作，或查看最近的交付。';
      const main = byId('overview-main');
      const focused = main.contains(document.activeElement) ? document.activeElement.dataset.overviewKey : undefined;
      const section = (title, count, empty) => {
        const node = element('section', '', 'overview-section'), head = element('div', '', 'overview-section-head');
        const heading = element('h3', title); heading.append(element('span', String(count))); head.append(heading); node.append(head);
        if (!count) node.append(element('p', empty, 'overview-empty'));
        return node;
      };
      const row = (task, kind) => {
        const node = element('div', '', 'overview-row'), copy = element('div', '', 'overview-row-copy');
        node.dataset.kind = kind;
        const title = element('strong', task.title); title.title = task.title;
        copy.append(title);
        if (kind === 'delivered') copy.append(element('small', deliveryDate.format(new Date(task.completedAt)) + ' · ' + task.assistant));
        else {
          const summary = task.status === 'awaiting_confirmation' ? '执行方案已就绪，等待你确认范围和预算。'
            : task.status === 'clarifying' ? '方案还需要你补充信息。'
            : task.summary === task.status || task.summary === '执行目标' ? statuses[task.status] || '正在处理' : task.summary;
          if (summary !== statuses[task.status]) copy.append(element('p', summary));
          copy.append(element('small', (statuses[task.status] || task.status) + ' · ' + task.assistant));
        }
        node.append(icon(kind === 'delivered' ? 'file' : kind === 'pending' ? 'chat' : 'clock'), copy);
        const label = task.status === 'awaiting_confirmation' ? '查看方案' : ['waiting_user','clarifying'].includes(task.status) ? '去回答' : kind === 'delivered' ? '打开会话' : '查看进展';
        const action = button(label, () => select(task.id)); action.dataset.overviewKey = task.id;
        node.append(action);
        return node;
      };
      const pending = section('待我处理', data.pending.length, '暂时没有需要你确认或补充的事项。');
      for (const task of data.pending) pending.append(row(task, 'pending'));
      const running = section('正在进行', data.running.length, '当前没有正在执行的任务。');
      for (const task of data.running) running.append(row(task, 'running'));
      const delivered = section('最近交付', data.delivered.length, '完成任务后，交付文件会出现在这里。');
      for (const task of data.delivered) {
        delivered.append(row(task, 'delivered'));
        const files = element('div', '', 'overview-file-list');
        for (const file of task.files) {
          const action = button('', async () => {
            await select(task.id);
            const original = current?.id === task.id ? current.files.find(item => !item.deliveryId && item.index === file.index && item.sha256 === file.sha256 && item.state === 'verified') : undefined;
            if (original) await showPreview(task.id, original);
            else error('交付文件已变化，请在原会话重新查看。');
          });
          action.dataset.overviewKey = task.id + ':' + file.index;
          action.disabled = file.state !== 'verified';
          action.title = file.name;
          action.append(icon('file'), element('span', file.name.replace(/\.report\.json$/i, '') + (file.state === 'verified' ? '' : ' · 已变化')), icon('forward'));
          files.append(action);
        }
        delivered.append(files);
      }
      const sections = [];
      if (data.pending.length) sections.push(pending);
      if (data.running.length) sections.push(running);
      if (data.delivered.length) sections.push(delivered);
      if (!sections.length) {
        const empty = element('div', '', 'product-page-empty'), badge = element('span', '', 'product-empty-icon');
        badge.append(icon('verified'));
        empty.append(badge, element('h3', '当前没有待处理的工作'), element('p', '新的确认、执行进展与交付会显示在这里。'));
        sections.push(empty);
      }
      main.replaceChildren(...sections);
      if (focused) for (const control of main.querySelectorAll('[data-overview-key]')) if (control.dataset.overviewKey === focused) control.focus({ preventScroll: true });
      const aside = byId('overview-aside'); aside.replaceChildren(element('h3', '接下来'));
      if (!data.upcoming.length) {
        aside.append(element('p', '给任务设置截止日期后，会在这里显示安排。', 'overview-empty'));
        aside.append(button('安排任务', () => openLink('workboard'), 'subtle'));
      }
      for (const task of data.upcoming) {
        const action = button('', async () => {
          try {
            const result = await api('/links/workboard', {}), url = new URL(result.url);
            url.searchParams.set('item', task.id); location.assign(url.href);
          } catch (failure) { byId('overview-error').textContent = failure.message; byId('overview-error').hidden = false; }
        }, 'overview-upcoming');
        const due = new Date(task.dueAt || task.dueDate + 'T00:00:00Z'), timeZone = task.dueAt ? task.timeZone : 'UTC';
        const year = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', timeZone });
        const date = new Intl.DateTimeFormat('zh-CN', {
          year: year.format(due) === year.format(new Date()) ? undefined : 'numeric', month: 'numeric', day: 'numeric', timeZone,
        }).format(due) + (task.dueAt ? ' ' + new Intl.DateTimeFormat('zh-CN', {
          hour: '2-digit', minute: '2-digit', timeZone, hourCycle: 'h23',
        }).format(due) : '');
        const copy = element('span'); copy.append(element('b', date), element('small', task.title + (task.dueAt ? ' · ' + task.timeZone : '')));
        action.append(icon('calendar'), copy); aside.append(action);
      }
      const counts = element('dl', '', 'overview-counts');
      for (const [key, label] of [['open','待办任务'],['parked','暂时搁置'],['done','已经完成']]) {
        const fact = element('div'); fact.append(element('dt', label), element('dd', String(data.counts[key]))); counts.append(fact);
      }
      aside.append(counts);
    }
    byId('dashboard').addEventListener('click', () => void openOverview());
    byId('overview-new').addEventListener('click', () => select(null));
`;
