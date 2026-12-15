import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '@/components/ui/command';
import { settingsAccessNotice, settingsPanels, settingsPath } from '@/components/settings/directory';
import { workbenchApi } from '@/lib/workbench';
import { productDestinations } from './ProductRail';

export default function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const [threads, setThreads] = useState<{ id: string; title: string }[]>([]), [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    setNotice('');
    if (!open || !sessionStorage.getItem('kada.workbench')) return;
    const controller = new AbortController();
    void workbenchApi<{ threads: { id: string; title: string }[] }>('/threads', undefined, controller.signal).then(value => { setThreads(value.threads); setError(''); }).catch(error => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : '会话暂时无法读取。'); });
    return () => controller.abort();
  }, [open]);
  function go(path: string) { onOpenChange(false); navigate(path); }
  return <CommandDialog open={open} onOpenChange={onOpenChange} title="跳转到…" description="搜索会话、工作台页面或设置。" className="command-palette"><Command><CommandInput aria-label="搜索页面与会话" placeholder="搜索页面、设置或会话…" onValueChange={() => setNotice('')} /><CommandList><CommandEmpty>没有匹配的页面或会话</CommandEmpty>
    <CommandGroup heading="工作台">{productDestinations.map(item =>
      <CommandItem key={item.path} value={item.label + ' ' + item.view} onSelect={() => go(item.path)}>
        <KadaIcon name={item.view} />{item.label}
      </CommandItem>)}</CommandGroup><CommandSeparator />
    <CommandGroup heading="设置">{settingsPanels.map(({ key, label, keywords, hubLabel }) =>
      <CommandItem key={key} value={label + ' ' + key + ' ' + settingsPath(key)} keywords={[keywords]} onSelect={() => {
        const reason = settingsAccessNotice(key);
        if (reason) setNotice(reason);
        else go(settingsPath(key));
      }}>
        <KadaIcon name={key} />{label}{hubLabel && <small>{hubLabel}</small>}
      </CommandItem>)}</CommandGroup>
    {threads.length > 0 && <><CommandSeparator /><CommandGroup heading="最近会话">{threads.map(thread =>
      <CommandItem key={thread.id} value={thread.title + ' ' + thread.id} onSelect={() => go('/workbench?thread=' + encodeURIComponent(thread.id))}>
        <KadaIcon name="new" />{thread.title}
      </CommandItem>)}</CommandGroup></>}
  </CommandList>{(notice || error) && <p role="status" className="caption command-status">{notice || error}</p>}<footer className="command-footer"><span>↑ ↓ 选择</span><span>↵ 打开 · Esc 关闭</span></footer></Command></CommandDialog>;
}
