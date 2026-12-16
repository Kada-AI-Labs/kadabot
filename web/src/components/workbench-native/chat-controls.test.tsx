// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApprovalCard, RunControlBar } from './ChatInlineCards';
import type { ApprovalItem, ThreadDetail } from './types';

const task: ThreadDetail = {
  id: 'chat', title: '报价', workspace: '/example', status: 'answered',
  executionMode: 'direct', control: 'active', archived: false, needsResume: false,
  question: null, questionHistory: [], brief: null, delivery: null, reason: null,
  messages: [], activity: [], before: null, progress: { steps: [], tools: [] },
  approvals: [], files: [], followUp: null, workQueue: null,
  budget: { totalTokens: 80021, priceKnown: true, estimatedCostUsd: 0.41, costLimit: 1 },
};

let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it('keeps a finished chat quiet but exposes a required budget recovery', async () => {
  const run = vi.fn(async () => {});
  for (const status of ['answered', 'completed']) {
    await act(async () => root.render(<RunControlBar task={{ ...task, status }} act={run} />));
    expect(host.textContent).toBe('');
  }
  await act(async () => root.render(<RunControlBar task={{ ...task, needsResume: true }} act={run} />));
  expect(host.textContent).toContain('恢复额度');
  expect(host.textContent).not.toMatch(/tokens|\$0\.41/);
  expect(run).not.toHaveBeenCalled();
  await act(async () => host.querySelector('button')!.click());
  expect(run).toHaveBeenCalledWith('resume', {});
});

it('shows a distinct failure and keeps pause and cancel actions available', async () => {
  const run = vi.fn(async () => {});
  await act(async () => root.render(<RunControlBar task={{ ...task, status: 'failed', reason: '文件不存在' }} act={run} />));
  expect(host.textContent).toContain('文件不存在');
  await act(async () => root.render(<RunControlBar task={{ ...task, status: 'running' }} act={run} />));
  expect(host.textContent).toContain('暂停');
  expect(host.textContent).toContain('取消任务');
  expect(run).not.toHaveBeenCalled();
});

it.each([['批准', 'allow'], ['拒绝', 'deny']])('keeps %s explicit in direct mode and sends only the displayed digest', async (label, decision) => {
  const run = vi.fn(async () => {});
  const approval: ApprovalItem = {
    id: '27', status: 'pending', connection: 'demo', tool: 'create_event',
    arguments: { title: '采购复盘' }, digest: 'original-digest', expiresAt: Date.now() + 60000,
  };
  await act(async () => root.render(<ApprovalCard task={task} approval={approval} act={run} />));
  expect(host.textContent).toContain('采购复盘');
  expect(run).not.toHaveBeenCalled();
  await act(async () => [...host.querySelectorAll('button')].find(b => b.textContent === label)!.click());
  expect(run).toHaveBeenCalledExactlyOnceWith('approvals/27/' + decision, { digest: approval.digest });
  await act(async () => root.render(<ApprovalCard task={{ ...task, archived: true }} approval={approval} act={run} />));
  expect([...host.querySelectorAll('button')].every(button => button.disabled)).toBe(true);
});
