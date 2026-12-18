import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, ChevronDown, Copy, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { connectLocalWorkbench, connectWorkbench, disconnected, needsConnection, openSettingsWorkspace, savedWorkbenchWorkspace, workbenchApi } from '@/lib/workbench';
import { message } from '@/lib/api';

export function connectionRequired(error: string) {
  return error === disconnected || error === needsConnection || error === '本机工作区连接已失效。';
}

export function WorkspaceReconnect({ onConnected }: { onConnected?: () => Promise<void> }) {
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showLink, setShowLink] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const desktop = !!window.kadaWorkbench;
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);
  async function copyCommand() {
    const command = 'npm run --silent harness -- workbench --workspace .';
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(command);
      else throw new Error('clipboard unavailable');
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = command;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      } catch { return; }
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  }
  async function connect() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (link.trim()) await connectWorkbench(link);
      else if (desktop || !(await connectLocalWorkbench(savedWorkbenchWorkspace()))) {
        await openSettingsWorkspace();
        await workbenchApi('/session');
      }
      setLink('');
      if (onConnected) await onConnected();
      else location.reload();
    } catch (failure) {
      const reason = message(failure);
      const reconnectError = connectionRequired(reason);
      setError(reconnectError ? '请使用 Kada 刚生成的工作台链接。' : reason);
      if (reconnectError && !desktop && !link.trim()) {
        setShowLink(true);
        requestAnimationFrame(() => linkInput.current?.focus());
      }
    } finally { setBusy(false); }
  }
  return <div className="workspace-reconnect-wrap"><section className="workspace-reconnect" aria-label="连接工作区">
    <div className="workspace-reconnect-head">
      <div className="workspace-reconnect-icon" aria-hidden="true"><FolderOpen size={20} /></div>
      <h2>重新连接工作区</h2>
      <p>{desktop ? '当前工作区连接已中断，点击下方按钮重新连接。' : '当前标签页会话已过期。可直接尝试重连，或粘贴新的工作台链接。'}</p>
    </div>
    {error && <div className="workspace-reconnect-alert" role="alert"><AlertCircle size={15} aria-hidden="true" /><span>{error}</span></div>}
    {!desktop && <details className="workspace-reconnect-disclosure" open={showLink} onToggle={event => setShowLink(event.currentTarget.open)}>
      <summary><span>使用新的工作台链接</span><ChevronDown size={15} aria-hidden="true" /></summary>
      <div className="workspace-reconnect-body">
        <p>在项目目录运行以下命令获取一次性链接（2 分钟内有效）：</p>
        <div className="workspace-reconnect-cmd"><code>npm run --silent harness -- workbench --workspace .</code><Button type="button" variant="ghost" size="sm" aria-label={copied ? '已复制' : '复制命令'} onClick={() => void copyCommand()}>{copied ? <Check size={15} /> : <Copy size={15} />}</Button></div>
        <Input ref={linkInput} type="password" aria-label="工作台链接" placeholder="粘贴本机工作台链接" autoComplete="off"
          disabled={busy} value={link} onChange={event => setLink(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) void connect(); }} />
        <input ref={fileInput} hidden type="file" accept=".txt,.json" aria-label="本机链接文件" onChange={async event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          setLink('');
          setError('');
          setBusy(true);
          try {
            if (file.size === 0 || file.size > 4096) throw new Error();
            setLink((await file.text()).trim());
          } catch { setError('无法读取链接，请选择 Kada 生成的 TXT 或 JSON 文件。'); }
          finally { setBusy(false); }
        }} />
        <div className="workspace-reconnect-file-row"><span>或导入本地链接文件</span><Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => fileInput.current?.click()}>选择链接文件</Button></div>
      </div>
    </details>}
    <Button className="workspace-reconnect-submit" data-primary="true" disabled={busy} onClick={() => void connect()}>{busy ? '连接中…' : '连接工作区'}</Button>
  </section></div>;
}
