import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { toast } from '@/components/ui/sonner';
import { SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { ApiError, loginApi, message } from '@/lib/api';

type Model = { id: string; name: string };
export type CustomProvider = { id: string; name: string; baseUrl: string; hasKey: boolean; models: Model[] };
const splitIds = (value: string) => [...new Set(value.split(/[,\n，]/).map(id => id.trim()).filter(Boolean))];
function validBaseUrl(value: string) {
  if (!/^https?:\/\/[^/\s]/i.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch { return false; }
}

export function CustomProviderDialog({ initial, onClose, onSave, onExpired }: {
  initial?: CustomProvider; onClose: () => void; onSave: (provider: CustomProvider) => void; onExpired: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [baseUrl, setBaseUrl] = useState(initial?.baseUrl ?? '');
  const [text, setText] = useState(initial?.models.map(m => m.id).join('\n') ?? '');
  const [found, setFound] = useState<Model[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'discover' | 'save'>();
  const nameField = useRef<HTMLInputElement>(null);
  const urlField = useRef<HTMLInputElement>(null);
  const modelsField = useRef<HTMLTextAreaElement>(null);
  const key = useRef<HTMLInputElement>(null);
  const ids = splitIds(text);
  const retains = initial?.hasKey && initial.baseUrl === baseUrl.trim().replace(/\/+$/, '');
  async function submit(action: 'discover' | 'save') {
    if (busy) return;
    if (action === 'save' && !name.trim()) {
      setError('请先填写接口名称。');
      nameField.current?.focus();
      return;
    }
    if (!validBaseUrl(baseUrl.trim())) {
      setError('请填写有效的接口地址（需以 http:// 或 https:// 开头）。');
      urlField.current?.focus();
      return;
    }
    if (action === 'save' && !ids.length) {
      setError('请至少输入或勾选一个模型 ID。');
      modelsField.current?.focus();
      return;
    }
    setBusy(action);
    setError('');
    const connection = { baseUrl: baseUrl.trim(), apiKey: key.current?.value.trim() || undefined };
    try {
      if (action === 'discover') {
        const result = await loginApi<{ models: Model[] }>('custom-providers/discover', { id: initial?.id, ...connection });
        setFound(result.models);
        if (!result.models.length) setError('未返回模型，请手动填写模型 ID。');
      } else {
        const models = ids.map(id => initial?.models.find(m => m.id === id) ?? { id, name: id });
        const { provider } = await loginApi<{ provider: CustomProvider }>(initial ? 'custom-providers/' + initial.id : 'custom-providers',
          { ...connection, name, models }, initial ? 'PUT' : 'POST');
        onSave(provider);
      }
    } catch (err) {
      toast.error(message(err));
      if (err instanceof ApiError && err.status === 401) onExpired();
      else setError(message(err));
    } finally { setBusy(undefined); }
  }
  return <SettingsSlideDrawer open onOpenChange={open => { if (!open && !busy) onClose(); }}
    title={initial ? '编辑自定义接口' : '添加自定义接口'} footer={<div className="ml-auto flex items-center gap-2">
      <Button variant="ghost" disabled={!!busy} onClick={onClose}>取消</Button>
      <Button data-primary="true" type="submit" form="custom-provider" disabled={!!busy}>
        {busy === 'save' ? '正在保存…' : '保存并连接'}
      </Button>
    </div>}>
    <form id="custom-provider" className="binding-fields model-fields" autoComplete="off" noValidate
      onChange={() => setError('')} onSubmit={event => { event.preventDefault(); void submit('save'); }}>
      <p className="caption">支持 OpenAI 兼容接口，包括 One API、New API 和本地 Ollama。</p>
      <div><label htmlFor="custom-name">名称</label>
        <Input id="custom-name" ref={nameField} data-drawer-focus required maxLength={128} disabled={!!busy} value={name}
          placeholder="中转 API 或本地 Ollama" onChange={e => setName(e.target.value)} /></div>
      <div><label htmlFor="custom-url">接口地址 Base URL</label>
        <Input id="custom-url" ref={urlField} required type="url" maxLength={2048} disabled={!!busy} value={baseUrl}
          placeholder="https://api.openai.com/v1" onChange={e => { setBaseUrl(e.target.value); setFound([]); }} />
        <small className="caption">本机示例 http://127.0.0.1:11434/v1</small></div>
      <div><label htmlFor="custom-key">API 密钥</label>
        <InputRevealLabelsProvider show="显示密钥" hide="隐藏密钥">
          <Input id="custom-key" ref={key} type="password" autoComplete="off" spellCheck={false} maxLength={8192}
            disabled={!!busy} placeholder={retains ? '留空保留原密钥' : '本机免密服务可留空'} />
        </InputRevealLabelsProvider>
        <small className="caption">密钥仅在本机加密保存。{initial?.hasKey && !retains && '更改地址后请重新输入密钥。'}</small></div>
      <div>
        <div className="flex items-center justify-between gap-2"><label htmlFor="custom-models">模型 ID</label>
          <Button variant="outline" type="button" disabled={!!busy} onClick={() => void submit('discover')}>
            {busy === 'discover' ? '正在获取…' : '获取模型列表'}
          </Button>
        </div>
        <textarea id="custom-models" ref={modelsField} data-slot="textarea" rows={2} required value={text} disabled={!!busy} spellCheck={false}
          onChange={e => setText(e.target.value)} placeholder="手动输入模型 ID，用逗号或换行分隔" />
        {!!found.length && !ids.length && <p role="status" className="caption">已获取 {found.length} 个模型，请勾选要启用的模型，或在上方手动输入。</p>}
        {!!found.length && <div role="group" aria-label="可选模型" className="model-choices">
          {found.map(({ id }) => <label key={id}><input type="checkbox" disabled={!!busy} checked={ids.includes(id)}
            onChange={e => setText((e.target.checked ? [...ids, id] : ids.filter(item => item !== id)).join('\n'))} />{id}</label>)}
        </div>}
      </div>
      {error && <p role="alert" className="error">{error}</p>}
    </form>
  </SettingsSlideDrawer>;
}
