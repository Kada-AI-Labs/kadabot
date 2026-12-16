// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CompanionAvatar, resolveCompanionMood } from './shared';
import type { ThreadDetail } from './types';

function makeTask(overrides: Partial<ThreadDetail> = {}): ThreadDetail {
  return {
    id: 'task-1',
    title: 'Test',
    status: 'completed',
    workspace: '/tmp',
    archived: false,
    executionMode: 'direct',
    needsResume: false,
    brief: null,
    question: null,
    questionHistory: [],
    reason: null,
    messages: [],
    activity: [],
    before: null,
    budget: { estimatedCostUsd: 0, costLimit: null, priceKnown: false, totalTokens: 0 },
    progress: { steps: [], tools: [] },
    control: 'active',
    delivery: null,
    approvals: [],
    workQueue: null,
    files: [],
    followUp: null,
    ...overrides,
  };
}

function stubMatchMedia(reducedMotion: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  stubMatchMedia(false);
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  host.remove();
  vi.restoreAllMocks();
});

describe('resolveCompanionMood', () => {
  it('maps task and UI states onto the 6 companion video moods', () => {
    expect(resolveCompanionMood({})).toBe('idle');
    expect(resolveCompanionMood({ happy: true })).toBe('happy');
    expect(resolveCompanionMood({ error: true })).toBe('error');
    expect(resolveCompanionMood({ task: makeTask({ status: 'failed' }) })).toBe('error');
    expect(resolveCompanionMood({ task: makeTask({ status: 'waiting_user' }) })).toBe('waiting');
    expect(resolveCompanionMood({ task: makeTask({ status: 'running' }) })).toBe('working');
    expect(resolveCompanionMood({ task: makeTask({ streamRunning: true }) })).toBe('working');
    expect(resolveCompanionMood({ task: makeTask({ archived: true }) })).toBe('sleep');
    expect(resolveCompanionMood({ task: makeTask({ status: 'paused' }) })).toBe('sleep');
  });
});

describe('CompanionAvatar', () => {
  it('plays the state-matched companion mp4 and switches to happy on poke', async () => {
    await act(async () => {
      root.render(<CompanionAvatar name="Kada" state="working" interactive />);
    });
    const button = host.querySelector('button.native-companion-avatar') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    expect(button?.getAttribute('data-companion-state')).toBe('working');
    expect(host.querySelector('video.native-companion-video')?.getAttribute('src')).toBe(
      '/workbench/companion/working.mp4',
    );

    await act(async () => {
      button?.click();
    });
    expect(button?.getAttribute('data-companion-state')).toBe('happy');
    expect(host.querySelector('video.native-companion-video')?.getAttribute('src')).toBe(
      '/workbench/companion/happy.mp4',
    );
  });

  it('respects prefers-reduced-motion by rendering only the static fallback', async () => {
    stubMatchMedia(true);
    await act(async () => {
      root.render(<CompanionAvatar name="Kada" state="idle" />);
    });
    expect(host.querySelector('video')).toBeNull();
    expect(host.querySelector('img.native-companion-fallback')).not.toBeNull();
  });
});
