// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { fauxAssistantMessage, fauxText, fauxThinking, fauxToolCall } from '@earendil-works/pi-ai';
import { ROOT_CONVERSATION_ID, type EntryId } from '@earendil-works/pi-durable';
import { createThreadProjector } from '@/lib/chat-stream-view';
import { buildChatTimeline, prepareChatRows } from '@/lib/chat-transcript';
import type { ChatStreamState } from '@/lib/chat-stream';
import { ChatTranscript } from './ChatTranscript';
import type { ThreadDetail } from './types';

function conversation() {
  const detail: ThreadDetail = {
    id: 'local', title: '分析', status: 'running', workspace: 'local', archived: false,
    executionMode: 'direct', needsResume: false, brief: null, question: null, questionHistory: [], reason: null,
    messages: [{ sequence: 1, role: 'user', text: '看这份资料', timestamp: 100 }], activity: [], before: null,
    budget: { estimatedCostUsd: 0, costLimit: null, priceKnown: true, totalTokens: 0 },
    progress: { steps: [], tools: [] }, control: 'active', delivery: null, approvals: [], workQueue: null,
    files: [], followUp: null,
  };
  const state: ChatStreamState = {
    type: 'snapshot', tools: [], nestedTools: [], compactions: [], inbox: [], agent: {}, usage: { models: {}, tools: {} },
    entries: [{ id: 2 as EntryId, conversationId: ROOT_CONVERSATION_ID, kind: 'pi.assistant',
      model: [fauxAssistantMessage([
        fauxToolCall('read', { path: 'notes.md' }, { id: 'read-1' }),
        fauxToolCall('read', { path: 'summary.md' }, { id: 'read-2' }),
      ], { stopReason: 'toolUse', timestamp: 200 })] }],
  };
  const project = createThreadProjector();
  return (output: string, body: string) => project(detail, {
    ...state, tools: [
      { callId: 'read-1', name: 'read', status: 'running', output },
      { callId: 'read-2', name: 'read', status: 'running', output: 'second ' + output },
    ],
    generation: { attempt: 1, message: fauxAssistantMessage([fauxThinking('思考'), fauxText(body)], { timestamp: 300 }) },
  });
}

afterEach(() => { vi.unstubAllGlobals(); });

it('matches a complete timeline on successive simultaneous tool and text updates without mutating older frames', () => {
  const frame = conversation();
  const first = frame('A', '第一句');
  const rows = buildChatTimeline(first.messages, first.streamTools!.base, [], true);
  const project = prepareChatRows(rows, row => row);
  const render = (view: ThreadDetail) => project(view.streamTools?.updates, view.messages.at(-1),
    view.activity.slice(view.streamPrefix!.activity.length));
  const initial = render(first);
  const next = frame('AB', '第一句。第二句');
  expect(render(next)).toEqual(buildChatTimeline(next.messages, next.activity, [], true));
  expect(initial).toEqual(buildChatTimeline(first.messages, first.activity, [], true));
  expect(project()).toEqual(rows);
});

it('keeps an expanded live tool on its original message when both output and answer advance', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const frame = conversation();
  const quote = vi.fn();
  const update = async (task: ThreadDetail) => act(async () => {
    root.render(<ChatTranscript task={task} assistantName="Kada" onQuote={quote} loadingOlder={false}
      onLoadOlder={async () => {}}>{null}</ChatTranscript>);
  });
  const click = async (selector: string) => {
    const button = host.querySelector<HTMLButtonElement>(selector);
    expect(button).not.toBeNull();
    await act(async () => { button!.click(); });
  };
  try {
    await update(frame('第一步', '开始核对'));
    await click('[data-testid="turn-activity-trigger"]');
    const outputs = () => Array.from(host.querySelectorAll('[data-testid="tool-output"]'), el => el.textContent);
    expect(outputs()).toEqual(['第一步', 'second 第一步']);
    await click('.native-step-trigger');
    expect(outputs()).toEqual(['second 第一步']);
    await update(frame('第一步完成', '核对完成'));
    expect(outputs()).toEqual(['second 第一步完成']);
    expect(host.textContent).toContain('核对完成');
    expect(host.textContent).not.toContain('开始核对');
    expect(host.querySelectorAll('[data-testid="turn-activity-trigger"]')).toHaveLength(1);
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
