/** Existing native controls share waiting and local navigation behavior. */
export const workspaceFeedbackStyle = String.raw`
  .workspace-skeleton { display: grid; gap: 12px; padding: 16px 0; color: var(--muted); }
  .workspace-skeleton-row { display: grid; grid-template-columns: 32px minmax(0,1fr); align-items: center; gap: 12px; min-height: 48px; }
  .workspace-skeleton-icon, .workspace-skeleton-line { background: var(--panel); border: 1px solid var(--line); border-radius: 5px; }
  .workspace-skeleton-icon { width: 32px; height: 32px; border-radius: var(--control-radius); }
  .workspace-skeleton-line { height: 10px; width: 74%; margin-block: 8px; }
  .workspace-skeleton-line + .workspace-skeleton-line { width: 51%; height: 10px; }
  .workspace-skeleton-row:nth-child(2) .workspace-skeleton-line { width: 61%; }
  .workspace-action-busy { position: relative; cursor: progress; }
  .workspace-action-busy > span:first-child { visibility: hidden; }
  .workspace-action-busy > span:last-child { position: absolute; inset: 0; display: grid; place-items: center; }
  .workspace-zone-status { margin: 5px 0 0; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); font-weight: 400; }
  .workspace-zone-status:empty { display: none; }
  .workspace-skeleton[aria-hidden] { pointer-events: none; }
`;

export function workspaceSkeletonMarkup() {
  return '<div class="workspace-skeleton" aria-hidden="true">' + Array.from({ length: 3 }, () =>
    '<div class="workspace-skeleton-row"><i class="workspace-skeleton-icon"></i><div><i class="workspace-skeleton-line" style="display:block"></i><i class="workspace-skeleton-line" style="display:block"></i></div></div>').join('') + '</div>';
}

export const workspaceFeedbackScript = String.raw`
  function workspaceLoading(host) {
    let skeleton;
    const timer = setTimeout(() => {
      skeleton = document.createElement('div');
      skeleton.innerHTML = ${JSON.stringify(workspaceSkeletonMarkup())};
      host.append(skeleton);
    }, 300);
    return () => { clearTimeout(timer); skeleton?.remove(); };
  }
  function workspaceButtonBusy(control, busy, label = '正在保存…') {
    control.disabled = busy;
    if (busy && !control.classList.contains('workspace-action-busy')) {
      const original = document.createElement('span'); original.textContent = control.textContent;
      const status = document.createElement('span'); status.textContent = label;
      control.replaceChildren(original, status); control.classList.add('workspace-action-busy');
      control.setAttribute('aria-label', label); control.setAttribute('aria-busy', 'true');
    } else if (!busy && control.classList.contains('workspace-action-busy')) {
      control.textContent = control.firstElementChild.textContent; control.classList.remove('workspace-action-busy');
      control.removeAttribute('aria-label'); control.removeAttribute('aria-busy');
    }
  }
  function workspaceTimeZone(input, id) {
    const list = document.createElement('datalist'); list.id = id;
    const status = document.createElement('small'); status.id = id + '-status'; status.className = 'workspace-zone-status';
    status.setAttribute('role', 'status'); input.setAttribute('list', id); input.setAttribute('aria-label', '时区'); input.setAttribute('aria-describedby', status.id);
    input.autocomplete = 'off'; input.parentElement.append(list, status);
    const zones = [...new Set(['UTC', input.value, ...Intl.supportedValuesOf('timeZone')])].filter(Boolean);
    const update = () => {
      const query = input.value.trim().toLowerCase();
      const matches = zones.filter(zone => zone.toLowerCase().includes(query));
      list.replaceChildren(...matches.map(zone => new Option(zone, zone)));
      status.textContent = matches.length ? '' : '没有匹配的时区，请搜索城市或 IANA 名称，例如 Shanghai。';
    };
    input.addEventListener('input', update); input.addEventListener('focus', update); update();
  }
  function workspaceSidebarControl(compact) {
    const root = document.getElementById('app'), panel = document.getElementById('sidebar');
    const trigger = document.getElementById('toggle'), dismiss = document.getElementById('sidebar-dismiss');
    const main = root.querySelector('main');
    let modal = false;
    const set = open => {
      const restore = modal;
      root.classList.toggle('sidebar-closed', !open); trigger.setAttribute('aria-expanded', String(open));
      modal = open && compact(); dismiss.hidden = !modal;
      if (main) main.inert = modal;
      if (modal) { panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); }
      else { panel.removeAttribute('role'); panel.removeAttribute('aria-modal'); }
      if (modal && !restore) panel.querySelector('button:not([hidden]),a:not([hidden])')?.focus();
      else if (restore && !modal) trigger.focus({ preventScroll: true });
    };
    document.getElementById('sidebar-close').addEventListener('click', () => set(false));
    dismiss.addEventListener('click', () => set(false));
    document.addEventListener('keydown', event => {
      if (!modal || document.querySelector('dialog:modal, [popover]:popover-open')) return;
      if (event.key === 'Escape') { event.preventDefault(); set(false); }
      else if (event.key === 'Tab') {
        const controls = [...panel.querySelectorAll('button:not(:disabled),a[href],input,select,[tabindex="0"]')]
          .filter(control => !control.hidden && control.getClientRects().length);
        if (!controls.length) return;
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    return set;
  }
`;
