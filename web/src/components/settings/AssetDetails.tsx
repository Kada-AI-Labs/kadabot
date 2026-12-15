import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { api } from '@/lib/api';
import type { AssetController, AssetEditorModule } from '@/lib/assets';
import { CopyActionButton } from './SettingsPrimitives';
import { useUnsavedChanges } from './SettingsShell';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import './asset-editors.css';

type Props = { kind: 'templates' | 'pages' | 'organizations' | 'computers' | 'cloudComputers'; module: AssetEditorModule; state: unknown; selected: string; controller: RefObject<AssetController | undefined>; refresh: () => Promise<unknown>; onSelected: (id: string) => void; onMode: (editing: boolean) => void; onBusy: (busy: boolean) => void; onPrimary: (primary: boolean) => void; report: (text: string, error?: boolean) => void };
/** React owns lists, authorization, navigation and dialogs; each mature editor owns this DOM only. */
export function AssetDetails(props: Props) {
  const host = useRef<HTMLDivElement>(null), current = useRef(props);
  const [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false);
  const [copies, setCopies] = useState<{ text: string; target: HTMLElement }[]>([]);
  const [confirmation, setConfirmation] = useState<{ title: string; description: string; variant: 'default' | 'destructive'; resolve: (value: boolean) => void }>();
  const confirmRef = useRef(confirmation); confirmRef.current = confirmation; current.current = props;
  useUnsavedChanges(dirty, busy);
  useEffect(() => {
    const root = host.current; if (!root) return;
    const lifetime = new AbortController(), baselines = new WeakMap<HTMLFormElement, string>(), edited = new Set<HTMLFormElement>(); let alive = true;
    const snapshot = (form: HTMLFormElement) => JSON.stringify([...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input,select,textarea')].filter(field => !('readOnly' in field && field.readOnly)).map(field => [field.name || field.id, field.type === 'checkbox' && 'checked' in field ? field.checked : field.value]));
    root.innerHTML = props.module.markup;
    const copy = (text: string, target: HTMLElement) => { if (alive) setCopies(values => values.some(value => value.target === target && value.text === text) ? values : [...values.filter(value => root.contains(value.target) && value.target !== target), { text, target }]); };
    const instance = props.module.mount(root, { state: current.current.state,
      request: (path, method = 'GET', body) => api(props.kind, path.replace(/^\//, ''), method, body, AbortSignal.any([lifetime.signal, AbortSignal.timeout(props.kind === 'cloudComputers' ? path.includes('/recovery/') ? 190000 : path.endsWith('/viewer-link') || path.endsWith('/inventory') ? 100000 : 60000 : props.kind === 'computers' ? 45000 : 35000)])),
      refresh: () => current.current.refresh(), selected: id => { if (alive) current.current.onSelected(id); }, mode: editing => { if (alive) current.current.onMode(editing); },
      busy: value => { if (alive) { setBusy(value); current.current.onBusy(value); } }, report: (text, error) => { if (alive) current.current.report(text, error); },
      confirm: (title, description, variant = 'destructive') => alive ? new Promise(resolve => setConfirmation({ title, description, variant, resolve })) : Promise.resolve(false), copy,
    });
    props.controller.current = instance;
    const inspect = () => {
      if (!alive) return;
      for (const form of root.querySelectorAll('form')) if (!baselines.has(form)) baselines.set(form, snapshot(form));
      setDirty(instance.dirty ? instance.dirty() : [...edited].some(form => root.contains(form) && snapshot(form) !== baselines.get(form)));
      const candidates = [...root.querySelectorAll<HTMLButtonElement>('button.primary')].filter(button => button.dataset.variant !== 'destructive' && !button.closest('details:not([open]),[hidden]') && button.getBoundingClientRect().width > 0 && button.getBoundingClientRect().height > 0);
      const primary = candidates.find(button => button.type === 'submit') ?? candidates[0];
      for (const button of root.querySelectorAll('button.primary')) { if (button === primary) { if (button.getAttribute('data-primary') !== 'true') button.setAttribute('data-primary', 'true'); } else if (button.hasAttribute('data-primary')) button.removeAttribute('data-primary'); }
      current.current.onPrimary(Boolean(primary));
      for (const input of root.querySelectorAll<HTMLInputElement>('input[readonly]')) if (input.value.startsWith('/join ') && !input.dataset.copy) {
        input.dataset.copy = 'true'; const target = document.createElement('span'); target.className = 'editor-copy'; input.parentElement?.append(target); copy(input.value, target);
      }
      if (props.kind === 'computers' || props.kind === 'cloudComputers') for (const block of root.querySelectorAll<HTMLPreElement>('pre')) if (!block.dataset.copy) {
        block.dataset.copy = 'true'; const target = document.createElement('span'); target.className = 'editor-copy'; block.after(target); copy(block.textContent || '', target);
      }
    };
    const editedInput = (event: Event) => { if (event.target instanceof Element) { const form = event.target.closest('form'); if (form) edited.add(form); } inspect(); };
    root.addEventListener('input', editedInput); root.addEventListener('change', editedInput);
    const observer = new MutationObserver(inspect); observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open', 'data-primary', 'data-variant'] });
    inspect();
    return () => { alive = false; observer.disconnect(); lifetime.abort(); instance.destroy(); root.removeEventListener('input', editedInput); root.removeEventListener('change', editedInput); confirmRef.current?.resolve(false); props.controller.current = undefined; };
  }, [props.kind, props.module, props.controller]);
  useEffect(() => { props.controller.current?.update(props.state); }, [props.state, props.controller]);
  return <><div className="asset-host" data-asset={props.kind}><div className={`settings-content ${props.kind === 'pages' ? 'pages-content' : props.kind === 'templates' ? 'template-settings' : props.kind === 'computers' ? 'computer-content' : props.kind === 'cloudComputers' ? 'cloud-content' : 'org-page'}`} ref={host} /></div>
    {copies.filter(value => value.target.isConnected).map((value, index) => createPortal(<CopyActionButton text={value.text} copyLabel={props.kind === 'organizations' ? '复制邀请' : props.kind === 'computers' || props.kind === 'cloudComputers' ? '复制记录' : '复制分享链接'} />, value.target, String(index)))}
    <AlertDialog open={Boolean(confirmation)} onOpenChange={open => { if (!open) { confirmation?.resolve(false); setConfirmation(undefined); } }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{confirmation?.title}</AlertDialogTitle><AlertDialogDescription>{confirmation?.description}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel variant="ghost">取消</AlertDialogCancel><AlertDialogAction variant={confirmation?.variant} onClick={() => { confirmation?.resolve(true); setConfirmation(undefined); }}>确认</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </>;
}
