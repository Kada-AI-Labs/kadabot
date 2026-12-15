// Clean-room editorial UI; nanoMuse @ 09850259cab00d27af83786f00faa09b5d8494bf
// (GPL-3.0) is a visual/UX reference only. No reference source copied.
// File previews reuse Kada's verified artifact identity and existing quicklook.
export const feedViewStyle = String.raw`
  #notices.inbox { min-width:0; min-height:0; overflow-y:auto; overflow-x:hidden; padding:0; background:var(--surface); scrollbar-gutter:stable; }
  #notices #inbox-content { box-sizing:border-box; width:100%; min-height:100%; max-width:var(--settings-content-width); margin-inline:auto; padding:var(--settings-content-top) var(--settings-content-inline) var(--settings-content-bottom); display:flex; flex-direction:column; gap:0; }
  #notices .feed-heading { display:flex; flex:none; align-items:baseline; justify-content:space-between; gap:16px; margin-bottom:var(--space-group); }
  #notices .feed-subtitle { flex:1; min-width:0; }
  #notices .feed-stream { display:flex; flex:1; flex-direction:column; min-width:0; }
  #notices .feed-stream > .feed-empty { flex:1; box-shadow:none; border-radius:var(--panel-radius); }
  #notices .feed-heading h2 { margin: 0; font-size:var(--font-title); line-height:var(--line-title); font-weight: 650; letter-spacing: -.02em; }
  #notices .feed-subtitle { margin: 0; color: var(--muted); font-size:var(--font-control); line-height:var(--line-control); }
  #notices .feed-settings-button { display:inline-block; flex:none; min-height:var(--settings-control-height); padding:7px 12px; border:1px solid var(--control-line); border-radius:var(--control-radius); background:var(--surface); color:var(--ink); font-size:var(--font-control);line-height:var(--line-control); font-weight:500; box-shadow:none; }
  #notices .feed-settings-button svg { display:inline-block; width:15px; height:15px; margin-inline-end:6px; vertical-align:-3px; color:var(--muted); }
  #notices .feed-discuss svg { width: 15px; height: 15px; }
  #notices .feed-day + .feed-day { margin-top: 24px; }
  #notices .feed-day-title { margin: 0 0 10px 4px; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); font-weight: 600; letter-spacing: .02em; }
  #notices .feed-post { display:grid; grid-template-columns:36px minmax(0,1fr); gap:14px; padding:18px 0; min-width:0; border:0; border-bottom:1px solid var(--line); border-radius:0; background:var(--surface); box-shadow:none; }
  #notices .feed-post + .feed-post { margin-top:0; }
  #notices .feed-post-emoji { display: grid; place-items: center; width: 36px; height: 36px; margin-top: 1px; border-radius: 10px; background: var(--panel); color: var(--muted); }
  #notices .feed-post-emoji svg { width:19px; height:19px; }
  #notices .feed-post-content { min-width: 0; }
  #notices .feed-post-head { display: grid; grid-template-columns: minmax(0, 1fr) auto 32px; align-items: center; gap: 8px; min-width: 0; }
  #notices .feed-post-head h4 { margin: 0; color: var(--ink); font-size:var(--font-body); font-weight: 600; line-height:var(--line-body); overflow-wrap: anywhere; }
  #notices .feed-post-time { color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); white-space: nowrap; font-variant-numeric: tabular-nums; }
  #notices .feed-post-summary { margin-top: 5px; color: var(--ink); font-size:var(--font-body); line-height:var(--line-body); white-space: pre-line; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
  #notices .feed-source { display: inline-block; box-sizing: border-box; max-width: 100%; min-height: 40px; margin-top: 5px; padding-block: 8px; color: var(--brand-ink); font-size:var(--font-control); line-height:var(--line-control); text-decoration: none; text-underline-offset: 3px; overflow-wrap: anywhere; }
  #notices .feed-artifact { display: flex; align-items: center; gap: 12px; box-sizing: border-box; width: 100%; min-height: 76px; margin-top: 14px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 12px; background: color-mix(in srgb, var(--surface) 80%, var(--panel)); color: var(--ink); text-align: start; }
  #notices .feed-artifact > svg { width: 25px; height: 25px; color: var(--brand-ink); }
  #notices .feed-artifact-copy { display: grid; gap: 4px; min-width: 0; }
  #notices .feed-artifact-name { font-size:var(--font-control);line-height:var(--line-control); font-weight: 550; overflow-wrap: anywhere; }
  #notices .feed-artifact small { color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); }
  #notices .feed-post-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  #notices :is(.feed-like, .feed-discuss, .feed-more) { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 40px; padding: 6px 10px; border-radius: 9px; background: transparent; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); }
  #notices .feed-like { min-width:40px; font-size:var(--font-control);line-height:var(--line-control); padding:7px 10px; }
  #notices .feed-like[aria-pressed=true] { color: var(--brand-ink); background: var(--brand-soft); }
  #notices .feed-discuss { color: var(--brand-ink); }
  #notices .feed-menu { position: relative; }
  #notices .feed-more { width:36px; min-height:36px; padding:0; }
  #notices .feed-menu-options { position: absolute; inset: 40px 0 auto auto; z-index: 8; box-sizing: border-box; width: min(184px, calc(100vw - 86px)); padding: 5px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: var(--dialog-shadow); }
  #notices .feed-menu-options button { display: block; width: 100%; min-height: 40px; padding: 8px 10px; border-radius: 7px; color: var(--ink); font-size:var(--font-caption);line-height:var(--line-caption); text-align: start; }
  #notices .feed-notice { display:flex; align-items:center; flex-wrap:wrap; gap:8px; padding:12px 14px; margin-bottom:var(--space-section); border:1px solid var(--line); border-radius:var(--control-radius); background:var(--error-bg); color:var(--error); font-size:var(--font-control);line-height:var(--line-control); overflow-wrap:anywhere; }
  #notices .feed-empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 8px; }
  :is(#notices, .feed-settings-modal) .feed-button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; box-sizing: border-box; min-height: 42px; padding: 9px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink); font-size:var(--font-control); font-weight: 500; line-height:var(--line-control); }
  :is(#notices, .feed-settings-modal) .feed-button-primary { border-color:var(--primary); background:var(--primary); color:var(--primary-fg,white); }
  :is(#notices, .feed-settings-modal) button:disabled { cursor:default; opacity:1; }
  :is(#notices, .feed-settings-modal) :is(button, a, input, textarea):focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
  .feed-loading { display: flex; align-items: center; gap: 10px; padding-block: 24px; color: var(--muted); font-size:var(--font-body);line-height:var(--line-body); }
  .feed-loading::before, .feed-button[aria-busy=true]::before { content: ''; flex: none; width: 13px; height: 13px; border: 1.5px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: feed-spin .8s linear infinite; }
  @keyframes feed-spin { to { transform: rotate(360deg); } }
  dialog.feed-settings-modal { box-sizing: border-box; width: min(460px, calc(100vw - 28px)); padding: 26px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); background: color-mix(in srgb, var(--surface) 94%, transparent); color: var(--ink); box-shadow: var(--dialog-shadow); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); overflow-y: auto; }
  .feed-settings-modal::backdrop { background: color-mix(in srgb, var(--ink) 18%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
  .feed-settings-modal .dialog-bar { margin-bottom: 16px; }
  .feed-settings-modal .dialog-bar h2 { font-size:var(--font-section);line-height:var(--line-section); font-weight: 600; }
  .feed-settings-modal .feed-settings-close { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; color: var(--muted); font-size:var(--font-title);line-height:var(--line-title); }
  .feed-settings-modal fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
  .feed-settings-modal label { margin-top: 18px; margin-bottom: 8px; font-size:var(--font-control);line-height:var(--line-control); font-weight: 550; }
  .feed-settings-modal label.feed-settings-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; margin: 0; cursor: pointer; }
  .feed-settings-modal #feed-settings-enabled { appearance: none; -webkit-appearance: none; position: relative; flex: none; width: 46px; height: 28px; min-height: 0; margin: 0; padding: 0; border: 1px solid var(--control-line); border-radius: 99px; background: var(--panel); cursor: pointer; transition: background .16s ease; }
  .feed-settings-modal #feed-settings-enabled::before { content: ''; position: absolute; inset: 3px auto auto 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--surface); box-shadow: 0 1px 3px color-mix(in srgb, var(--ink) 24%, transparent); transition: transform .16s ease; }
  .feed-settings-modal #feed-settings-enabled:checked { background: var(--brand); border-color: var(--brand); }
  .feed-settings-modal #feed-settings-enabled:checked::before { transform: translateX(18px); background: white; }
  .feed-settings-modal :is(input[type=time], textarea) { box-sizing: border-box; width: 100%; min-height: 44px; padding: 10px 12px; border: 1px solid var(--control-line); border-radius: 10px; background: var(--panel); color: var(--ink); font: inherit; font-size:var(--font-body); }
  .feed-settings-modal textarea { display: block; min-height: 130px; resize: vertical; line-height:var(--line-body); }
  .feed-settings-modal textarea::placeholder { color: var(--muted); }
  .feed-settings-zone { margin-top: 6px; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); overflow-wrap: anywhere; }
  .feed-settings-actions { display: grid; gap: 9px; margin-top: 22px; }
  .feed-settings-link { display: block; min-height: 44px; margin: 8px auto 0; padding: 8px 12px; border-radius: 8px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
  .feed-settings-status { margin-top: 12px; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); overflow-wrap: anywhere; }
  .feed-settings-status[data-error=true] { color: var(--error); }
  @media (hover: hover) {
    #notices :is(.feed-settings-button, .feed-artifact, .feed-like, .feed-discuss, .feed-more):hover:not(:disabled),
    #notices .feed-menu-options button:hover, .feed-settings-modal :is(.feed-settings-close, .feed-settings-link):hover { background: var(--hover); }
    :is(#notices, .feed-settings-modal) .feed-button:hover:not(:disabled) { background: var(--hover); }
    :is(#notices, .feed-settings-modal) .feed-button-primary:hover:not(:disabled) { background:var(--primary-hover); border-color:var(--primary-hover); }
    #notices .feed-source:hover { text-decoration: underline; }
  }
  @media (prefers-color-scheme: dark) {
    #notices .feed-settings-button, .feed-settings-modal { box-shadow: var(--card-shadow), 0 12px 40px #0002; }
    .feed-settings-modal input[type=time] { color-scheme: dark; }
  }
  @media (max-width: 680px) {
    #notices #inbox-content { padding:16px 16px 24px; }
    #notices .feed-heading { margin-bottom: 24px; }
    #notices .feed-heading h2 { font-size:var(--font-display);line-height:var(--line-display); }
    #notices .feed-post { gap: 10px; padding-block: 18px; }
    #notices .feed-post-head { grid-template-columns: minmax(0, 1fr) 44px; gap: 2px 6px; }
    #notices .feed-post-time { grid-column: 1; grid-row: 2; }
    #notices .feed-menu { grid-column: 2; grid-row: 1 / span 2; align-self: start; }
    #notices :is(.feed-settings-button, .feed-like, .feed-discuss, .feed-more, .feed-menu-options button), :is(#notices, .feed-settings-modal) .feed-button { min-height: 44px; }
    #notices :is(.feed-more) { width: 44px; height: 44px; }
    #notices .feed-settings-button { min-height: 44px; }
    #notices .feed-menu-options { inset-block-start: 44px; }
    #notices .feed-source { min-height: 44px; }
    #notices .feed-empty { padding: 24px 20px; }
    #notices .feed-empty-actions { display: grid; width: 100%; }
    dialog.feed-settings-modal { padding: 20px; }
    .feed-settings-modal :is(input[type=time], textarea) { font-size:var(--font-section);line-height:var(--line-section); }
    .feed-settings-modal .feed-settings-close { width: 44px; height: 44px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .feed-loading::before, .feed-button[aria-busy=true]::before { animation: none; }
    .feed-settings-modal #feed-settings-enabled, .feed-settings-modal #feed-settings-enabled::before { transition: none; }
  }
`;

export const feedViewScript = String.raw`
    let feedPosts = [], feedSettings, feedRequestVersion = 0, feedBusy = false, feedError = '';
    let feedGenerating = false, feedSettingsSaving = false, openFeedMenu;
    const feedLikes = new Map(), feedDismissing = new Set();
    const feedSettingsDialog = byId('feed-settings-dialog');
    function formatFeedTime(ts) {
      const at = new Date(ts), now = new Date(), minutes = Math.floor(Math.max(0, now - at) / 60000);
      const clock = String(at.getHours()).padStart(2, '0') + ':' + String(at.getMinutes()).padStart(2, '0');
      if (minutes < 1) return '刚刚';
      if (minutes < 60) return minutes + '分钟前';
      if (at.toDateString() === now.toDateString()) return minutes < 1440 ? Math.floor(minutes / 60) + '小时前' : '今天 ' + clock;
      const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
      return (at.toDateString() === yesterday.toDateString() ? '昨天' : (at.getMonth() + 1) + '月' + at.getDate() + '日') + ' ' + clock;
    }
    function feedDayLabel(day) {
      const at = new Date(day + 'T12:00:00'), today = new Date(), yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      return at.toDateString() === today.toDateString() ? '今天' : at.toDateString() === yesterday.toDateString() ? '昨天'
        : (at.getMonth() + 1) + '月' + at.getDate() + '日';
    }
    function applyFeedSnapshot(result, seen = false) {
      feedPosts = result.posts.filter(post => !feedDismissing.has(post.id)).map(post =>
        feedLikes.has(post.id) ? { ...post, liked: feedLikes.get(post.id) } : post);
      feedSettings = result.settings;
      directory.feedUnread = seen ? 0 : result.unreadCount;
      renderSidebar();
    }
    async function refreshFeed() {
      if (!token || !directory || feedGenerating) return;
      const version = ++feedRequestVersion, seen = view === 'inbox';
      feedBusy = true; feedError = ''; renderInbox();
      try {
        const result = await api('/feed' + (seen ? '?seen=1' : ''));
        if (version !== feedRequestVersion || !token) return;
        applyFeedSnapshot(result, seen);
      } catch (failure) {
        if (version === feedRequestVersion) feedError = '动态暂时未能更新，已有内容仍会保留。' + failure.message;
      } finally {
        if (version === feedRequestVersion) { feedBusy = false; renderInbox(); }
      }
    }
    function closeFeedMenu(restoreFocus = false) {
      if (!openFeedMenu) return;
      const { control, panel } = openFeedMenu;
      panel.hidden = true; control.setAttribute('aria-expanded', 'false'); openFeedMenu = undefined;
      if (restoreFocus && control.isConnected) control.focus();
    }
    for (const type of ['click', 'focusin']) document.addEventListener(type, event => {
      if (openFeedMenu && !openFeedMenu.control.parentElement.contains(event.target)) closeFeedMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && openFeedMenu) { event.preventDefault(); closeFeedMenu(true); }
    });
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
      const original = current.files.find(item => !item.deliveryId && item.index === file.index && item.name === file.name &&
        (!file.sha256 || item.sha256 === file.sha256) && item.state === 'verified');
      if (original) await showPreview(taskId, original);
      else error('交付文件已变化，请在原会话重新查看。');
    }
    function feedPostPath(post) { return '/feed/posts/' + encodeURIComponent(post.day) + '/' + encodeURIComponent(post.index); }
    async function likeFeedPost(post) {
      if (feedLikes.has(post.id)) return;
      feedLikes.set(post.id, !post.liked);
      feedPosts = feedPosts.map(item => item.id === post.id ? { ...item, liked: !post.liked } : item);
      feedError = ''; renderInbox();
      try {
        const result = await api(feedPostPath(post) + '/like', {});
        feedPosts = feedPosts.map(item => item.id === post.id ? result.post : item);
      } catch (failure) {
        feedPosts = feedPosts.map(item => item.id === post.id ? { ...item, liked: post.liked } : item);
        feedError = '喜欢暂未保存，请稍后再试。' + failure.message;
      } finally { feedLikes.delete(post.id); renderInbox(); }
    }
    async function dismissFeedPost(post) {
      if (feedDismissing.has(post.id)) return;
      closeFeedMenu(); feedDismissing.add(post.id);
      feedPosts = feedPosts.filter(item => item.id !== post.id);
      feedError = ''; renderInbox();
      try { await api(feedPostPath(post) + '/dismiss', {}); }
      catch (failure) {
        if (!feedPosts.some(item => item.id === post.id)) feedPosts.push(post);
        feedError = '这条动态暂未隐藏，已恢复到原处。' + failure.message;
      } finally { feedDismissing.delete(post.id); renderInbox(); }
    }
    function renderFeedPost(post) {
      const card = element('article', '', 'feed-post'), copy = element('div', '', 'feed-post-content');
      card.dataset.feedId = post.id;
      const emoji = element('span', '', 'feed-post-emoji');
      emoji.setAttribute('aria-hidden', 'true');
      emoji.append(icon({ brief: 'file', routine: 'calendar', delivery: 'verified', digest: 'file' }[post.kind] || 'chat'));
      const head = element('div', '', 'feed-post-head'), time = element('time', formatFeedTime(post.createdAt), 'feed-post-time');
      time.dateTime = new Date(post.createdAt).toISOString();
      time.title = new Date(post.createdAt).toLocaleString('zh-CN');
      const menu = element('div', '', 'feed-menu'), options = element('div', '', 'feed-menu-options');
      options.hidden = true; options.id = 'feed-menu-' + post.day + '-' + post.index;
      options.setAttribute('role', 'menu'); options.setAttribute('aria-label', '动态操作');
      const more = button('', () => {
        if (openFeedMenu?.control === more) { closeFeedMenu(true); return; }
        closeFeedMenu(); options.hidden = false; more.setAttribute('aria-expanded', 'true');
        openFeedMenu = { control: more, panel: options }; options.querySelector('button:not(:disabled)')?.focus();
      }, 'feed-more');
      more.append(icon('more'));
      more.dataset.feedKey = post.id + ':more';
      more.setAttribute('aria-label', '更多操作'); more.setAttribute('aria-haspopup', 'menu');
      more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-controls', options.id);
      const hide = button('隐藏这条动态', () => void dismissFeedPost(post));
      hide.setAttribute('role', 'menuitem'); hide.disabled = feedLikes.has(post.id); options.append(hide);
      if (post.taskId) {
        const original = button('查看原记录', () => { closeFeedMenu(); void openFeedThread(post.taskId); });
        original.setAttribute('role', 'menuitem'); options.append(original);
      }
      options.addEventListener('keydown', event => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const items = [...options.querySelectorAll('button:not(:disabled)')];
        if (!items.length) return;
        const index = items.indexOf(document.activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
          : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next].focus();
      });
      menu.append(more, options); head.append(element('h4', post.title), time, menu);
      copy.append(head, element('p', post.summary, 'feed-post-summary'));
      if (/^https?:\/\//i.test(post.sourceUrl || '')) {
        const link = element('a', post.sourceLabel || '阅读来源', 'feed-source');
        link.href = post.sourceUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'; copy.append(link);
      }
      if (post.artifact) {
        const artifact = button('', () => void openFeedFile(post.artifact.taskId, post.artifact), 'feed-artifact');
        artifact.dataset.feedKey = post.id + ':artifact';
        const fileCopy = element('span', '', 'feed-artifact-copy');
        fileCopy.append(element('span', post.artifact.name.split(/[\\/]/).pop(), 'feed-artifact-name'), element('small', '点击预览交付文件'));
        artifact.append(icon('file'), fileCopy); copy.append(artifact);
      }
      const actions = element('footer', '', 'feed-post-actions');
      const like = button(post.liked ? '已喜欢' : '喜欢', () => void likeFeedPost(post), 'feed-like');
      like.dataset.feedKey = post.id + ':like'; like.disabled = feedLikes.has(post.id) || !token;
      like.setAttribute('aria-label', post.liked ? '取消喜欢' : '喜欢这条动态'); like.setAttribute('aria-pressed', String(post.liked));
      const discuss = button('', () => void discussFeedPost(post), 'feed-discuss');
      discuss.dataset.feedKey = post.id + ':discuss'; discuss.disabled = feedDiscussionBusy || sending || uploading;
      discuss.append(post.actionLabel === '立即开始' ? icon('queue-edit') : icon('chat'), element('span', post.actionLabel || '讨论'));
      actions.append(like, discuss); copy.append(actions); card.append(emoji, copy); return card;
    }
    function feedSettingsStatus(message = '', failed = false) {
      const status = byId('feed-settings-status');
      status.textContent = message; status.hidden = !message; status.dataset.error = String(failed);
    }
    function syncFeedSettingsControls() {
      byId('feed-settings-fields').disabled = feedSettingsSaving || feedGenerating;
      byId('feed-settings-save').textContent = feedSettingsSaving ? '保存中…' : '保存偏好';
      byId('feed-settings-save').setAttribute('aria-busy', String(feedSettingsSaving));
      const generate = byId('feed-settings-generate');
      generate.textContent = feedGenerating ? '正在生成今日动态…' : '立即生成今日动态';
      generate.disabled = !token || feedGenerating || feedSettingsSaving;
      generate.setAttribute('aria-busy', String(feedGenerating));
    }
    async function openFeedSettings() {
      if (feedSettingsSaving) return;
      if (!feedSettings) await refreshFeed();
      if (!feedSettings || view !== 'inbox') return;
      byId('feed-settings-enabled').checked = feedSettings.enabled;
      byId('feed-settings-time').value = feedSettings.scheduleTime;
      byId('feed-settings-instructions').value = feedSettings.instructions;
      byId('feed-settings-zone').textContent = '推送时区：' + feedSettings.timeZone;
      feedSettingsStatus(); syncFeedSettingsControls();
      if (!feedSettingsDialog.open) feedSettingsDialog.showModal();
    }
    async function saveFeedSettings(event) {
      event.preventDefault();
      if (feedSettingsSaving || feedGenerating || !token) return;
      feedSettingsSaving = true; feedSettingsStatus(); syncFeedSettingsControls();
      try {
        feedSettings = await api('/feed/settings', {
          enabled: byId('feed-settings-enabled').checked, scheduleTime: byId('feed-settings-time').value,
          timeZone: feedSettings.timeZone, instructions: byId('feed-settings-instructions').value
        });
        feedSettingsStatus('关注偏好已保存。');
      } catch (failure) { feedSettingsStatus(failure.message, true); }
      finally { feedSettingsSaving = false; syncFeedSettingsControls(); }
    }
    async function generateFeed() {
      if (!token || feedGenerating || feedSettingsSaving) return;
      feedGenerating = true; feedBusy = false; ++feedRequestVersion; feedError = '';
      feedSettingsStatus(); syncFeedSettingsControls(); renderInbox();
      try {
        const result = await api('/feed/generate', {});
        applyFeedSnapshot(result);
        feedSettingsStatus(result.generatedCount ? '今日动态已更新。' : '今日动态已是最新。');
        if (view === 'inbox') {
          try { applyFeedSnapshot(await api('/feed?seen=1'), true); }
          catch { feedError = '动态已更新，已读状态暂未同步。'; }
        }
      } catch (failure) {
        feedError = '今日动态暂未生成，请稍后再试。' + failure.message;
        feedSettingsStatus(failure.message, true);
      } finally { feedGenerating = false; syncFeedSettingsControls(); renderInbox(); }
    }
    byId('feed-settings-form').addEventListener('submit', saveFeedSettings);
    byId('feed-settings-close').addEventListener('click', () => feedSettingsDialog.close());
    byId('feed-settings-generate').addEventListener('click', () => void generateFeed());
    byId('feed-settings-routines').addEventListener('click', () => { feedSettingsDialog.close(); void openFollowups(); });
    feedSettingsDialog.addEventListener('click', event => { if (event.target === feedSettingsDialog) feedSettingsDialog.close(); });
    function renderInbox() {
      if (!directory || view !== 'inbox') return;
      const content = byId('inbox-content');
      const focusedKey = content.contains(document.activeElement) ? document.activeElement.dataset.feedKey : undefined;
      closeFeedMenu();
      const heading = element('header', '', 'feed-heading');
      const settings = button('', () => void openFeedSettings(), 'feed-settings-button');
      settings.append(icon('feed-sliders'), element('span', '关注偏好'));
      settings.dataset.feedKey = 'settings'; settings.setAttribute('aria-label', '设置关注偏好');
      settings.setAttribute('aria-haspopup', 'dialog'); settings.setAttribute('aria-controls', 'feed-settings-dialog');
      heading.append(element('h2', '动态'), element('p', '定时产出、每日简报与交付进展会自动汇总在这里。', 'feed-subtitle'), settings);
      const list = element('div', '', 'feed-stream'); list.id = 'feed-stream';
      const days = new Map();
      for (const post of [...feedPosts].sort((a, b) => b.createdAt - a.createdAt)) {
        if (!days.has(post.day)) days.set(post.day, []);
        days.get(post.day).push(post);
      }
      for (const [day, posts] of days) {
        const group = element('section', '', 'feed-day'), title = element('h3', feedDayLabel(day), 'feed-day-title');
        title.id = 'feed-day-' + day; group.setAttribute('aria-labelledby', title.id);
        group.append(title, ...posts.map(renderFeedPost)); list.append(group);
      }
      if (!feedPosts.length && (feedBusy || feedGenerating)) {
        const loading = element('p', feedGenerating ? '正在准备今日动态…' : '正在读取动态…', 'feed-loading');
        loading.setAttribute('role', 'status'); list.append(loading);
      } else if (!feedPosts.length && !feedError) {
        const empty = element('div', '', 'feed-empty'), controls = element('div', '', 'feed-empty-actions');
        const generate = button('立即生成今日动态', () => void generateFeed(), 'feed-button feed-button-primary');
        generate.dataset.feedKey = 'empty:generate'; generate.disabled = !token;
        const setup = button('设置关注偏好', () => void openFeedSettings(), 'feed-button'); setup.dataset.feedKey = 'empty:settings';
        controls.append(generate, setup);
        const emptyIcon = element('span', '', 'feed-empty-icon'); emptyIcon.append(icon('file'));
        empty.append(emptyIcon, element('h3', '给好消息留一点空间'),
          element('p', '定时任务完成的结果、每日简报和交付文件，会自动来到这里。告诉 Kada 你关心什么，让下一次打开时多一点收获。'), controls);
        list.append(empty);
      }
      const nodes = [heading];
      if (feedError) {
        const notice = element('div', '', 'feed-notice'); notice.setAttribute('role', 'status');
        notice.append(element('span', feedError)); nodes.push(notice);
      }
      nodes.push(list); content.replaceChildren(...nodes);
      byId('notices').setAttribute('aria-busy', String(feedBusy || feedGenerating));
      if (focusedKey) content.querySelector('[data-feed-key="' + CSS.escape(focusedKey) + '"]')?.focus({ preventScroll: true });
    }
`;
