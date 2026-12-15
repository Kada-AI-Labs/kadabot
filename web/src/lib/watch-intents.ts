// Port of the original Gmail/Calendar intent journals; see BATCH4-SOURCES.json.
import { useRef, useState } from 'react';
import { api, message } from './api';

export type WatchKind = 'gmailWatches' | 'calendarWatches';
type Action = 'save' | 'rule' | 'enabled' | 'renew' | 'stop';
type Intent = { confirmedId?: string; kind: Action; path: string; title: string; workspace: string; fingerprint: string; body: Record<string, unknown> & { requestId: string } };
type Journal = { version: 1; workspace?: string; pending: Intent | null; last: Intent | null; intents: Record<string, Intent> };
type Result = { id: string; revision: number; recorded?: boolean; enabled?: boolean; state?: string };
type Receipt = { kind?: string; requestId?: string; result: Result | null; operation?: { kind: string; watchId: string; state: string; problem?: string } };
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key, item]) => [key, canonical(item)]));
  return value;
}
function valid(value: unknown, workspace: string): value is Intent {
  if (!value || typeof value !== 'object' || !('workspace' in value) || value.workspace !== workspace || !('kind' in value) || !('path' in value) || typeof value.path !== 'string' || !('fingerprint' in value) || typeof value.fingerprint !== 'string' || !('title' in value) || typeof value.title !== 'string' || !('body' in value) || !value.body || typeof value.body !== 'object' || !('requestId' in value.body) || typeof value.body.requestId !== 'string' || !uuid.test(value.body.requestId)) return false;
  if ('confirmedId' in value && (typeof value.confirmedId !== 'string' ||
    (value.kind === 'rule' ? !/^(gmail|calendar)-watch-rule-[a-f0-9]{64}$/.test(value.confirmedId) :
      !uuid.test(value.confirmedId) || value.kind !== 'save' && value.path.split('/')[2] !== value.confirmedId))) return false;
  return value.kind === 'rule' ? value.path === '/rules' : value.kind === 'save' ? value.path === '/watches' : ['enabled', 'renew', 'stop'].includes(String(value.kind)) && new RegExp('^/watches/[a-f0-9-]{36}/' + String(value.kind) + '$').test(value.path);
}
function restore(raw: string | null, workspace: string): Journal {
  if (!raw) return { version: 1, workspace, pending: null, last: null, intents: {} };
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1 || 'workspace' in value && value.workspace !== workspace || !('intents' in value) || !value.intents || typeof value.intents !== 'object' || Array.isArray(value.intents) || !('pending' in value) || value.pending !== null && !valid(value.pending, workspace) || !('last' in value) || value.last !== null && !valid(value.last, workspace)) throw new Error('原待续记录不可读，已保留记录并停止新写入。');
  const intents: Record<string, Intent> = {};
  for (const [key, intent] of Object.entries(value.intents)) { if (!valid(intent, workspace) || key !== intent.fingerprint) throw new Error('原待续记录不可读，已保留记录并停止新写入。'); intents[key] = intent; }
  return { version: 1, ...('workspace' in value ? { workspace } : {}), pending: value.pending, last: value.last, intents };
}
export function useWatchIntents(kind: WatchKind, workspace: string, finished: (action: Action, id: string) => Promise<void>) {
  const key = `kada-${kind === 'gmailWatches' ? 'gmail' : 'calendar'}-watch-intent:${workspace}`;
  const [initial] = useState(() => { const raw = sessionStorage.getItem(key); try { return { raw, journal: restore(raw, workspace), error: '' }; } catch (error) { return { raw, journal: restore(null, workspace), error: message(error) }; } });
  const [journal, setJournal] = useState(initial.journal), [error, setError] = useState(initial.error), [status, setStatus] = useState(''), [busy, setBusy] = useState(false);
  const current = useRef(journal), stored = useRef(initial.raw), running = useRef(false), healthy = useRef(!initial.error);
  function persist(next: Journal) {
    if (!healthy.current) throw new Error('原待续记录不可用。');
    if (sessionStorage.getItem(key) !== stored.current) { healthy.current = false; throw new Error('此原浏览器记录已变化，保留输入并停止新写入。'); }
    const raw = JSON.stringify(next); sessionStorage.setItem(key, raw); stored.current = raw; current.current = next; setJournal(next);
  }
  async function receipt(intent: Intent) {
    const value = await api<Receipt>(kind, intent.kind === 'rule' ? 'rules/receipt' : 'operations/' + encodeURIComponent(intent.body.requestId), intent.kind === 'rule' ? 'POST' : 'GET', intent.kind === 'rule' ? intent.body : undefined);
    if (intent.kind === 'rule' && (value.kind !== 'rule' || value.requestId !== intent.body.requestId) || value.operation && (value.operation.kind !== intent.kind || intent.kind !== 'save' && value.operation.watchId !== intent.path.split('/')[2])) throw new Error('原回执身份不匹配，保留同一请求。');
    return value;
  }
  async function showSaved(intent: Intent, id: string) {
    await finished(intent.kind, id);
    const intents = { ...current.current.intents };
    if (intents[intent.fingerprint]?.body.requestId === intent.body.requestId) delete intents[intent.fingerprint];
    persist({ ...current.current, pending: null, last: intent, intents });
    setStatus(intent.title + '已保存。');
  }
  async function finish(intent: Intent, result: Result | null) {
    const correct = result && Number.isSafeInteger(result.revision) && (intent.kind === 'rule' ? result.recorded === true && result.revision === 1 && result.id.startsWith(kind === 'gmailWatches' ? 'gmail-watch-rule-' : 'calendar-watch-rule-') : uuid.test(result.id) && typeof result.enabled === 'boolean' && typeof result.state === 'string' && (intent.kind === 'save' ? result.revision === 1 : result.id === intent.path.split('/')[2] && typeof intent.body.revision === 'number' && result.revision === intent.body.revision + 1));
    if (!correct || !result || current.current.pending?.body.requestId !== intent.body.requestId) throw new Error('原结果身份或版本不匹配，不能清除另一请求。');
    const confirmed = { ...intent, confirmedId: result.id };
    const next = { ...current.current, pending: confirmed };
    // A validated receipt is final, even when storage or the state read fails.
    current.current = next;
    setJournal(next);
    persist(next);
    await showSaved(confirmed, result.id);
  }
  async function perform(intent: Intent, readOnly: boolean) {
    if (running.current || !healthy.current) return;
    running.current = true; setBusy(true); setError('');
    try {
      if (current.current.pending && current.current.pending.body.requestId !== intent.body.requestId) throw new Error('先处理待确认操作。');
      const confirmed = current.current.pending;
      if (confirmed?.confirmedId) {
        await showSaved(confirmed, confirmed.confirmedId);
        return;
      }
      persist({ ...current.current, pending: intent });
      if (readOnly) {
        const value = await receipt(intent);
        if (value.result) await finish(intent, value.result);
        else if (kind === 'gmailWatches' && value.operation?.state === 'failed') {
          const intents = { ...current.current.intents }; delete intents[intent.fingerprint]; persist({ ...current.current, pending: null, last: intent, intents }); setError(value.operation.problem || '原操作已被拒绝，原表单输入保留。');
        } else setStatus('尚无确认完成的原结果，保留同一请求；不要换编号重新登记。');
      } else {
        const value = await api<Result | Receipt>(kind, intent.path.slice(1), 'POST', intent.body);
        if (intent.kind === 'rule') { if (!('kind' in value) || value.kind !== 'rule' || !('requestId' in value) || value.requestId !== intent.body.requestId || !('result' in value)) throw new Error('原规则响应身份不同。'); await finish(intent, value.result); }
        else { if (!('id' in value)) throw new Error('原结果身份不同。'); await finish(intent, value); }
      }
    } catch (error) {
      setError(current.current.pending?.confirmedId
        ? '已保存，暂时无法显示最新记录。' + message(error)
        : message(error) + ' 原输入和编号已保留。');
    }
    finally { running.current = false; setBusy(false); }
  }
  async function mutate(action: Action, path: string, fields: Record<string, unknown>, title: string) {
    if (running.current || current.current.pending || !healthy.current) return;
    try {
      const fingerprint = JSON.stringify(canonical([workspace, action, path, fields]));
      let intent = current.current.intents[fingerprint];
      if (!intent) {
        if (Object.keys(current.current.intents).length >= 256) throw new Error('本浏览器待续历史已到上限，请先确认原记录。');
        intent = { kind: action, path, title, workspace, fingerprint, body: { ...fields, requestId: crypto.randomUUID() } };
        persist({ ...current.current, intents: { ...current.current.intents, [fingerprint]: intent } });
      }
      await perform(intent, false);
    } catch (error) { setError(message(error)); }
  }
  return { journal, error, status, busy, locked: busy || !healthy.current || Boolean(journal.pending), mutate,
    retry: () => journal.pending && perform(journal.pending, false), settle: () => journal.pending && perform(journal.pending, true),
    dismiss: () => { if (!running.current && journal.pending && !journal.pending.confirmedId) { try { persist({ ...current.current, last: journal.pending, pending: null }); setStatus('只结束本机等待；原输入、编号与未知远端效果保留。'); } catch (error) { setError(message(error)); } } },
  };
}
