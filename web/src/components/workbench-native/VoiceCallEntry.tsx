// Opens Kada's existing scoped voice page; microphone, budget and call lifecycle stay there.
import { useRef, useState } from 'react';
import { Loader2, Phone, Settings2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { message } from '@/lib/api';
import { voiceCallLink } from './api';
import { NativeDialog } from './shared';
import type { DirectoryPayload, ThreadDetail } from './types';

export function VoiceCallEntry({ task, directory, disabled, onConfigure }: {
  task?: ThreadDetail;
  directory?: DirectoryPayload;
  disabled: boolean;
  onConfigure: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false), [opening, setOpening] = useState(false),
    [threadId, setThreadId] = useState('');
  const pending = useRef(false);
  const available = directory?.voiceCallAvailable === true;
  const threads = directory?.threads.filter(thread => !['closed', 'archived'].includes(thread.group)) ?? [];
  async function launch(id: string) {
    if (pending.current || disabled || !available) return;
    // Open synchronously so the browser keeps the user's popup activation.
    const callWindow = window.open('about:blank', '_blank', 'popup,width=520,height=820');
    if (!callWindow) {
      toast.error('请允许工作台打开通话窗口，然后再次点击电话。');
      return;
    }
    callWindow.opener = null;
    pending.current = true;
    setOpening(true);
    try {
      const url = await voiceCallLink(id);
      if (!callWindow.closed) callWindow.location.replace(url);
      setOpen(false);
    } catch (error) {
      callWindow.close();
      toast.error(message(error));
    } finally {
      pending.current = false;
      setOpening(false);
    }
  }
  return <>
    <Button
      variant="ghost" size="icon" className="native-companion-control"
      aria-label="发起语音通话" title={task?.archived ? '归档会话无法发起通话' : '语音通话'}
      data-testid="voice-call-entry" aria-busy={opening}
      disabled={disabled || !directory || opening || task?.archived}
      onClick={() => {
        if (available && task) return void launch(task.id);
        if (!task && threads.length && !threads.some(thread => thread.id === threadId)) {
          setThreadId(threads[0]!.id);
        }
        setOpen(true);
      }}
    >
      {opening ? <Loader2 className="animate-spin motion-reduce:animate-none" /> : <Phone />}
    </Button>
    <NativeDialog open={open} onOpenChange={value => { if (!opening) setOpen(value); }}
      title="语音通话" description={available ? '选择已有会话，确认对象与预算后开始通话。' : '先配置实时语音服务，再与助手通话。'}>
      <div className="native-call-intro"><Phone /><p>{available ? '语音会接回所选会话，已有记录和权限继续保留。' : '支持已接入的 OpenAI 或 Gemini 实时语音。'}</p></div>
      {!available ? <Button disabled={opening} onClick={() => {
        setOpen(false);
        void onConfigure().catch(error => toast.error(message(error)));
      }}><Settings2 />设置语音通话</Button> : threads.length ? <>
        <label className="native-field">通话会话
          <select aria-label="选择通话会话" value={threadId} disabled={opening} onChange={event => setThreadId(event.target.value)}>
            <option value="">选择一个会话</option>
            {threads.map(thread => <option key={thread.id} value={thread.id}>{thread.title}</option>)}
          </select>
        </label>
        <Button disabled={opening || !threads.some(thread => thread.id === threadId)} onClick={() => void launch(threadId)}>
          {opening ? <Loader2 className="animate-spin" /> : <Phone />}打开通话
        </Button>
      </> : <p className="text-sm text-muted-foreground">先开始一个聊天，再从右上角发起通话。</p>}
    </NativeDialog>
  </>;
}
