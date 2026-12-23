// @vitest-environment jsdom
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Kada3DAvatarProps } from './Kada3DAvatar';

const mockState = vi.hoisted(() => ({
  webglSupported: true,
  fail3D: false,
  latestProps: null as Kada3DAvatarProps | null,
}));

vi.mock('./webgl-support', () => ({
  supportsWebGL: () => mockState.webglSupported,
}));

vi.mock('./Kada3DAvatar', () => ({
  default: function MockKada3DAvatar(props: Kada3DAvatarProps) {
    mockState.latestProps = props;
    useEffect(() => {
      if (mockState.fail3D) props.onError();
      else props.onReady();
    }, [props.onError, props.onReady]);
    return (
      <div
        className="native-companion-stage"
        data-testid="kada-3d-stage"
        data-mood={props.mood}
        data-poke-count={String(props.pokeCount)}
      />
    );
  },
}));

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
  mockState.webglSupported = true;
  mockState.fail3D = false;
  mockState.latestProps = null;
  document.documentElement.removeAttribute('data-reduce-motion');
  stubMatchMedia(false);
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
  it('maps task and UI states onto the 6 companion moods', () => {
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
  it('renders the 3D companion stage with state updates and happy poke interaction', async () => {
    await act(async () => {
      root.render(<CompanionAvatar name="Kada" state="working" interactive />);
    });
    const button = host.querySelector('button.native-companion-avatar') as HTMLButtonElement | null;
    const stage = host.querySelector('[data-testid="kada-3d-stage"]');
    expect(button).not.toBeNull();
    expect(button?.getAttribute('data-companion-state')).toBe('working');
    expect(button?.getAttribute('data-render-mode')).toBe('3d');
    expect(button?.getAttribute('data-3d-ready')).toBe('true');
    expect(stage?.getAttribute('data-mood')).toBe('working');
    expect(stage?.getAttribute('data-poke-count')).toBe('0');

    await act(async () => {
      button?.click();
    });
    expect(button?.getAttribute('data-companion-state')).toBe('happy');
    expect(host.querySelector('[data-testid="kada-3d-stage"]')?.getAttribute('data-mood')).toBe('happy');
    expect(host.querySelector('[data-testid="kada-3d-stage"]')?.getAttribute('data-poke-count')).toBe('1');
  });

  it('gracefully falls back to the static image when WebGL is unavailable', async () => {
    mockState.webglSupported = false;
    await act(async () => {
      root.render(<CompanionAvatar name="Kada" state="idle" />);
    });
    const avatar = host.querySelector('.native-companion-avatar');
    expect(avatar?.getAttribute('data-render-mode')).toBe('fallback');
    expect(avatar?.getAttribute('data-3d-ready')).toBe('false');
    expect(host.querySelector('[data-testid="kada-3d-stage"]')).toBeNull();
    expect(host.querySelector('img.native-companion-fallback')).not.toBeNull();
  });

  it('gracefully falls back to the static image when 3D initialization reports an error', async () => {
    mockState.fail3D = true;
    await act(async () => {
      root.render(<CompanionAvatar name="Kada" state="waiting" />);
    });
    const avatar = host.querySelector('.native-companion-avatar');
    expect(avatar?.getAttribute('data-render-mode')).toBe('fallback');
    expect(avatar?.getAttribute('data-3d-ready')).toBe('false');
    expect(host.querySelector('[data-testid="kada-3d-stage"]')).toBeNull();
    expect(host.querySelector('img.native-companion-fallback')).not.toBeNull();
  });

  it('respects prefers-reduced-motion by rendering only the static fallback', async () => {
    stubMatchMedia(true);
    await act(async () => {
      root.render(<CompanionAvatar name="Kada" state="idle" />);
    });
    const avatar = host.querySelector('.native-companion-avatar');
    expect(avatar?.getAttribute('data-render-mode')).toBe('fallback');
    expect(host.querySelector('[data-testid="kada-3d-stage"]')).toBeNull();
    expect(host.querySelector('img.native-companion-fallback')).not.toBeNull();
  });
});
