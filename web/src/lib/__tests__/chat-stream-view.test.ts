import { expect, it } from 'vitest';
import { fauxAssistantMessage, fauxText, fauxThinking, fauxToolCall } from '@earendil-works/pi-ai';
import { ROOT_CONVERSATION_ID, type EntryId } from '@earendil-works/pi-durable';
import type { ThreadDetail } from '../../components/workbench-native/types';
import { createThreadProjector, retainPartialReply, streamedThread } from '../chat-stream-view';
import type { ChatStreamState } from '../chat-stream';

const detail = (): ThreadDetail => ({ id: 'thread', title: '会话', status: 'running', workspace: 'project', archived: false,
  executionMode: 'direct', needsResume: false, brief: null, question: null, questionHistory: [], reason: null,
  messages: [{ sequence: 10, role: 'user', text: 'hello', timestamp: 100 }], activity: [], before: 10,
  budget: { estimatedCostUsd: 0, costLimit: null, priceKnown: true, totalTokens: 0 }, progress: { steps: [], tools: [] },
  control: 'active', delivery: null, approvals: [], workQueue: null, files: [], followUp: null });
const snapshot = (): ChatStreamState => ({ type: 'snapshot', entries: [], tools: [], nestedTools: [], compactions: [], inbox: [], agent: {}, usage: { models: {}, tools: {} } });
const entry = (id: number, model: NonNullable<ChatStreamState['entries'][number]['model']>, kind = 'pi.assistant') => ({ id: id as EntryId, conversationId: ROOT_CONVERSATION_ID, kind, model });

it('preserves the loaded history boundary when Pi sends its complete atomic snapshot', () => {
  const state = { ...snapshot(), entries: [entry(2, [fauxAssistantMessage('old answer')]), entry(12, [fauxAssistantMessage('new answer')])] };
  expect(streamedThread(detail(), state).messages.map(message => message.text)).toEqual(['hello', 'new answer']);
  expect(streamedThread(detail(), state).before).toBe(10);
});
it('keeps the partial message timestamp as it settles and replaces it with its original committed sequence', () => {
  const message = fauxAssistantMessage([fauxThinking('核对'), fauxText('逐段内容')], { timestamp: 200 });
  const partial = streamedThread(detail(), { ...snapshot(), generation: { attempt: 1, message } });
  expect(partial.messages.at(-1)).toMatchObject({ text: '逐段内容', timestamp: 200, streaming: true });
  const settled = streamedThread(detail(), { ...snapshot(), entries: [entry(20, [message])] });
  expect(settled.messages.at(-1)).toMatchObject({ sequence: 20, timestamp: 200 });
  expect(settled.messages.at(-1)?.streaming).toBeUndefined();
});
it('joins retained running and completed output to its original tool call', () => {
  const call = fauxAssistantMessage(fauxToolCall('bash', { command: 'echo output' }, { id: 'call-1' }), { stopReason: 'toolUse' });
  const state = { ...snapshot(), entries: [entry(11, [call]), entry(12, [{ role: 'toolResult', toolCallId: 'call-1', toolName: 'bash',
    content: [{ type: 'text', text: 'completed output' }], isError: false, timestamp: 200 }], 'pi.toolResult')] };
  expect(streamedThread(detail(), state).activity[0]).toMatchObject({ kind: 'tool', output: 'completed output', running: false });
  expect(streamedThread(detail(), { ...state, tools: [{ callId: 'call-1', name: 'bash', status: 'running', output: 'live output' }] }).activity[0])
    .toMatchObject({ output: 'live output', running: true });
});

it('updates text, thinking, tool output and history independently without leaking across snapshots', () => {
  const project = createThreadProjector();
  const original = detail();
  const tool = fauxAssistantMessage(fauxToolCall('read', { path: 'file' }, { id: 'a' }), { stopReason: 'toolUse' });
  const state = { ...snapshot(), entries: [entry(2, [fauxAssistantMessage('old')]), entry(11, [tool])] };
  const live = (text: string) => ({ ...state, generation: { attempt: 1,
    message: fauxAssistantMessage([fauxThinking(text), fauxText(text)], { timestamp: 111 }) } });
  const a = project(original, live('a'));
  const b = project(original, live('ab'));
  expect(a.messages.at(-1)?.text).toBe('a');
  expect(b.messages.at(-1)?.text).toBe('ab');
  expect(b.activity.map(row => row.text)).toEqual([JSON.stringify({ path: 'file' }, null, 2), 'ab']);
  expect(project(original, { ...state, tools: [{ callId: 'a', name: 'read', status: 'running', output: 'working' }] })
    .activity[0]).toMatchObject({ output: 'working', running: true });
  expect(project({ ...original, before: null }, state).messages[0]?.text).toBe('old');
  expect(project(original, snapshot()).activity).toEqual([]);
  expect(project({ ...original, id: 'next', messages: [] }, snapshot()).messages).toEqual([]);
});

it('holds only unfinished text while reconnecting and yields to a polled reply or newer input', () => {
  const original = detail();
  const partial = fauxAssistantMessage([fauxThinking('working'), fauxText('partial')], { timestamp: 200 });
  const reconnecting = retainPartialReply(original, partial);
  expect(reconnecting.messages.map(row => row.text)).toEqual(['hello', 'partial']);
  expect(reconnecting.activity).toEqual([]);
  expect(reconnecting.streamRunning).toBeUndefined();
  expect(reconnecting.messages.at(-1)?.streaming).toBe(true);
  expect(original.messages).toHaveLength(1);
  const polled = { ...original, messages: original.messages.concat({ role: 'assistant', text: 'final', timestamp: 200, sequence: 12 }) };
  expect(retainPartialReply(polled, partial).messages.map(row => row.text)).toEqual(['hello', 'final']);
  const next = { ...original, messages: original.messages.concat({ role: 'user', text: 'next', timestamp: 201, sequence: 13 }) };
  expect(retainPartialReply(next, partial).messages.map(row => row.text)).toEqual(['hello', 'next']);
  expect(retainPartialReply({ ...original, archived: true }, partial).messages).toEqual(original.messages);
});

it('orders a large snapshot without spreading the whole archive into a function call', () => {
  const entries = Array.from({ length: 140000 }, (_, i) => entry(i + 1, [], 'metadata'));
  const live = streamedThread(detail(), { ...snapshot(), entries,
    generation: { attempt: 1, message: fauxAssistantMessage('new') } });
  expect(live.messages.at(-1)).toMatchObject({ sequence: 140001, text: 'new' });
});
