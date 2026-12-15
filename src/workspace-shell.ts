import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';

export function workspaceIcon(name: string) {
  return `<svg class="workspace-icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

export function workspaceToolbarActions() {
  return `<nav class="workspace-toolbar-actions" aria-label="工作台快捷操作" hidden>
    <button type="button" class="workspace-icon-button" data-workspace-view="search" aria-label="搜索会话" title="搜索会话">${workspaceIcon('search')}</button>
    <button type="button" class="workspace-icon-button" data-workspace-view="inbox" aria-label="通知" title="通知">${workspaceIcon('bell')}</button>
    <button type="button" class="workspace-icon-button" data-workspace-view="settings" aria-label="项目设置" title="项目设置">${workspaceIcon('settings')}</button>
  </nav>`;
}

export const workspaceIcons = String.raw`
<svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol id="i-pane" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14"/></symbol>
  <symbol id="i-add" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-new" viewBox="0 0 24 24"><path d="M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6M10 15l1-4 7-7 3 3-7 7z"/></symbol>
  <symbol id="i-inbox" viewBox="0 0 24 24"><path d="M5 5h14l3 8v6H2v-6zM2 13h6l1 3h6l1-3h6"/></symbol>
  <symbol id="i-folder" viewBox="0 0 24 24"><path d="M3 6h6l2 2h10v11H3z"/></symbol>
  <symbol id="i-board" viewBox="0 0 24 24"><rect x="3" y="5" width="5" height="14" rx="1"/><rect x="10" y="5" width="4" height="14" rx="1"/><rect x="16" y="5" width="5" height="14" rx="1"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M6 17a7 7 0 0 1-3-6c0-4 4-7 9-7s9 3 9 7-4 7-9 7h-2l-4 3z"/></symbol>
  <symbol id="i-file" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></symbol>
  <symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="var(--surface)"/><circle cx="15" cy="12" r="2" fill="var(--surface)"/><circle cx="10" cy="17" r="2" fill="var(--surface)"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
  <symbol id="i-back" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></symbol>
  <symbol id="i-forward" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 5 5"/></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M9 20c.8 2 5.2 2 6 0M5 16h14l-2-2v-3a5 5 0 1 0-10 0v3z"/></symbol>
  <symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></symbol>
  <symbol id="i-verified" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6 5.4-5.4"/></symbol>
  <symbol id="i-external" viewBox="0 0 24 24"><path d="M13 4h7v7m0-7-9 9m7-1v7H5V6h7"/></symbol>
  <symbol id="i-download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></symbol>
  <symbol id="i-print" viewBox="0 0 24 24"><path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7zM16 11h1"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
  <symbol id="i-snapshot" viewBox="0 0 24 24"><rect x="3" y="7" width="15" height="13" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></symbol>
  <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></symbol>
  <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></symbol>
  <symbol id="i-fit" viewBox="0 0 24 24"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></symbol>
  <symbol id="i-more" viewBox="0 0 24 24" stroke="none" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></symbol>
  <symbol id="i-settings" viewBox="0 0 24 24"><path d="m9 3 1-1h4l1 3 3 1 3 3-1 3 1 3-3 3-3 1-1 3h-4l-1-3-3-1-3-3 1-3-1-3 3-3z"/><circle cx="12" cy="12" r="3"/></symbol>
</svg>`;

export function workspaceNavigation(page: 'workbench' | 'workboard' | 'teams' | 'settings') {
  const requiresWorkbench = page === 'workbench' ? '' : ' hidden';
  const boardState = page === 'workboard' ? ' aria-current="page"' : requiresWorkbench;
  return `<nav class="workspace-nav" id="navigation" aria-label="工作台">
    <button type="button" id="new" class="nav-button"${requiresWorkbench}>${workspaceIcon('new')}新对话</button>
    <button type="button" id="dashboard" class="nav-button"${requiresWorkbench}>${workspaceIcon('pane')}工作面板</button>
    <button type="button" id="inbox" class="nav-button"${requiresWorkbench}>${workspaceIcon('inbox')}收件箱 <small id="count"></small></button>
    ${page === 'workboard' ? `<a id="return-workbench" class="nav-button" href="/workbench" hidden>${workspaceIcon('back')}返回工作台</a>` : ''}
    ${page === 'settings' ? `<button type="button" id="preferences" class="nav-button" hidden>${workspaceIcon('settings')}偏好设置</button>` : ''}
    ${page === 'workbench' ? `<button type="button" id="followups" class="nav-button">${workspaceIcon('calendar')}跟进</button>` : ''}
    ${page === 'settings' ? '' : `<button type="button" id="workboard" class="nav-button"${page==='workbench'?'':boardState}>${workspaceIcon('board')}我的任务</button>`}
    ${page === 'workbench' ? `<button type="button" id="assistant-settings" class="nav-button">${workspaceIcon('chat')}我的助手</button>` : ''}
    ${page === 'teams' ? `<span class="nav-button" aria-current="page">${workspaceIcon('team-members')}项目团队</span>` : ''}
  </nav>`;
}

export const workspaceConversationScript = String.raw`
async function showWorkspaceConversations(scope, beforeNavigate = () => true) {
  const session = sessionStorage.getItem('kada.workbench');
  if (!session) return;
  const response = await fetch('/workbench/threads?' + new URLSearchParams(scope), {
    headers: { Authorization: 'Bearer ' + session },
  });
  if (!response.ok || sessionStorage.getItem('kada.workbench') !== session) return;
  const directory = await response.json();
  if (Object.entries(scope).some(([key, expected]) => directory[key] !== expected)) return;
  const field = id => document.getElementById(id);
  const navigate = path => {
    if (sessionStorage.getItem('kada.workbench') === session && beforeNavigate()) location.assign('/workbench?' + path);
  };
  for (const [id, view] of [['new', 'new'], ['dashboard', 'dashboard'], ['inbox', 'inbox']]) {
    const control = field(id);
    if (control) { control.addEventListener('click', () => navigate('view=' + view)); control.hidden = false; }
  }
  const preferences = field('preferences');
  if (preferences) {
    preferences.addEventListener('click', () => navigate('view=settings'));
    preferences.hidden = false;
  }
  const count = field('count');
  if (count) count.textContent = directory.inbox.filter(event => !event.readAt).length || '';
  for (const action of document.querySelectorAll('[data-workspace-view]')) {
    action.addEventListener('click', () => {
      if (action.dataset.workspaceView !== 'search') navigate('view=' + action.dataset.workspaceView);
      else {
        const input = document.querySelector('#thread-search');
        const dialog = document.querySelector('#search-dialog');
        if (input && dialog) { input.value = ''; dialog.showModal(); input.focus(); }
        else navigate('view=search');
      }
    });
  }
  for (const nav of document.querySelectorAll('.workspace-toolbar-actions')) nav.hidden = false;
  const threads = field('settings-threads');
  for (const thread of directory.threads) if (threads) {
    const entry = document.createElement('button');
    const title = document.createElement('span');
    entry.type = 'button';
    entry.className = 'thread-button';
    entry.title = title.textContent = thread.title;
    entry.innerHTML = ${JSON.stringify(workspaceIcon('folder'))};
    entry.append(title);
    entry.addEventListener('click', () => navigate(new URLSearchParams({ task: thread.id })));
    threads.append(entry);
  }
  if (threads) threads.hidden = !directory.threads.length;
}
`;

export const workspacePopoverScript = String.raw`
function workspacePopoverPlacement(trigger, room, size, preferAbove) {
  const below = Math.max(0, room.bottom - Math.max(room.top, trigger.bottom + 8));
  const above = Math.max(0, Math.min(room.bottom, trigger.top - 8) - room.top);
  const useAbove = preferAbove ? above >= Math.min(size.height, below) : below < size.height && above > below;
  const available = useAbove ? above : below;
  const maxHeight = Math.max(1, available), height = Math.min(size.height, maxHeight);
  const left = Math.max(room.left, Math.min(room.right - size.width, preferAbove ? trigger.left : trigger.right - size.width));
  const top = Math.max(room.top, Math.min(room.bottom - height, useAbove ? trigger.top - 8 - height : trigger.bottom + 8));
  return { left, top, maxHeight };
}
function workspacePopover(menu) {
  let trigger;
  const place = () => {
    if (!menu.matches(':popover-open')) return;
    if (!trigger?.getClientRects().length) trigger = [...document.querySelectorAll('[popovertarget="' + menu.id + '"]')].find(button => button.getClientRects().length);
    if (!trigger) return;
    const viewport = window.visualViewport;
    const left = viewport?.offsetLeft || 0, top = viewport?.offsetTop || 0;
    const room = { left: left + 16, top: top + 16, right: left + (viewport?.width || innerWidth) - 16, bottom: top + (viewport?.height || innerHeight) - 16 };
    const header = document.querySelector('.workspace-toolbar')?.getBoundingClientRect();
    if (header) room.top = Math.max(room.top, header.bottom + 8);
    const navigation = document.getElementById('mobile-navigation');
    if (navigation?.getClientRects().length) room.bottom = Math.min(room.bottom, navigation.getBoundingClientRect().top - 8);
    room.bottom = Math.max(room.top + 1, room.bottom);
    menu.style.maxWidth = Math.max(1, room.right - room.left) + 'px';
    const placement = workspacePopoverPlacement(trigger.getBoundingClientRect(), room,
      { width: menu.offsetWidth, height: menu.scrollHeight + 2 }, Boolean(trigger.closest('.workspace-sidebar')));
    menu.style.inset = placement.top + 'px auto auto ' + placement.left + 'px';
    menu.style.maxHeight = placement.maxHeight + 'px';
  };
  for (const button of document.querySelectorAll('[popovertarget="' + menu.id + '"]')) button.addEventListener('click', () => { trigger = button; requestAnimationFrame(place); });
  menu.addEventListener('toggle', place);
  window.addEventListener('resize', place);
  window.visualViewport?.addEventListener('resize', place);
  window.visualViewport?.addEventListener('scroll', place);
  document.addEventListener('scroll', place, true);
  new ResizeObserver(place).observe(menu);
}
`;

export function workspaceSidebar(board = false, extraNavigation = '') {
  return `${kadaBrandSymbol}<aside class="workspace-sidebar" id="sidebar" aria-label="工作台导航">
    <div class="workspace-brand">${kadaBrandMark}<span>Kada</span><button type="button" id="sidebar-close" class="workspace-icon-button" aria-label="关闭侧栏">${workspaceIcon('close')}</button></div>
    ${workspaceNavigation(board ? 'workboard' : 'workbench')}
    ${extraNavigation}
    <section class="workspace-project" id="workspace-project"${board ? ' hidden' : ''} aria-label="工作区">
      <p class="workspace-project-caption">项目</p>
      <p class="workspace-project-name">${workspaceIcon('folder')}<span id="sidebar-project">本机项目</span></p>
      <nav class="workspace-threads" id="threads" aria-label="最近会话"></nav>
    </section>
    ${board ? `<button type="button" id="sidebar-settings" class="workspace-icon-button workspace-settings" aria-label="项目设置" hidden>${workspaceIcon('sliders')}</button>` : `<button type="button" id="sidebar-settings" class="workspace-icon-button workspace-settings" aria-label="项目设置" popovertarget="settings-popover">${workspaceIcon('settings')}</button>`}
  </aside>
  <button type="button" id="sidebar-dismiss" class="workspace-sidebar-dismiss" aria-label="关闭侧栏并返回内容" hidden></button>
  <template id="thread-icon">${workspaceIcon('folder')}</template>`;
}

export function workspaceMobileNavigation(board = false) {
  return `<nav class="workspace-mobile-nav" id="mobile-navigation" aria-label="常用页面"${board ? '' : ' hidden'}>
    <button type="button" data-mobile-view="new">${workspaceIcon('chat')}<span>对话</span></button>
    <button type="button" data-mobile-view="dashboard">${workspaceIcon('pane')}<span>面板</span></button>
    <button type="button" data-mobile-view="tasks"${board ? ' aria-current="page"' : ''}>${workspaceIcon('board')}<span>任务</span></button>
    <button type="button" data-mobile-view="followups"${board ? ' hidden' : ''}>${workspaceIcon('calendar')}<span>跟进</span></button>
  </nav>`;
}

export const workspaceShellStyle = String.raw`
  .workspace-frame {
    --workspace-header-height: var(--toolbar-height);
    --workspace-sidebar-width: var(--sidebar-width);
    --workspace-font-size: 13px;
    --workspace-row: 36px;
    height: min(860px, calc(100dvh - 2 * var(--window-block-gutter)));
    margin-block-end: clamp(0px, calc((100dvh - 770px) / 18), 12px);
    position: relative;
    overflow: hidden;
    display: grid;
    grid-template-columns: var(--workspace-sidebar-width) minmax(0, 1fr);
  }
  .workspace-frame.sidebar-closed { grid-template-columns: minmax(0, 1fr); }
  .workspace-frame::after {
    position: absolute; inset: 0; z-index: 5; border-radius: inherit;
    background: var(--window-veil); pointer-events: none;
  }
  .workspace-frame:has(dialog:modal)::after { content: ""; }
  .workspace-frame dialog::backdrop { background: transparent; }
  .workspace-toolbar { min-height: var(--workspace-header-height); background: var(--toolbar); border-bottom: 1px solid var(--line);
    -webkit-backdrop-filter: blur(18px) saturate(1.3); backdrop-filter: blur(18px) saturate(1.3); }
  .workspace-toolbar-actions { display: flex; align-items: center; justify-self: end; gap: 4px; }
  .workspace-toolbar h1 { font-size:var(--font-body); line-height:var(--line-body); font-weight: 600; letter-spacing: -.015em; }
  .workspace-sidebar { min-height: 0; display: flex; flex-direction: column; gap: 12px; padding: 12px clamp(11px, 1.2vw, 19px) 20px;
    background: var(--sidebar); border-right: 1px solid var(--line);
    -webkit-backdrop-filter: blur(18px) saturate(1.3); backdrop-filter: blur(18px) saturate(1.3); }
  .sidebar-closed .workspace-sidebar { display: none; }
  .workspace-brand { display: flex; align-items: center; gap: 12px; min-height: var(--workspace-header-height);
    padding-inline: 10px; font-size:var(--font-section);line-height:var(--line-section); font-weight: 650; letter-spacing: -.025em; }
  .workspace-brand .kada-brand-mark { width: 32px; height: 32px; flex: none; }
  .workspace-nav { display: grid; gap: 0; }
  .workspace-nav .nav-button, .workspace-threads .thread-button {
    width: 100%; display: flex; align-items: center; gap: clamp(9px, .85vw, 13px); min-height: var(--workspace-row);
    padding: 6px clamp(9px, .86vw, 13px); border: 0; border-radius: var(--control-radius);
    background: transparent; text-align: start; font-size: var(--workspace-font-size);
  }
  .workspace-nav .nav-button { font-weight: 500; }
  .workspace-nav a.nav-button { color: inherit; text-decoration: none; }
  @media (hover: hover) { .workspace-nav button.nav-button:hover, .workspace-threads .thread-button:hover { background: var(--hover); } }
  .workspace-nav .nav-button[aria-current], .workspace-threads .thread-button[aria-current] {
    background: var(--selected); color: var(--brand-ink); font-weight: 550;
  }
  :is(.workspace-nav, .workspace-threads) [aria-current] > svg { color: var(--brand-ink); }
  .workspace-nav small { margin-inline-start: auto; color: var(--muted); font-variant-numeric: tabular-nums; }
  .workspace-project { display: flex; flex-direction: column; gap: 4px; min-height: 0; border-top: 1px solid var(--line); padding-top: 12px; }
  .workspace-project-caption { margin: 2px 13px 4px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 600; letter-spacing: .04em; text-transform: uppercase; }
  .workspace-project-name { display: flex; align-items: center; gap: 10px; min-width: 0; margin: 0; padding: 6px 13px;
    font-size: var(--workspace-font-size); font-weight: 500; }
  .workspace-project-name span, .thread-button span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .workspace-threads { overflow-y: auto; padding-block: 2px; }
  .workspace-threads .thread-button { font-size: var(--workspace-font-size); }
  .workspace-threads .thread-button:focus-visible { outline-offset: -2px; }
  .thread-button svg { color: var(--muted); }
  .workspace-icon { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
  .workspace-frame .workspace-icon { width: 18px; height: 18px; }
  button.workspace-icon-button { display: inline-grid; place-items: center; width: 34px; height: 34px; flex: none; padding: 0;
    border: 0; border-radius: var(--control-radius); background: transparent; color: var(--muted); }
  button.workspace-icon-button[aria-expanded=true]:focus-visible { background: var(--hover); color: var(--ink); }
  @media (hover: hover) { button.workspace-icon-button:hover:not(:disabled) { background: var(--hover); color: var(--ink); } }
  button.workspace-icon-button:focus-visible { outline-offset: -2px; }
  .workspace-toolbar button:active:not(:disabled), .workspace-sidebar button:active:not(:disabled) { background: var(--selected); }
  .workspace-settings { align-self: start; margin-top: auto; }
  dialog.workspace-inspector { padding: 0; border-color: var(--window-line); background: var(--inspector-bg); overflow: auto; }
  .workspace-inspector-bar { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 8px 10px 8px 16px;
    border-radius: inherit; border-bottom: 1px solid var(--line); background: var(--toolbar); }
  .workspace-inspector-bar h2 { flex: 1; min-width: 0; margin: 0; font-size:var(--font-body); font-weight: 600; line-height:var(--line-body); overflow-wrap: anywhere; }
  .workspace-popover {
    inset: var(--popover-top, calc(max(var(--window-block-gutter), (100dvh - 860px) / 2) + 60px))
      max(calc(var(--window-gutter) + 12px), calc((100vw - 1460px) / 2 + 12px)) auto auto;
    width: min(230px, calc(100vw - 24px)); margin: 0; padding: 6px;
    max-height: calc(100dvh - 32px); overflow: auto; overscroll-behavior: contain;
    border: 1px solid var(--line); border-radius: var(--panel-radius); color: var(--ink);
    background: var(--surface); box-shadow: var(--dialog-shadow);
  }
  .workspace-popover button { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 36px;
    padding: 6px 9px; border: 0; border-radius: var(--control-radius); background: transparent; text-align: start; }
  @media (hover: hover) { .workspace-popover button:hover:not(:disabled) { background: var(--hover); } }
  .workspace-popover h2 { margin: 3px 9px 6px; font-size:var(--font-control);line-height:var(--line-control); color: var(--muted); font-weight: 600; }
  @supports (top: anchor(bottom)) {
    .workspace-toolbar [popovertarget] { anchor-name: --workspace-menu; }
    .workspace-popover { position-anchor: --workspace-menu; top: calc(anchor(bottom) + 4px); right: anchor(right); }
  }
  @media (max-width: 900px) {
    .workspace-frame { --window-block-gutter: 16px; }
    .workspace-sidebar { padding-top: 0; }
  }
  @media (max-width: 680px) {
    .kada-desktop:has(.workspace-frame) {
      --compact-inline-gutter: clamp(9px, calc(23vw - 80px), 40px);
      --compact-block-gutter: 0px;
      padding: var(--compact-block-gutter) var(--compact-inline-gutter);
    }
    .workspace-frame {
      height: calc(100dvh - 2 * var(--compact-block-gutter)); margin-block-end: 0; grid-template-columns: minmax(0, 1fr);
      border: 1px solid var(--window-line); border-radius: 15px; box-shadow: var(--window-shadow);
    }
    .workspace-sidebar { position: absolute; z-index: 4; inset: var(--workspace-header-height) auto 0 0;
      width: min(255px, 85vw); box-shadow: var(--dialog-shadow); }
    .workspace-sidebar :is(.nav-button, .thread-button), .workspace-popover button { min-height: 44px; }
    button.workspace-icon-button { width: 44px; height: 44px; }
  }
`;
