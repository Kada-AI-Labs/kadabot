import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useBlocker, useLocation, useNavigate } from 'react-router-dom';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { routes } from '@/lib/api';
import { openSettingsWorkspace, takeSurfaceTicket, workbenchApi } from '@/lib/workbench';
import * as workboard from './workboard-surface.js';
import type { SurfaceController, SurfaceGuard, SurfaceOptions } from './surface-types';

export function useWorkboard() {
  const host = useRef<HTMLDivElement>(null), controller = useRef<SurfaceController | undefined>(undefined);
  const location = useLocation(), navigate = useNavigate();
  const [disconnected, setDisconnected] = useState(false);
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
    element.innerHTML = workboard.markup; // Build-time markup from trusted, pinned local source; API text is escaped by the original renderer.
    const internalLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]'); if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.origin);
      if (url.origin === window.location.origin && !url.hash && (['/workbench', '/workboard'].includes(url.pathname) || Object.values(routes).some(route => route.path === url.pathname))) { event.preventDefault(); navigate(url.pathname + url.search); }
    };
    element.addEventListener('click', internalLink);
    const options: SurfaceOptions = {
      ticket: takeSurfaceTicket('/workboard'),
      workbenchLink: async signal => {
        await openSettingsWorkspace();
        return workbenchApi('/links/workboard', {}, signal);
      },
      onDisconnect: () => { if (active) setDisconnected(true); },
      navigate: (target, replace = false) => { if (active) navigate(target, { replace }); },
      guard: next => { if (active) setGuard(previous => previous.dirty === next.dirty && previous.busy === next.busy ? previous : next); },
    };
    controller.current = workboard.mount(element, options);
    // React detaches this host. Retain its private nodes until aborted callbacks settle.
    return () => { active = false; element.removeEventListener('click', internalLink); controller.current?.destroy(); controller.current = undefined; };
  }, [navigate]);
  useEffect(() => { controller.current?.navigate(location.search); }, [location.search]);
  return { host, disconnected, guardDialog: <AlertDialog open={blocker.state === 'blocked' && !guard.busy} onOpenChange={open => { if (!open && blocker.state === 'blocked') blocker.reset(); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>放弃未保存修改？</AlertDialogTitle><AlertDialogDescription>离开后，未保存的任务修改将丢失。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>继续编辑</AlertDialogCancel><AlertDialogAction onClick={() => { if (blocker.state === 'blocked') blocker.proceed(); }}>放弃并离开</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog> };
}
