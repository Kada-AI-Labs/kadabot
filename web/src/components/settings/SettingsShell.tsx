import { createContext, Suspense, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useBlocker, useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle, openCommandPalette } from '@/components/shell/ProductShell';
import { ArrowLeft, ChevronLeft, ChevronRight, PanelLeft, X } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { hubOf, searchSettings, settingsAccessNotice, settingsHome, settingsPanels, settingsPath, type Panel } from './directory';
import { SettingsHelp } from './SettingsHelp';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { routes } from '@/lib/api';
import { openWorkbenchSession } from '@/lib/workbench';
import { AppearancePage } from './AppearancePage';
import { WorkspaceReconnect } from '@/components/WorkspaceReconnect';
import './settings-surface.css';
import './preferences.css';

type Guard = { dirty: boolean; busy: boolean };
const Context = createContext<{
  compact: boolean;
  setGuard: (guard: Guard) => void;
  setProject: (project: string) => void;
  allowLeave: (discard?: boolean) => boolean;
  confirmLeave: (action: () => void, discard?: boolean) => void;
} | null>(null);
export function useSettings() {
  const context = useContext(Context);
  if (!context) throw new Error('Settings pages require SettingsShell.');
  return context;
}
export function useUnsavedChanges(dirty: boolean, busy: boolean) {
  const { setGuard } = useSettings();
  useEffect(() => { setGuard({ dirty, busy }); return () => setGuard({ dirty: false, busy: false }); }, [dirty, busy, setGuard]);
}
export function useProject(project: string | undefined) {
  const { setProject } = useSettings();
  useEffect(() => { if (project) setProject(project); }, [project, setProject]);
}

export function SettingsShell() {
  const location = useLocation(), navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const lastPanel = useRef<Panel['key'] | null>(null);
  const listTop = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const directory = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLElement>(null);
  const home = location.pathname === '/workbench';
  const panel = home ? new URLSearchParams(location.search).get('panel') : null;
  const requested = settingsPanels.find(item => item.key === panel)?.key;
  const [connecting, setConnecting] = useState(home);
  const [notice, setNotice] = useState('');
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 900px)').matches);
  const directoryOnly = compact && home && !requested;
  useEffect(() => {
    const media = matchMedia('(max-width: 900px)');
    const update = () => setCompact(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!home) return;
    let live = true;
    setConnecting(true);
    void openWorkbenchSession().then(() => {
      if (!live) return;
      setNotice('');
      if (requested && requested !== 'appearance') {
        const reason = settingsAccessNotice(requested);
        if (reason) setNotice(reason);
        else navigate(settingsPath(requested), { replace: true });
      }
    }).catch(() => { if (live) setNotice('连接工作区后可管理项目设置。'); })
      .finally(() => { if (live) setConnecting(false); });
    return () => { live = false; };
  }, [home, requested, navigate]);
  const [project, setProject] = useState('');
  const [guard, setGuard] = useState<Guard>({ dirty: false, busy: false });
  const [pendingLeave, setPendingLeave] = useState<{ action: () => void; discard: boolean }>();
  const guardRef = useRef(guard);
  guardRef.current = guard;
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    currentLocation.pathname !== nextLocation.pathname && (guardRef.current.dirty || guardRef.current.busy));
  useEffect(() => {
    if (guard.busy || blocker.state === 'blocked') setPendingLeave(undefined);
    if (guard.busy && blocker.state === 'blocked') blocker.reset();
  }, [blocker, guard.busy]);
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => { if (guardRef.current.dirty || guardRef.current.busy) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', handler); return () => window.removeEventListener('beforeunload', handler);
  }, []);
  const active = Object.entries(routes).find(([, route]) => route.path === location.pathname);
  const activePanel = (active?.[0] ?? 'appearance') as Panel['key'];
  const activeHub = hubOf(activePanel);
  const title = directoryOnly ? '设置' : settingsPanels.find(panel => panel.key === activePanel)?.label ?? active?.[1]?.title ?? '设置';
  useEffect(() => {
    document.title = title + ' · Kada';
    scroller.current?.scrollTo(0, 0);
    const list = directory.current;
    if (!list) return;
    if (directoryOnly && location.state?.focusSettingsSearch) {
      input.current?.focus();
      input.current?.select();
      lastPanel.current = null;
    } else if (directoryOnly && lastPanel.current) {
      const previous = list.querySelector<HTMLAnchorElement>('[data-panel="' + lastPanel.current + '"]')
        ?? list.querySelector<HTMLAnchorElement>('[data-panel="' + hubOf(lastPanel.current) + '"]');
      list.scrollTop = listTop.current;
      (previous ?? input.current)?.focus({ preventScroll: true });
      previous?.scrollIntoView({ block: 'nearest' });
      lastPanel.current = null;
    } else if (!directoryOnly) {
      lastPanel.current = activePanel;
      if (compact) scroller.current?.focus({ preventScroll: true });
      else list.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
    }
  }, [activePanel, compact, location.pathname, location.state, title, directoryOnly]);
  useEffect(() => {
    let focusFrame: number | undefined;
    const search = (event: KeyboardEvent) => {
      if (event.isComposing || event.defaultPrevented ||
          document.querySelector('[role="dialog"],[role="alertdialog"]')) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        if (compact && !directoryOnly) {
          navigate(settingsHome, { state: { focusSettingsSearch: true } });
          return;
        }
        setCollapsed(false);
        if (focusFrame !== undefined) cancelAnimationFrame(focusFrame);
        focusFrame = requestAnimationFrame(() => {
          focusFrame = undefined;
          input.current?.focus();
          input.current?.select();
        });
      }
    };
    window.addEventListener('keydown', search);
    return () => {
      window.removeEventListener('keydown', search);
      if (focusFrame !== undefined) cancelAnimationFrame(focusFrame);
    };
  }, [compact, directoryOnly, navigate, location.key]);
  const allowLeave = (discard = false) => {
    if (guard.busy || guard.dirty && !window.confirm('要放弃更改并离开吗？')) return false;
    if (discard) { guardRef.current = { dirty: false, busy: false }; setGuard(guardRef.current); }
    return true;
  };
  const confirmLeave = (action: () => void, discard = false) => {
    if (guardRef.current.busy) return;
    if (guardRef.current.dirty) setPendingLeave({ action, discard });
    else action();
  };
  function discardChanges() {
    if (guardRef.current.busy) return;
    if (blocker.state === 'blocked') return blocker.proceed();
    if (!pendingLeave) return;
    setPendingLeave(undefined);
    if (pendingLeave.discard) {
      guardRef.current = { dirty: false, busy: false };
      setGuard(guardRef.current);
    }
    pendingLeave.action();
  }
  const context = useMemo(() => ({ compact, setGuard, setProject, allowLeave, confirmLeave }), [compact, guard]);
  const term = query.trim().toLowerCase();
  const groups = searchSettings(query);
  useEffect(() => {
    if (term) directory.current?.scrollTo(0, 0);
    else directory.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }, [term]);
  function clearSearch() {
    setQuery('');
    setNotice('');
    input.current?.focus();
  }
  function onDirectoryKey(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'Escape') {
      if (query) { event.preventDefault(); clearSearch(); }
      return;
    }
    const links = Array.from(directory.current?.querySelectorAll<HTMLAnchorElement>('a[data-panel]') ?? []);
    if (!links.length) return;
    if (event.target === input.current && event.key === 'Enter' && term) {
      event.preventDefault();
      links[0]?.click();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const index = links.indexOf(event.target as HTMLAnchorElement);
    if (index === 0 && event.key === 'ArrowUp') { input.current?.focus(); return; }
    const next = event.key === 'ArrowUp' ? (index < 0 ? links.length - 1 : index - 1) : Math.min(links.length - 1, index + 1);
    links[next]?.focus();
  }
  const owner = activePanel === 'dailyBudget';
  const utilities = <>
    <span className="project-pill" title={owner ? '本机所有者 · 账户级预算' : project}>
      {owner ? '本机所有者' : project.split(/[\\/]/).filter(Boolean).at(-1) || '当前项目'}
    </span>
    <Button variant="ghost" size="icon" aria-label="搜索页面与会话" title="搜索页面与会话" onClick={openCommandPalette}><KadaIcon name="search" size={17} /></Button>
    <ThemeToggle />
    <SettingsHelp key={activePanel} panel={activePanel} title={title} />
  </>;
  const toggle = !compact && <Button variant="ghost" size="icon" className="directory-toggle"
    aria-expanded={!collapsed} aria-controls="settings-directory"
    title={collapsed ? '展开设置目录' : '收起设置目录'} aria-label={collapsed ? '展开设置目录' : '收起设置目录'}
    onClick={() => setCollapsed(value => !value)}><PanelLeft /></Button>;
  return <Context.Provider value={context}><div className="settings-app" data-collapsed={!compact && collapsed} data-directory-only={directoryOnly}>
    <aside id="settings-directory" className="settings-directory" aria-labelledby="settings-directory-title" onKeyDown={onDirectoryKey}>
      <div className="directory-heading">
        <span className={compact ? undefined : 'sr-only'} id="settings-directory-title">设置</span>
        <Link to="/workbench" className="directory-back"><ArrowLeft aria-hidden="true" />返回工作台</Link>
        {toggle}
      </div>
      <div className="directory-search">
        <ListSearchInput query={query} setQuery={setQuery} inputRef={input} label="搜索设置" placeholder="搜索设置" />
        {!compact && !query && <kbd aria-hidden="true">{/Mac/.test(navigator.platform) ? '⌘F' : 'Ctrl F'}</kbd>}
        {query && <Button variant="ghost" size="icon" aria-label="清除搜索" title="清除搜索" onClick={clearSearch}><X /></Button>}
      </div>
      <nav ref={directory} className="directory-scroll" aria-label="设置目录">
        {term && groups.length > 0 && <span role="status" className="sr-only">{groups[0]?.panels.length} 项匹配</span>}
        {groups.map(group => <section key={group.title}>
          {group.title && <h2>{group.title}</h2>}
          {group.panels.map(({ key, label, hubLabel }) =>
            <Link key={key} to={settingsPath(key)} data-panel={key}
              aria-current={!directoryOnly && (term ? activePanel : activeHub) === key ? 'page' : undefined}
              onClick={event => {
                const reason = settingsAccessNotice(key, home && connecting);
                setNotice(reason);
                if (reason) { event.preventDefault(); return; }
                listTop.current = directory.current?.scrollTop ?? 0;
              }}>
              <KadaIcon name={key} size={compact ? 18 : 16} monochrome />
              <span>{label}{hubLabel && <small>{hubLabel}</small>}</span>
              {compact && <ChevronRight aria-hidden="true" />}
            </Link>)}
        </section>)}
        {!groups.length && <div className="directory-empty">
          <p role="status">没有匹配的设置</p>
          <Button variant="ghost" onClick={clearSearch}>清除搜索</Button>
        </div>}
      </nav>
      {notice && <p className="directory-notice" role="status">{notice}</p>}
      {!compact && <footer className="directory-footer">{utilities}</footer>}
    </aside>
    <div className="settings-main">
      {collapsed && toggle}
      {compact && !directoryOnly && <header className="topbar">
        <Link to={settingsHome} className="preferences-back"><ChevronLeft />设置</Link>
        <span className="topbar-spacer" />
        {utilities}
      </header>}
      <main className="page-scroll" ref={scroller} aria-label={title} tabIndex={-1}>
        <div className="route-view" key={location.pathname}>
          <Suspense fallback={<div className="settings-page" role="status">正在打开…</div>}>
            {home ? <>
              <AppearancePage notice={compact ? notice : ''} />
              {notice && !connecting && !sessionStorage.getItem('kada.workbench') && <WorkspaceReconnect />}
            </> : <Outlet context={activePanel} />}
          </Suspense>
        </div>
      </main>
    </div>
    <AlertDialog open={!guard.busy && (blocker.state === 'blocked' || !!pendingLeave)} onOpenChange={open => {
      if (open) return;
      setPendingLeave(undefined);
      if (blocker.state === 'blocked') blocker.reset();
    }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>要放弃更改吗？</AlertDialogTitle>
          <AlertDialogDescription>离开此页后，未保存的更改将丢失。</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost">继续编辑</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={discardChanges}>放弃更改</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div></Context.Provider>;
}
