import { describe, expect, it, vi } from 'vitest';
import { fauxAssistantMessage, fauxText, fauxThinking, fauxToolCall } from '@earendil-works/pi-ai';
import { ROOT_CONVERSATION_ID, type EntryId, type SnapshotEvent } from '@earendil-works/pi-durable';
import { ChatEventDecoder, reduceChatEvent, reduceChatEvents, watchChatStream } from '../chat-stream';

const snapshot = (): SnapshotEvent => ({ type: 'snapshot', entries: [], tools: [], nestedTools: [], compactions: [], inbox: [], agent: {}, usage: { models: {}, tools: {} } });
const assistant = () => fauxAssistantMessage([fauxText('你'), fauxThinking('先'), fauxToolCall('bash', { command: 'echo ', rows: ['a'], nested: { text: 'x' } }, { id: 'call-1' })]);

describe('Pi event reducer', () => {
  it('appends blocks at their content index and arguments at nested object/array paths without mutating previous state', () => {
    const message = assistant(), initial = { ...snapshot(), generation: { attempt: 1, message } };
    const value = reduceChatEvent(initial, { type: 'message_update', usage: message.usage, changes: [
      { type: 'thinking_delta', contentIndex: 1, delta: '核对' }, { type: 'text_delta', contentIndex: 0, delta: '好' },
      { type: 'toolcall_delta', contentIndex: 2, path: ['command'], delta: 'done' },
      { type: 'toolcall_delta', contentIndex: 2, path: ['rows', 0], delta: 'b' },
      { type: 'toolcall_delta', contentIndex: 2, path: ['nested', 'text'], delta: 'y' },
      { type: 'toolcall_delta', contentIndex: 2, path: ['__proto__', 'polluted'], delta: 'yes' },
    ] });
    expect(value?.generation?.message?.content).toMatchObject([
      { type: 'text', text: '你好' }, { type: 'thinking', thinking: '先核对' },
      { type: 'toolCall', arguments: { command: 'echo done', rows: ['ab'], nested: { text: 'xy' } } },
    ]);
    expect(message.content[0]).toEqual(fauxText('你'));
    expect({}).not.toHaveProperty('polluted');
  });
  it('ignores out-of-order orphan deltas, de-duplicates committed entries, and replaces everything on overflow snapshot', () => {
    const message = assistant(), delta = { type: 'message_update' as const, usage: message.usage, changes: [{ type: 'text_delta' as const, contentIndex: 9, delta: 'stale' }] };
    expect(reduceChatEvent(undefined, delta)).toBeUndefined();
    const entry = { id: 3 as EntryId, conversationId: ROOT_CONVERSATION_ID, kind: 'pi.assistant', model: [message] };
    const state = reduceChatEvents(snapshot(), [{ type: 'message_start', message }, delta,
      { type: 'message_end', entry }, { type: 'entry_appended', entry }]);
    expect(state?.entries).toEqual([entry]);
    expect(state?.generation).toBeUndefined();
    expect(reduceChatEvent(state, snapshot())).toEqual(snapshot());
  });
  it('places late and duplicate commits in chronological order without changing an older snapshot', () => {
    const append = (id: number) => ({ type: 'entry_appended' as const, entry: {
      id: id as EntryId, conversationId: ROOT_CONVERSATION_ID, kind: 'pi.assistant', model: [assistant()],
    } });
    const early = reduceChatEvents(snapshot(), [append(3), append(7)]);
    const final = reduceChatEvents(early, [append(1), append(5), append(3), append(7), append(9)]);
    expect(early?.entries.map(row => row.id)).toEqual([3, 7]);
    expect(final?.entries.map(row => row.id)).toEqual([1, 3, 5, 7, 9]);
  });
  it('maintains tool output windows and never resurrects a finished tool on a late update', () => {
    let state = reduceChatEvents(snapshot(), [
      { type: 'tool_execution_start', toolCallId: 'call-1', toolName: 'bash', args: {} },
      { type: 'tool_execution_update', toolCallId: 'call-1', toolName: 'bash', output: { set: 'abcdef' } },
      { type: 'tool_execution_update', toolCallId: 'call-1', toolName: 'bash', output: { trimStart: 3, append: 'ghi' } },
    ]);
    expect(state?.tools[0]?.output).toBe('defghi');
    state = reduceChatEvents(state, [{ type: 'tool_execution_end', toolCallId: 'call-1', toolName: 'bash' },
      { type: 'tool_execution_update', toolCallId: 'call-1', toolName: 'bash', output: { append: '!' } }]);
    expect(state?.tools[0]?.status).toBe('done');
  });
  it('keeps the active generation when a user/system entry or an older assistant settles during it', () => {
    const message = assistant(), initial = { ...snapshot(), generation: { attempt: 1, message } };
    const user = { id: 4 as EntryId, conversationId: ROOT_CONVERSATION_ID, kind: 'pi.user', model: [{ role: 'user' as const, content: 'more context', timestamp: 100 }] };
    const state = reduceChatEvents(initial, [{ type: 'message_end', entry: user },
      { type: 'message_end', entry: { ...user, kind: 'pi.assistant', model: [fauxAssistantMessage('older', { timestamp: 1 })] } },
      { type: 'message_update', usage: message.usage, changes: [{ type: 'text_delta', contentIndex: 0, delta: '好' }] }]);
    expect(state?.generation?.message?.content[0]).toEqual(fauxText('你好'));
  });
});

it('frames split CRLF events, ignores heartbeat comments, and joins data lines', () => {
  const decoder = new ChatEventDecoder();
  expect(decoder.push(': heartbeat\r\nevent: events\r\ndata: [')).toEqual([]);
  expect(decoder.push('\r\ndata: ]\r\n\r')).toEqual([]);
  expect(decoder.push('\n')).toEqual(['[\n]']);
});

it('uses Bearer headers, reconnects with 1/2/4/8 second backoff, and requires snapshot before accepting deltas', async () => {
  vi.useFakeTimers();
  const controller = new AbortController(), calls: RequestInit[] = [], states: string[] = [], batches: unknown[] = [];
  const original = globalThis.fetch;
  let count = 0, token = 'scoped-token';
  const requests: string[] = [];
  globalThis.fetch = vi.fn(async (url, init) => {
    requests.push(String(url));
    calls.push(init!); count++;
    if (count === 2) token = 'renewed-token';
    if (count < 5) throw new Error('temporarily disconnected');
    return new Response(new ReadableStream({ start(output) {
      output.enqueue(new TextEncoder().encode('data: ' + JSON.stringify([snapshot()]) + '\n\n'));
      init?.signal?.addEventListener('abort', () => output.error(new DOMException('Aborted', 'AbortError')), { once: true });
    } }), { headers: { 'Content-Type': 'text/event-stream' } });
  });
  try {
    const watching = watchChatStream({ id: 'thread', from: 42, getToken: () => token, signal: controller.signal, onEvents: events => batches.push(events), onStatus: status => states.push(status) });
    await vi.advanceTimersByTimeAsync(1000 + 2000 + 4000 + 8000);
    expect(calls).toHaveLength(5);
    expect(requests).toEqual(Array(5).fill('/workbench/threads/thread/events?from=42'));
    expect(calls[0]?.headers).toMatchObject({ Authorization: 'Bearer scoped-token' });
    expect(calls.at(-1)?.headers).toMatchObject({ Authorization: 'Bearer renewed-token' });
    expect(states.at(-1)).toBe('healthy');
    expect(batches).toEqual([[snapshot()]]);
    controller.abort(); await watching;
  } finally { controller.abort(); globalThis.fetch = original; vi.useRealTimers(); }
});
