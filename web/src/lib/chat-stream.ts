import type { AgentEvent, EntryRecord, JsonObject, SnapshotEvent, ToolSlot } from '@earendil-works/pi-durable';
import type { AssistantMessage } from '@earendil-works/pi-ai';

export type ChatStreamState = SnapshotEvent;
export type StreamStatus = 'connecting' | 'healthy' | 'reconnecting';

function appendArgument(value: unknown, path: readonly (string | number)[], delta: string): unknown {
  if (!path.length) return typeof value === 'string' ? value + delta : delta;
  const [key, ...rest] = path;
  if (key === undefined || ['__proto__', 'constructor', 'prototype'].includes(String(key))) return value;
  if (typeof key === 'number') {
    const next: unknown[] = Array.isArray(value) ? [...value] : [];
    next[key] = appendArgument(next[key], rest, delta);
    return next;
  }
  const next = value && typeof value === 'object' && !Array.isArray(value) ? { ...value } : {};
  return { ...next, [key]: appendArgument(Reflect.get(next, key), rest, delta) };
}

function appendEntry(entries: readonly EntryRecord[], entry: EntryRecord) {
  const last = entries.at(-1);
  if (!last || entry.id > last.id) return [...entries, entry];
  if (last.id === entry.id) return entries;
  let lo = 0, hi = entries.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (entries[mid]!.id < entry.id) lo = mid + 1;
    else hi = mid;
  }
  return entries[lo]?.id === entry.id ? entries : entries.toSpliced(lo, 0, entry);
}

/** Pi commits are ordered; late/orphan deltas never create a phantom message. */
export function reduceChatEvent(state: ChatStreamState | undefined, event: AgentEvent): ChatStreamState | undefined {
  if (event.type === 'snapshot') return event;
  if (!state) return state;
  switch (event.type) {
    case 'message_start':
      return event.message.role === 'assistant'
        ? { ...state, generation: { attempt: state.generation?.attempt ?? 1, message: event.message } } : state;
    case 'message_update': {
      let message = state.generation?.message;
      for (const change of event.changes) {
        if (change.type === 'message') { message = change.message; continue; }
        if (!message) continue;
        const content = [...message.content];
        const block = content[change.contentIndex];
        if ('block' in change) content[change.contentIndex] = change.block;
        else if (change.type === 'text_delta' && block?.type === 'text')
          content[change.contentIndex] = { ...block, text: block.text + change.delta };
        else if (change.type === 'thinking_delta' && block?.type === 'thinking')
          content[change.contentIndex] = { ...block, thinking: block.thinking + change.delta };
        else if (change.type === 'toolcall_delta' && block?.type === 'toolCall' && change.path.length)
          content[change.contentIndex] = { ...block, arguments: appendArgument(block.arguments, change.path, change.delta) as JsonObject };
        message = { ...message, content, usage: event.usage };
      }
      return message ? { ...state, generation: { attempt: state.generation?.attempt ?? 1, message } } : state;
    }
    case 'message_end': {
      const settled = event.entry.model?.some(message => message.role === 'assistant' && message.timestamp === state.generation?.message?.timestamp);
      return { ...state, entries: appendEntry(state.entries, event.entry), generation: settled ? undefined : state.generation };
    }
    case 'entry_appended':
      return { ...state, entries: appendEntry(state.entries, event.entry) };
    case 'run_start': return { ...state, run: { inputs: event.inputs } };
    case 'run_end': return { ...state, run: undefined, generation: undefined, tools: [], nestedTools: [] };
    case 'tool_execution_start':
    case 'tool_execution_update':
    case 'tool_execution_end': {
      const update = (slot: ToolSlot): ToolSlot => {
        if (event.type === 'tool_execution_start') return { ...slot, status: 'running' };
        if (event.type === 'tool_execution_end') return { ...slot, status: 'done', entry: event.entry?.id };
        const output = event.output;
        return { ...slot,
          ...(output ? { output: 'set' in output ? output.set : (slot.output ?? '').slice(output.trimStart ?? 0) + (output.append ?? '') } : {}),
          ...(event.details === undefined ? {} : { details: event.details }),
          ...(event.diagnostics === undefined ? {} : { diagnostics: [...event.diagnostics] }),
        };
      };
      const tools = [...state.tools];
      const nestedTools = [...state.nestedTools];
      if (event.parentToolCallId) {
        const index = nestedTools.findIndex(slot => slot.callId === event.toolCallId);
        if (index >= 0) nestedTools[index] = { ...nestedTools[index]!, ...update(nestedTools[index]!) };
        else if (event.type === 'tool_execution_start' && event.taskId && event.parentTaskId)
          nestedTools.push({ callId: event.toolCallId, name: event.toolName, status: 'running', taskId: event.taskId,
            parentCallId: event.parentToolCallId, parentTaskId: event.parentTaskId, arguments: event.args });
      } else {
        const index = tools.findIndex(slot => slot.callId === event.toolCallId);
        if (index >= 0) tools[index] = update(tools[index]!);
        else if (event.type === 'tool_execution_start') tools.push({ callId: event.toolCallId, name: event.toolName, status: 'running', taskId: event.taskId });
      }
      return { ...state, tools, nestedTools, ...(event.type === 'tool_execution_end' && event.entry ? { entries: appendEntry(state.entries, event.entry) } : {}) };
    }
    case 'inbox_update': return { ...state, inbox: event.items };
    case 'agent_changed': return { ...state, agent: event.agent };
    case 'usage_changed': return { ...state, usage: event.usage };
    case 'auto_retry_start': return { ...state, generation: { attempt: event.attempt, retry: { at: event.at, error: event.errorMessage } } };
    case 'auto_retry_end': return { ...state, generation: { attempt: event.attempt } };
    case 'deferred_poll': return { ...state, generation: { attempt: state.generation?.attempt ?? 1, deferred: { pollAt: event.pollAt } } };
    default: return state;
  }
}

export function reduceChatEvents(state: ChatStreamState | undefined, events: readonly AgentEvent[]) {
  return events.reduce(reduceChatEvent, state);
}

/** Incremental SSE framing handles split UTF-8, CRLF, comments and multi-line data. */
export class ChatEventDecoder {
  private buffer = '';
  private data: string[] = [];
  push(text: string): string[] {
    this.buffer += text;
    const messages: string[] = [];
    let newline: number;
    while ((newline = this.buffer.indexOf('\n')) >= 0) {
      const line = this.buffer.slice(0, newline).replace(/\r$/, '');
      this.buffer = this.buffer.slice(newline + 1);
      if (!line) {
        if (this.data.length) messages.push(this.data.join('\n'));
        this.data = [];
      } else if (line.startsWith('data:')) this.data.push(line.slice(5).replace(/^ /, ''));
    }
    return messages;
  }
}

const eventTypes = new Set(['snapshot', 'message_start', 'message_update', 'message_end', 'entry_appended', 'run_start', 'run_end', 'turn_start', 'turn_end', 'tool_execution_start', 'tool_execution_update', 'tool_execution_end', 'inbox_update', 'submission', 'auto_retry_start', 'auto_retry_end', 'deferred_poll', 'agent_changed', 'usage_changed', 'task_failed', 'compaction_start', 'compaction_end']);
function parseEvents(text: string): AgentEvent[] {
  const value: unknown = JSON.parse(text);
  if (!Array.isArray(value) || value.some(event => !event || typeof event !== 'object' || !eventTypes.has(event.type)))
    throw new Error('无效的会话事件');
  return value as AgentEvent[];
}

const wait = (ms: number, signal: AbortSignal) => new Promise<void>(resolve => {
  const finish = () => { clearTimeout(timer); signal.removeEventListener('abort', finish); resolve(); };
  const timer = setTimeout(finish, ms);
  signal.addEventListener('abort', finish, { once: true });
  if (signal.aborted) finish();
});

/** Every connection starts from Pi's atomic snapshot; there is no client replay cursor. */
export async function watchChatStream({ id, from, getToken, signal, onEvents, onStatus }: {
  from?: number;
  id: string; getToken: () => string | null; signal: AbortSignal;
  onEvents: (events: readonly AgentEvent[]) => void;
  onStatus: (status: StreamStatus) => void;
}): Promise<void> {
  let retry = 1000;
  onStatus('connecting');
  while (!signal.aborted) {
    const connection = new AbortController();
    const abort = () => connection.abort();
    signal.addEventListener('abort', abort, { once: true });
    let staleTimer: ReturnType<typeof setTimeout> | undefined;
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    try {
      staleTimer = setTimeout(abort, 35_000);
      const token = getToken();
      const range = from === undefined ? '' : '?from=' + from;
      const response = await fetch('/workbench/threads/' + encodeURIComponent(id) + '/events' + range, {
        headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), Accept: 'text/event-stream' }, credentials: 'omit',
        redirect: 'error', cache: 'no-store', signal: connection.signal,
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/event-stream') || !response.body)
        throw new Error('会话连接暂不可用');
      reader = response.body.getReader();
      const utf8 = new TextDecoder(), decoder = new ChatEventDecoder();
      let snapshot = false;
      while (!signal.aborted) {
        clearTimeout(staleTimer);
        staleTimer = setTimeout(abort, 35_000);
        const chunk = await reader.read();
        if (chunk.done) throw new Error('会话连接已结束');
        for (const payload of decoder.push(utf8.decode(chunk.value, { stream: true }))) {
          const events = parseEvents(payload);
          if (!snapshot && events[0]?.type !== 'snapshot') throw new Error('缺少会话快照');
          onEvents(events);
          if (!snapshot) { snapshot = true; retry = 1000; onStatus('healthy'); }
        }
      }
    } catch {
      if (signal.aborted) return;
      onStatus('reconnecting');
    } finally {
      clearTimeout(staleTimer);
      connection.abort();
      await reader?.cancel().catch(() => undefined);
      signal.removeEventListener('abort', abort);
    }
    await wait(retry, signal);
    retry = Math.min(retry * 2, 8000);
  }
}

export type { AssistantMessage };
