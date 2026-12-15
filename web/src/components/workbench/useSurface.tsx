import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useBlocker, useLocation, useNavigate } from 'react-router-dom';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { exchangeScopedLink, queueOpeningTicket, routes, type BearerRouteKey } from '@/lib/api';
import { takeSurfaceTicket, workbenchApi } from '@/lib/workbench';
import { openCommandPalette } from '@/components/shell/ProductShell';
import type { SurfaceController, SurfaceGuard, SurfaceOptions } from './surface-types';

export type SurfaceModule = { markup: string; mount: (host: HTMLElement, options: SurfaceOptions) => SurfaceController };
const settingKey = (key: string): key is BearerRouteKey => Object.hasOwn(routes, key) && key !== 'modelLogin';
export function useSurface(module: SurfaceModule, path: '/workbench' | '/workboard') {
  const host = useRef<HTMLDivElement>(null), controller = useRef<SurfaceController | undefined>(undefined);
  const location = useLocation(), navigate = useNavigate();
  const [guard, setGuard] = useState<SurfaceGuard>({ dirty: false, busy: false });
  const guardRef = useRef(guard); guardRef.current = guard;
  const blocker = useBlocker(({ currentLocation, nextLocation }) => currentLocation.pathname !== nextLocation.pathname && (guardRef.current.dirty || guardRef.current.busy));
  useEffect(() => { if (guard.busy && blocker.state === 'blocked') blocker.reset(); }, [guard.busy, blocker]);
  useEffect(() => {
    const listener = (event: BeforeUnloadEvent) => { if (guardRef.current.dirty || guardRef.current.busy) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', listener); return () => window.removeEventListener('beforeunload', listener);
  }, []);
  useLayoutEffect(() => {
    const element = host.current; if (!element) return;
    let active = true;
    const lifetime = new AbortController();
    element.innerHTML = module.markup; // Build-time markup from trusted, pinned local source; API text is escaped by the original renderer.
    const internalLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]'); if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.origin);
      if (url.origin === window.location.origin && !url.hash && (['/workbench', '/workboard'].includes(url.pathname) || Object.values(routes).some(route => route.path === url.pathname))) { event.preventDefault(); navigate(url.pathname + url.search); }
    };
    element.addEventListener('click', internalLink);
    const options: SurfaceOptions = {
      ticket: takeSurfaceTicket(path), command: openCommandPalette,
      navigate: (target, replace = false) => { if (active) navigate(target, { replace }); },
      guard: next => { if (active) setGuard(previous => previous.dirty === next.dirty && previous.busy === next.busy ? previous : next); },
      async openLink(key) {
        const result = await workbenchApi<{ url: string }>('/links/' + key, {}, lifetime.signal);
        if (!active) return;
        const url = new URL(result.url, window.location.origin);
        if (url.origin !== window.location.origin || !url.hash) throw new Error('请从原项目重新打开入口。');
        if (key === 'workboard') {
          if (url.pathname !== '/workboard') throw new Error('工作看板链接已变化。');
          const response = await fetch('/workboard/session', { method: 'POST', credentials: 'omit', redirect: 'error', signal: lifetime.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket: url.hash.slice(1) }) });
          const session = await response.json(); if (!response.ok) throw new Error(session.error || '请重新打开工作看板。');
          if (!active) return;
          sessionStorage.setItem('kada-workboard-session', session.token);
          navigate('/workboard' + url.search); return;
        }
        if (settingKey(key)) { await exchangeScopedLink(key, result.url); if (active) navigate(routes[key].path); return; }
        if (key === 'modelLogin' && url.pathname === routes.modelLogin.path) { sessionStorage.removeItem(routes.modelLogin.storage); queueOpeningTicket(key, url.hash.slice(1)); navigate(routes.modelLogin.path); return; }
        throw new Error('当前入口尚未接入工作台导航。');
      },
    };
    controller.current = module.mount(element, options);
    // React detaches this host. Retain its private nodes until aborted callbacks settle.
    return () => { active = false; lifetime.abort(); element.removeEventListener('click', internalLink); controller.current?.destroy(); controller.current = undefined; };
  }, [module, path, navigate]);
  useEffect(() => { controller.current?.navigate(location.search); }, [location.search]);
  return { host, guardDialog: <AlertDialog open={blocker.state === 'blocked' && !guard.busy} onOpenChange={open => { if (!open && blocker.state === 'blocked') blocker.reset(); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>放弃未保存修改？</AlertDialogTitle><AlertDialogDescription>离开后，尚未发送的消息或未保存的表单将丢失。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>继续编辑</AlertDialogCancel><AlertDialogAction onClick={() => { if (blocker.state === 'blocked') blocker.proceed(); }}>放弃并离开</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog> };
}
