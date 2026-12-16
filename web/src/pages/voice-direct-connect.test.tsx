// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ChannelsHubPage from './ChannelsHubPage';

vi.mock('@/components/settings/SettingsShell', () => ({
  useSettings: () => ({ allowLeave: () => true }), useProject: vi.fn(),
}));

let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  sessionStorage.setItem('kada-channels-hub-session', 'scoped-channel-session');
  root = createRoot(document.body.appendChild(document.createElement('div')));
});
afterEach(async () => {
  await act(async () => root.unmount());
  sessionStorage.clear();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

const empty = { configured: false, credentialSource: 'none', hasLocalCredential: false, source: null };
const local = { configured: true, credentialSource: 'local', hasLocalCredential: true, source: 'local' };
async function render(call: object = empty, failOnce = false) {
  const requests: [string, Record<string, unknown>][] = [];
  const state = { workspace: '/project', devices: [], remoteWeb: empty, nativeMobile: empty,
    realtimeVoice: call, voiceNotes: empty as object,
    ...Object.fromEntries(['feishu', 'dingtalk', 'wecom', 'telegram', 'slack', 'discord', 'teams']
      .map(name => [name, { name, configured: false }])) };
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    if (url === '/channels/state') return Response.json(state);
    const body = JSON.parse(String(options.body));
    requests.push([url, body]);
    if (failOnce) { failOnce = false; return Response.json({ error: '暂时无法保存' }, { status: 409 }); }
    const key = url.includes('voice-call') ? 'realtimeVoice' : 'voiceNotes';
    state[key] = url.endsWith('/disconnect') ? empty : { ...local, provider: body.provider, model: body.model, voice: body.voice,
      region: body.region, maxDurationMinutes: body.maxDurationMinutes };
    return Response.json(state[key]);
  });
  await act(async () => root.render(<MemoryRouter initialEntries={['/channels?tab=mobile']}><ChannelsHubPage /></MemoryRouter>));
  return requests;
}
function button(label: string) {
  const element = [...document.querySelectorAll('button')].find(item => item.ariaLabel === label ||
    item.textContent?.trim().startsWith(label));
  if (!element) throw new Error('找不到按钮 ' + label);
  return element;
}
const input = (id = 'voice-key') => document.querySelector<HTMLInputElement>('#' + id)!;
async function click(label: string) { await act(async () => button(label).click()); }
async function fill(value: string, id?: string) {
  await act(async () => {
    const control = input(id);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(control, value);
    control.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
function noTechnicalCopy() {
  expect(document.body.textContent).not.toMatch(/harness\.config\.json|OPENAI_API_KEY|GEMINI_API_KEY|SILICONFLOW_API_KEY|DASHSCOPE_API_KEY|realtimeVoice/);
}

it('switches providers without carrying keys, validates inline, saves, updates and confirms removal', async () => {
  const requests = await render(empty, true);
  noTechnicalCopy();
  await click('实时语音通话');
  noTechnicalCopy();
  expect(button('保存并连接').disabled).toBe(true);
  expect(input().type).toBe('password');
  expect(input().autocomplete).toBe('off');
  expect(input('voice-model').value).toBe('gpt-realtime');
  expect(input('voice-tone').value).toBe('alloy');
  await fill('discard-on-switch');
  await click('Gemini Live');
  expect(input().value).toBe('');
  expect(input('voice-model').value).toBe('gemini-2.5-flash-native-audio-preview-12-2025');
  expect(input('voice-tone').value).toBe('Aoede');
  expect(button('保存并连接').disabled).toBe(true);
  await click('OpenAI Realtime');
  await fill('invalid key');
  await click('保存并连接');
  expect(document.querySelector('[role=alert]')?.textContent).toContain('空格');
  await fill('test-voice-key');
  await fill('31', 'voice-duration');
  await click('保存并连接');
  expect(document.querySelector('[role=alert]')?.textContent).toContain('30');
  expect(requests).toHaveLength(0);
  await fill('15', 'voice-duration');
  await click('保存并连接');
  expect(document.querySelector('[role=alert]')?.textContent).toBe('暂时无法保存');
  await click('保存并连接');
  expect(requests[1]).toEqual(['/channels/voice-call/connect', { provider: 'openai', apiKey: 'test-voice-key',
    model: 'gpt-realtime', voice: 'alloy', maxDurationMinutes: 15 }]);
  expect(document.body.innerHTML).not.toContain('test-voice-key');
  expect(button('实时语音通话').textContent).toContain('已连接');
  expect(button('实时语音通话').textContent).not.toContain('本机加密');
  await click('实时语音通话');
  expect(input().value).toBe('');
  await fill('new-voice-key');
  await fill('nova', 'voice-tone');
  await click('更新配置');
  expect(requests[2]?.[1]).toMatchObject({ voice: 'nova', apiKey: 'new-voice-key' });
  await click('实时语音通话');
  await click('断开连接');
  expect(document.querySelector('[role=alertdialog]')?.textContent).toContain('实时语音通话');
  expect(requests).toHaveLength(3);
  await click('确认断开');
  expect(requests[3]).toEqual(['/channels/voice-call/disconnect', {}]);
  expect(button('实时语音通话').textContent).toContain('未连接');
});

it('locks host settings and submits only a new fallback credential', async () => {
  const requests = await render({ ...empty, source: 'config', provider: 'gemini', model: 'original-model', voice: 'Aoede',
    envVars: ['GEMINI_API_KEY'], maxDurationMinutes: 60 });
  expect(button('实时语音通话').textContent).toContain('待补充密钥');
  await click('实时语音通话');
  expect(button('OpenAI Realtime').disabled).toBe(true);
  expect(button('Gemini Live').disabled).toBe(true);
  expect(input('voice-model').readOnly).toBe(true);
  expect(input('voice-duration').value).toBe('60');
  noTechnicalCopy();
  await fill('test-fallback');
  await click('保存并连接');
  expect(requests).toEqual([['/channels/voice-call/connect', { apiKey: 'test-fallback' }]]);
});

it('supports Qwen and SiliconFlow transcription, clears keys on switch, keeps secrets out of markup and confirms removal', async () => {
  const requests = await render();
  await click('语音转写');
  noTechnicalCopy();
  expect(button('保存并连接').disabled).toBe(true);
  expect(input().type).toBe('password');
  expect(input('voice-note-model').value).toBe('qwen3-asr-flash');
  await click('显示密钥');
  expect(input().type).toBe('text');
  await click('隐藏密钥');
  await fill('discard-qwen-key');
  await click('SiliconFlow');
  expect(input().value).toBe('');
  expect(input('voice-note-model').value).toBe('FunAudioLLM/SenseVoiceSmall');
  expect(button('保存并连接').disabled).toBe(true);
  await click('通义千问');
  expect(input('voice-note-model').value).toBe('qwen3-asr-flash');
  await click('国际（新加坡）');
  await fill('fake-qwen-key');
  expect(document.body.innerHTML).not.toContain('fake-qwen-key');
  await click('保存并连接');
  expect(requests[0]).toEqual(['/channels/voice-notes/connect', {
    provider: 'qwen',
    apiKey: 'fake-qwen-key',
    model: 'qwen3-asr-flash',
    region: 'intl',
  }]);
  expect(document.body.innerHTML).not.toContain('fake-qwen-key');
  expect(button('语音转写').textContent).toContain('通义千问');
  expect(button('语音转写').textContent).toContain('点击管理');
  await click('语音转写');
  expect(input().value).toBe('');
  expect(button('更新配置').disabled).toBe(true);
  await click('断开连接');
  expect(requests).toHaveLength(1);
  await click('确认断开');
  expect(requests[1]).toEqual(['/channels/voice-notes/disconnect', {}]);
  expect(button('语音转写').textContent).toContain('未连接');
});
