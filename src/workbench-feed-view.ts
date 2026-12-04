// Structure references: Amuse Discover.tsx @ a71da98873f05928bed217be1a48f9e0109ad1c4 (Apache-2.0),
// nanoMuse FeedScreen.tsx @ 09850259cab00d27af83786f00faa09b5d8494bf (GPL-3.0, visual reference only).
// Vanilla implementation reuses Kada's overview file identity checks and follow-up navigation; no reference source copied.
export const feedViewStyle = String.raw`
  #notices.inbox { min-width: 0; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 0; background: var(--inspector-bg); scrollbar-gutter: stable; }
  #notices #inbox-content { box-sizing: border-box; width: min(100%, 760px); margin-inline: auto; padding: 28px 24px 48px; display: grid; gap: 22px; }
  #notices .feed-heading { display: flex; align-items: start; justify-content: space-between; gap: 16px; min-width: 0; }
  #notices .feed-heading-copy { min-width: 0; }
  #notices .feed-heading-title { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
  #notices .feed-heading h2 { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 650; letter-spacing: -.025em; }
  #notices .feed-unread-count { padding: 3px 8px; border-radius: 20px; color: var(--brand-ink); background: var(--brand-soft); font-size: 11px; font-weight: 550; font-variant-numeric: tabular-nums; white-space: nowrap; }
  #notices .feed-heading p { margin-top: 8px; color: var(--muted); font-size: 12px; line-height: 1.75; }
  #notices .feed-header-actions { display: flex; flex: none; flex-wrap: wrap; align-items: center; gap: 8px; }
  #notices :is(.feed-button, .feed-tab, .feed-file) { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 0; min-height: 34px; padding: 6px 11px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); color: var(--ink); font-size: 12px; font-weight: 500; line-height: 1.5; }
  #notices .feed-button { white-space: nowrap; }
  #notices .feed-button-primary { border-color: color-mix(in srgb, var(--brand) 24%, var(--line)); background: var(--brand-soft); color: var(--brand-ink); }
  #notices button:disabled { cursor: default; opacity: .6; }
  #notices button:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
  #notices .feed-tabs { display: flex; gap: 4px; width: fit-content; max-width: 100%; padding: 4px; border: 1px solid var(--line); border-radius: 11px; background: var(--panel); overflow-x: auto; box-sizing: border-box; }
  #notices .feed-tab { flex: none; border-color: transparent; background: transparent; color: var(--muted); white-space: nowrap; }
  #notices .feed-tab[aria-selected=true] { border-color: var(--line); background: var(--surface); color: var(--ink); box-shadow: var(--card-shadow); }
  #notices .feed-tab-count { min-width: 18px; padding: 1px 5px; border-radius: 5px; background: color-mix(in srgb, var(--muted) 10%, transparent); font-size: 11px; font-variant-numeric: tabular-nums; }
  #notices .feed-tab[aria-selected=true] .feed-tab-count { color: var(--brand-ink); background: var(--brand-soft); }
  #notices .feed-stream { min-width: 0; display: grid; gap: 14px; outline-offset: 4px; }
  #notices .feed-card { min-width: 0; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); box-shadow: var(--card-shadow); padding: 18px 20px; display: grid; gap: 12px; transition: border-color .16s ease, box-shadow .16s ease; }
  #notices .feed-card-top { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: start; gap: 12px; }
  #notices .feed-icon { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; }
  #notices .feed-icon svg { width: 18px; height: 18px; }
  #notices .feed-card-title { display: flex; flex-wrap: wrap; align-items: center; gap: 7px 8px; min-width: 0; }
  #notices .feed-card h3 { margin: 0; max-width: 100%; font-size: 14px; font-weight: 600; line-height: 1.6; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  #notices .feed-state { flex: none; padding: 2px 6px; border-radius: 5px; font-size: 10px; font-weight: 550; line-height: 1.6; white-space: nowrap; }
  #notices .feed-card[data-kind=pending] :is(.feed-icon, .feed-state) { background: var(--amber-bg); color: var(--amber-ink); }
  #notices .feed-card[data-kind=attention] :is(.feed-icon, .feed-state) { background: var(--error-bg); color: var(--error); }
  #notices .feed-card[data-kind=routine] :is(.feed-icon, .feed-state) { background: var(--brand-soft); color: var(--brand-ink); }
  #notices .feed-card[data-kind=delivered] :is(.feed-icon, .feed-state) { background: var(--mint-bg); color: var(--mint-ink); }
  #notices .feed-card-meta { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding-top: 3px; color: var(--muted); font-size: 11px; line-height: 1.6; }
  #notices .feed-card time { max-width: 155px; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  #notices .feed-unread-dot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--brand); }
  #notices .feed-assistant { margin-top: 4px; font-size: 11px; color: var(--muted); line-height: 1.6; }
  #notices .feed-detail { color: var(--muted); font-size: 13px; line-height: 1.8; white-space: pre-line; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  #notices .feed-routine-facts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 12px; }
  #notices .feed-schedule { padding: 4px 8px; border: 1px solid var(--line); border-radius: 6px; background: var(--panel); color: var(--muted); }
  #notices .feed-next { color: var(--ink); overflow-wrap: anywhere; line-height: 1.7; }
  #notices .feed-files { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; }
  #notices .feed-file { max-width: 100%; color: var(--mint-ink); background: var(--mint-bg); border-color: color-mix(in srgb, var(--mint-ink) 18%, var(--line)); }
  #notices .feed-file span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #notices .feed-file svg { width: 14px; height: 14px; }
  #notices .feed-card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 2px; }
  #notices .feed-notice { padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--amber-bg); color: var(--amber-ink); font-size: 12px; line-height: 1.75; }
  #notices .feed-empty { display: grid; justify-items: center; gap: 12px; padding: 42px 20px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); text-align: center; }
  #notices .feed-empty > svg { width: 25px; height: 25px; color: var(--muted); }
  #notices .feed-empty h3 { margin: 0; font-size: 15px; font-weight: 600; }
  #notices .feed-empty p { color: var(--muted); font-size: 12px; line-height: 1.8; }
  @media (hover: hover) {
    #notices .feed-card:hover { border-color: var(--control-line); box-shadow: var(--card-shadow), 0 5px 18px color-mix(in srgb, var(--ink) 6%, transparent); }
    #notices :is(.feed-button, .feed-file, .feed-tab):hover:not(:disabled) { border-color: var(--control-line); background: var(--hover); }
  }
  @media (max-width: 680px) {
    #notices #inbox-content { padding: 16px 14px 28px; gap: 18px; }
    #notices .feed-heading { display: grid; gap: 14px; }
    #notices .feed-heading p { font-size: 12px; }
    #notices :is(.feed-button, .feed-tab, .feed-file) { min-height: 44px; }
    #notices .feed-tabs { width: 100%; }
    #notices .feed-card { padding: 16px 14px; }
    #notices .feed-card-top { grid-template-columns: 36px minmax(0, 1fr); gap: 5px 10px; }
    #notices .feed-icon { grid-row: 1 / span 2; }
    #notices .feed-card-meta { grid-column: 2; justify-content: flex-start; padding-top: 0; }
    #notices .feed-card time { max-width: 100%; }
    #notices .feed-unread-dot { margin-inline-start: auto; }
  }
  @media (prefers-reduced-motion: reduce) { #notices .feed-card { transition: none; } }
`;

export const feedViewScript = String.raw`
    let feedOverview, feedRoutines = [], feedFilter = 'all', feedRequestVersion = 0, feedBusy = false, feedErrors = [];
    const feedFilters = [['all', '全部'], ['pending', '待处理'], ['routines', '定时产出'], ['delivered', '已交付']];
    const feedAttention = new Set(['failed', 'blocked', 'needs_attention', 'budget_limited', 'interrupted']);
    function formatFeedDetail(event, rawDetail) {
      const status = event.event || event.status;
      const delivered = '已完成并验收交付，可直接查看报告或原文件。';
      const fallback = status === 'completed' ? delivered
        : status === 'awaiting_confirmation' ? '执行方案已就绪，请确认工作范围与预算。'
        : status === 'waiting_user' ? '任务正在等待你的答复。'
        : status === 'clarifying' ? '请补充必要信息，以便继续推进。'
        : status === 'budget_limited' ? '任务已达到预算上限，请在原会话调整后继续。'
        : '请打开原会话查看进展并处理。';
      const text = (rawDetail || '').trim();
      if (/^Task checks passed[.!]?$/i.test(text)) return delivered;
      if (/ENOENT|file_exists:/i.test(text)) {
        const check = text.match(/file_exists:\s*(.+?)(?=:\s*(?:ENOENT|ENOTDIR|EACCES|Error)|[\r\n]|$)/i);
        const path = text.match(/['"]((?:[A-Za-z]:[\\/]|\/)[^'"\r\n]+)['"]/);
        const name = (check?.[1] || path?.[1] || '').split(/[\\/]/).pop().replace(/^["'「]+|["'」:;,，；]+$/g, '').trim();
        return name && !/[<>:\r\n]/.test(name)
          ? '缺少待核验文件「' + name.slice(0, 100) + '」，请打开原会话补充或重试。'
          : '缺少待核验文件，请打开原会话补充或重试。';
      }
      if (/[A-Za-z]:[\\/]|(?:^|[\s('"：:])\/(?!\/)[^\s/]+\//.test(text)) {
        return status === 'completed' ? delivered : '本地文件需要进一步核对，请打开原会话查看并处理。';
      }
      if (status === 'awaiting_confirmation' && /^\d+:\s*/.test(text)) {
        return '执行方案已就绪：' + text.replace(/^\d+:\s*/, '');
      }
      return !text || text === status || text === statuses[status] || text === '执行目标' ? fallback : text;
    }
    async function refreshFeed(reloadDirectory = false) {
      if (!token || !directory) return;
      const version = ++feedRequestVersion;
      feedBusy = true; feedErrors = [];
      renderInbox();
      const [overview, routines, threads] = await Promise.allSettled([
        api('/overview'), api('/routines'), ...(reloadDirectory ? [api('/threads')] : [])
      ]);
      if (version !== feedRequestVersion) return;
      feedBusy = false;
      if (!token) { if (view === 'inbox') renderInbox(); return; }
      if (overview.status === 'fulfilled') feedOverview = overview.value;
      else feedErrors.push('任务进展与交付');
      if (routines.status === 'fulfilled') feedRoutines = routines.value.routines;
      else feedErrors.push('定时跟进');
      if (threads?.status === 'fulfilled') {
        directory = threads.value; renderSidebar(); renderAssistantChoice();
        if (searchDialog.open) renderSearch();
      } else if (threads) feedErrors.push('会话动态');
      if (view === 'inbox') renderInbox();
    }
    function feedEntries() {
      const threads = new Map(directory.threads.map(thread => [thread.id, thread]));
      const pending = new Map((feedOverview?.pending || []).map(task => [task.id, task]));
      const delivered = new Map((feedOverview?.delivered || []).map(task => [task.id, task]));
      const rules = new Map(feedRoutines.map(rule => [rule.id, rule]));
      const pendingSeen = new Set(), deliveredSeen = new Map(), entries = [];
      const unreadPending = new Set(directory.inbox.filter(event => !event.readAt && event.event !== 'completed').map(event => event.taskId));
      for (const event of directory.inbox) {
        const complete = event.event === 'completed';
        const threadStatus = event.taskId ? threads.get(event.taskId)?.status : undefined;
        if (!complete && event.taskId && threadStatus === 'completed' && !feedAttention.has(event.event)) continue;
        if (!complete && event.taskId && event.readAt && (unreadPending.has(event.taskId) || pendingSeen.has(event.taskId))) continue;
        const previous = complete && event.taskId ? deliveredSeen.get(event.taskId) : undefined;
        if (previous) {
          if (!event.readAt) { previous.unread = true; previous.notificationId = event.id; }
          continue;
        }
        const task = (complete ? delivered : pending).get(event.taskId);
        const rule = rules.get(event.routineId);
        const entry = {
          key: event.id, notificationId: event.id, taskId: event.taskId, rule,
          kind: complete ? 'delivered' : feedAttention.has(event.event) ? 'attention' : 'pending',
          category: complete ? 'delivered' : 'pending', status: event.event,
          title: task?.title || threads.get(event.taskId)?.title || rule?.sourceTitle || (event.event === 'brief' ? '今日简报' : '工作台通知'),
          detail: event.detail, at: complete ? task?.completedAt || event.at : event.at,
          unread: !event.readAt, assistant: task?.assistant, files: task?.files || []
        };
        entries.push(entry);
        if (complete && event.taskId) deliveredSeen.set(event.taskId, entry);
        else if (event.taskId) pendingSeen.add(event.taskId);
      }
      for (const task of pending.values()) if (!pendingSeen.has(task.id)) entries.push({
        key: 'pending:' + task.id, taskId: task.id, kind: feedAttention.has(task.status) ? 'attention' : 'pending',
        category: 'pending', status: task.status, title: task.title, detail: task.summary, assistant: task.assistant, at: task.createdAt
      });
      for (const task of delivered.values()) if (!deliveredSeen.has(task.id)) entries.push({
        key: 'delivered:' + task.id, taskId: task.id, kind: 'delivered', category: 'delivered', status: 'completed',
        title: task.title, assistant: task.assistant, files: task.files, at: task.completedAt
      });
      for (const rule of feedRoutines) entries.push({
        key: 'routine:' + rule.id, rule, kind: 'routine', category: 'routines', title: rule.sourceTitle,
        detail: rule.objective, at: rule.lastOccurrence?.scheduledAt || 0
      });
      return entries.sort((a, b) => new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime());
    }
    async function markFeedRead(taskId) {
      try { await api(taskPath(taskId) + '/read', {}); await refreshDirectory(); }
      catch { /* Read receipts must not interrupt opening a conversation or file. */ }
    }
    async function openFeedThread(taskId) {
      await select(taskId);
      if (current?.id === taskId && view === 'chat') void markFeedRead(taskId);
    }
    async function openFeedFile(taskId, file) {
      await openFeedThread(taskId);
      if (current?.id !== taskId || view !== 'chat') return;
      const original = current.files.find(item => !item.deliveryId && item.index === file.index && item.sha256 === file.sha256 && item.state === 'verified');
      if (original) await showPreview(taskId, original);
      else error('交付文件已变化，请在原会话重新查看。');
    }
    function openFeedRoutine(rule) {
      selectedRoutine = rule.id; routineFilter = 'all';
      byId('followups-search').value = '';
      if (narrow.matches) byId('followups-view').dataset.detail = 'true';
      void openFollowups();
    }
    function feedAction(entry, label, action, key, className = 'feed-button') {
      const control = button(label, action, className);
      control.dataset.feedKey = entry.key + ':' + key;
      if (entry.notificationId) control.dataset.notificationId = entry.notificationId;
      return control;
    }
    function renderFeedCard(entry) {
      const card = element('article', '', 'feed-card'), top = element('div', '', 'feed-card-top');
      card.dataset.kind = entry.kind; card.dataset.feedId = entry.key;
      card.toggleAttribute('data-unread', Boolean(entry.unread));
      if (entry.unread) card.setAttribute('aria-label', '未读 · ' + entry.title);
      const badge = element('span', '', 'feed-icon'); badge.setAttribute('aria-hidden', 'true');
      badge.append(icon(entry.kind === 'delivered' ? 'verified' : entry.kind === 'routine' ? 'calendar' : entry.kind === 'attention' ? 'feed-attention' : 'chat'));
      const copy = element('div'), title = element('div', '', 'feed-card-title');
      const label = entry.kind === 'delivered' ? '已验收交付' : entry.kind === 'routine' ? '定时跟进'
        : ['awaiting_confirmation', 'waiting_user', 'clarifying'].includes(entry.status) ? '待确认' : '需要处理';
      title.append(element('h3', entry.title), element('span', label, 'feed-state')); copy.append(title);
      if (entry.assistant) copy.append(element('p', (entry.kind === 'delivered' ? '交付助手' : '执行助手') + ' · ' + entry.assistant, 'feed-assistant'));
      const meta = element('div', '', 'feed-card-meta'), time = element('time');
      const rule = entry.rule;
      if (entry.kind === 'routine') {
        time.textContent = rule.status === 'scheduled' && rule.nextRunAt ? '下次运行 ' + routineDate(rule.nextRunAt, rule.schedule.timeZone)
          : rule.status === 'paused' ? '已暂停' : routineGroupLabel(rule);
        if (rule.status === 'scheduled' && rule.nextRunAt) time.dateTime = new Date(rule.nextRunAt).toISOString();
      } else {
        const at = new Date(entry.at), today = new Date(), yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
        const day = at.toDateString() === today.toDateString() ? '今天' : at.toDateString() === yesterday.toDateString() ? '昨天'
          : new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(at);
        time.textContent = day + ' ' + new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);
        time.dateTime = at.toISOString();
      }
      meta.append(time);
      if (entry.unread) { const dot = element('span', '', 'feed-unread-dot'); dot.setAttribute('aria-hidden', 'true'); meta.append(dot); }
      top.append(badge, copy, meta); card.append(top, element('p', formatFeedDetail(entry, entry.detail), 'feed-detail'));
      const actions = element('footer', '', 'feed-card-actions');
      if (entry.kind === 'routine') {
        const facts = element('div', '', 'feed-routine-facts');
        facts.append(element('span', scheduleLabel(rule.schedule).split(' · ')[0], 'feed-schedule'));
        facts.append(element('span', rule.status === 'paused' ? '已暂停 · 已有报告保留'
          : rule.status === 'scheduled' && rule.nextRunAt ? '下次运行：' + routineDate(rule.nextRunAt, rule.schedule.timeZone)
          : rule.status === 'scheduled' ? '等待下次触发' : '已结束 · 已有报告保留', 'feed-next'));
        card.append(facts);
        actions.append(feedAction(entry, '管理日程', () => openFeedRoutine(rule), 'manage', 'feed-button feed-button-primary'),
          feedAction(entry, '打开原会话', () => void select(rule.sourceId), 'source'));
      } else if (entry.kind === 'delivered') {
        const verified = (entry.files || []).filter(file => file.state === 'verified');
        if (verified.length) {
          const files = element('div', '', 'feed-files'); files.setAttribute('aria-label', '已验收文件');
          for (const file of verified) {
            const name = file.name.split(/[\\/]/).pop();
            const chip = feedAction(entry, '', () => void openFeedFile(entry.taskId, file), 'file:' + file.index, 'feed-file');
            chip.setAttribute('aria-label', '查看已验收文件：' + name); chip.title = name;
            chip.append(icon('file'), element('span', name), icon('verified')); files.append(chip);
          }
          card.append(files);
          const report = verified.find(file => /\.report\.json$|\.html?$/i.test(file.name));
          actions.append(feedAction(entry, report ? '查看报告' : '查看文件', () => void openFeedFile(entry.taskId, report || verified[0]), 'preview', 'feed-button feed-button-primary'));
        }
        if (entry.taskId) actions.append(feedAction(entry, '继续讨论', () => void openFeedThread(entry.taskId), 'open'));
      } else if (entry.taskId) {
        actions.append(feedAction(entry, entry.status === 'awaiting_confirmation' ? '查看方案' : '前往处理', () => void openFeedThread(entry.taskId), 'open', 'feed-button feed-button-primary'));
      } else if (rule) actions.append(feedAction(entry, '管理日程', () => openFeedRoutine(rule), 'manage', 'feed-button feed-button-primary'));
      if (actions.childElementCount) card.append(actions);
      return card;
    }
    function renderInbox() {
      if (!directory) return;
      const content = byId('inbox-content');
      const focused = content.contains(document.activeElement) ? document.activeElement.dataset.notificationId : undefined;
      const focusedKey = content.contains(document.activeElement) ? document.activeElement.dataset.feedKey : undefined;
      const entries = feedEntries(), unread = directory.inbox.filter(event => !event.readAt).length;
      const heading = element('header', '', 'feed-heading'), copy = element('div', '', 'feed-heading-copy'), title = element('div', '', 'feed-heading-title');
      title.append(element('h2', '动态'));
      if (unread) title.append(element('span', unread + ' 条未读', 'feed-unread-count'));
      copy.append(title, element('p', '汇总待处理事项、定时跟进产出与已验收交付。'));
      const actions = element('div', '', 'feed-header-actions');
      const manage = button('管理定时跟进', () => void openFollowups(), 'feed-button'); manage.dataset.feedKey = 'manage';
      const refreshButton = button(feedBusy ? '刷新中…' : '刷新', () => void refreshFeed(true), 'feed-button');
      refreshButton.dataset.feedKey = 'refresh'; refreshButton.setAttribute('aria-busy', String(feedBusy));
      actions.append(manage, refreshButton); heading.append(copy, actions);
      const tabs = element('div', '', 'feed-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', '动态筛选');
      for (const [value, label] of feedFilters) {
        const count = entries.filter(entry => value === 'all' || entry.category === value).length;
        const tab = button(label, () => { feedFilter = value; renderInbox(); }, 'feed-tab');
        tab.id = 'feed-tab-' + value; tab.dataset.feedKey = 'filter:' + value; tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(feedFilter === value)); tab.setAttribute('aria-controls', 'feed-stream');
        tab.tabIndex = feedFilter === value ? 0 : -1;
        tab.append(element('span', String(count), 'feed-tab-count')); tabs.append(tab);
      }
      tabs.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const index = feedFilters.findIndex(([value]) => value === feedFilter);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? feedFilters.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + feedFilters.length) % feedFilters.length;
        feedFilter = feedFilters[next][0]; renderInbox(); byId('feed-tab-' + feedFilter).focus();
      });
      const list = element('section', '', 'feed-stream'); list.id = 'feed-stream'; list.setAttribute('role', 'tabpanel');
      list.setAttribute('aria-labelledby', 'feed-tab-' + feedFilter); list.tabIndex = 0;
      list.dataset.feedKey = 'stream';
      const visible = entries.filter(entry => feedFilter === 'all' || entry.category === feedFilter);
      for (const entry of visible) list.append(renderFeedCard(entry));
      if (!visible.length) {
        const empty = element('div', '', 'feed-empty');
        empty.append(icon('chat'), element('h3', feedBusy ? '正在汇总动态…' : entries.length ? '当前筛选下暂无动态'
          : feedErrors.length ? '部分动态暂时无法读取' : '动态暂时很安静'));
        if (!feedBusy) {
          const controls = element('div', '', 'feed-card-actions');
          if (entries.length || feedFilter !== 'all') {
            const all = button('查看全部', () => { feedFilter = 'all'; renderInbox(); byId('feed-tab-all').focus(); }, 'feed-button');
            all.dataset.feedKey = 'empty:all'; controls.append(all);
          } else {
            empty.append(element('p', '新的待办、定时跟进和验收交付会汇总在这里。'));
            const create = button('去新建对话', () => void select(null), 'feed-button feed-button-primary'); create.dataset.feedKey = 'empty:new';
            const setup = button('设置定时跟进', () => void openFollowups(), 'feed-button'); setup.dataset.feedKey = 'empty:routines';
            controls.append(create, setup);
          }
          empty.append(controls);
        }
        list.append(empty);
      }
      const nodes = [heading, tabs];
      if (feedErrors.length) {
        const notice = element('p', feedErrors.join('、') + '暂时无法更新，已保留现有动态。请点击刷新重试。', 'feed-notice');
        notice.setAttribute('role', 'status'); nodes.push(notice);
      }
      nodes.push(list); content.replaceChildren(...nodes);
      byId('notices').setAttribute('aria-busy', String(feedBusy));
      if (focusedKey) content.querySelector('[data-feed-key="' + CSS.escape(focusedKey) + '"]')?.focus({ preventScroll: true });
      else if (focused) content.querySelector('[data-notification-id="' + CSS.escape(focused) + '"]')?.focus({ preventScroll: true });
    }
`;
