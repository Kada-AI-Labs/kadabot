import { useRef, useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/sonner';
import { message } from '@/lib/api';
import { defaultProfile, profileLimits, tones, type CompanionProfile } from '../../../../src/companion-profile';
import { request } from './api';
import type { DirectoryPayload } from './types';
import './persona-editor.css';

export const toneLabels = { natural: '自然', concise: '简洁', warm: '温暖', thorough: '详尽' };
const examples = {
  natural: '每天早上 9 点，你想让我查什么？',
  concise: '每天 9 点查什么？',
  warm: '好呀，每天早上 9 点，你最想看到哪些消息？',
  thorough: '每天早上 9 点，你想跟踪哪个话题？比如行业新闻或竞品更新。',
};

export function PersonaEditor({ profile, onClose, onSaved }: {
  profile?: CompanionProfile;
  onClose: () => void;
  onSaved: (value: DirectoryPayload['preferences']) => void;
}) {
  const [draft, setDraft] = useState(profile ?? defaultProfile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const name = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  const reset = draft.name === defaultProfile.name &&
    !draft.address && !draft.notes && draft.tone === defaultProfile.tone;
  const edit = (change: Partial<CompanionProfile>) => {
    setDraft(previous => ({ ...previous, ...change }));
    setError('');
  };
  async function save() {
    if (pending.current) return;
    if (!draft.name.trim()) {
      setError('给助手取个名字。');
      name.current?.focus();
      return;
    }
    pending.current = true;
    setSaving(true);
    try {
      const result = await request<DirectoryPayload['preferences']>('/preferences', { profile: reset ? null : draft });
      onSaved(result);
      onClose();
      toast.success('人设已保存');
    } catch (failure) {
      setError(message(failure));
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }
  return <Dialog open onOpenChange={open => { if (!open && !pending.current) onClose(); }}>
    <DialogContent className="persona-editor" showCloseButton={false}>
      <div>
        <DialogTitle>编辑人设</DialogTitle>
        <DialogDescription>从下一条消息起，用于这个工作区的个人对话。</DialogDescription>
      </div>
      <form onSubmit={event => { event.preventDefault(); void save(); }}>
        <fieldset disabled={saving}>
          <div className="persona-names">
            <label>助手名字<Input ref={name} maxLength={profileLimits.name} value={draft.name}
              onChange={event => edit({ name: event.target.value })} autoComplete="off" /></label>
            <label>怎么称呼你<Input value={draft.address} placeholder="选填" maxLength={profileLimits.address}
              onChange={event => edit({ address: event.target.value })} autoComplete="off" /></label>
          </div>
          <fieldset className="persona-tone">
            <legend>说话风格</legend>
            <div>{tones.map(tone => <label key={tone}>
              <input className="sr-only" type="radio" name="tone" checked={draft.tone === tone} onChange={() => edit({ tone })} />
              <span>{toneLabels[tone]}</span>
            </label>)}</div>
          </fieldset>
          <p className="persona-example" aria-live="polite"><span>示例</span>{examples[draft.tone]}</p>
          <label>还有什么偏好？<Textarea value={draft.notes} rows={4} maxLength={profileLimits.notes}
            onChange={event => edit({ notes: event.target.value })}
            placeholder="比如，先给结论，遇到数字帮我核对来源。" /></label>
          <p className="persona-hint">这些内容会随对话发给模型，请勿填写密码或密钥。</p>
          {error && <p role="alert" className="error">{error}</p>}
          <footer>
            <Button type="button" variant="ghost" disabled={reset} onClick={() => edit(defaultProfile)}>恢复默认</Button>
            <Button type="button" variant="ghost" onClick={onClose}>取消</Button>
            <Button type="submit">{saving ? '保存中…' : '保存'}</Button>
          </footer>
        </fieldset>
      </form>
    </DialogContent>
  </Dialog>;
}
