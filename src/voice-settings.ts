import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import type { Config, RealtimeVoiceConfig } from './config.js';
import { CredentialProtection, type ProtectedCredentialFile } from './credential-protection.js';
import { atomicJson, readJson, SerialQueue } from './util.js';

// Same authenticated local envelope as cloud-computers.ts, with a separate purpose and key.
const voiceKey = z.string().regex(/^[\x21-\x7e]{1,8192}$/);
export function readVoiceKey(resolve: () => string | undefined) {
  try { return voiceKey.safeParse(resolve()).data; }
  catch { return undefined; } // A failing credential source may include its input in the error.
}
const provider = z.enum(['openai', 'gemini']);
export type VoiceNoteProvider = 'siliconflow' | 'qwen';
export type VoiceNoteRegion = 'cn' | 'intl';
const noteProvider = z.enum(['siliconflow', 'qwen']);
const noteRegion = z.enum(['cn', 'intl']);
const name = z.string().regex(/^[A-Za-z0-9._-]{1,100}$/);
const noteModel = z.string().regex(/^[A-Za-z0-9._/-]{1,100}$/).refine(value => !value.includes('..'));
const duration = z.number().int().min(1).max(30);
const keyInput = z.strictObject({ apiKey: voiceKey });
const fields = z.strictObject({ provider, model: name, voice: name, maxDurationMinutes: duration });
const callInput = fields.partial().extend(keyInput.shape);
const noteFields = z.strictObject({ provider: noteProvider, model: noteModel, region: noteRegion });
const noteInput = noteFields.partial().extend(keyInput.shape);
const callConfig = fields.extend({
  tokenEnv: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/), transcribeModel: name,
});
const storeSchema = z.strictObject({
  version: z.literal(1),
  realtimeVoice: z.discriminatedUnion('source', [
    keyInput.extend({ source: z.literal('local'), config: callConfig }),
    // File-defined sessions historically allow up to 120 minutes. Only a matching snapshot can use the key.
    keyInput.extend({ source: z.literal('config'), config: callConfig.extend({ maxDurationMinutes: z.number().int().min(1).max(120) }) }),
  ]).optional(),
  voiceNotes: noteInput.optional(),
});
type Store = z.output<typeof storeSchema>;

export class VoiceSettingsError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

const defaults = {
  openai: { model: 'gpt-realtime', voice: 'alloy', tokenEnv: 'OPENAI_API_KEY' },
  gemini: { model: 'gemini-2.5-flash-native-audio-preview-12-2025', voice: 'Aoede', tokenEnv: 'GEMINI_API_KEY' },
};

const noteDefaults: Record<VoiceNoteProvider, { model: string; region: VoiceNoteRegion; tokenEnv: string }> = {
  siliconflow: { model: 'FunAudioLLM/SenseVoiceSmall', region: 'cn', tokenEnv: 'SILICONFLOW_API_KEY' },
  qwen: { model: 'qwen3-asr-flash', region: 'cn', tokenEnv: 'DASHSCOPE_API_KEY' },
};

function credential(env?: string, local?: string) {
  return {
    token: voiceKey.safeParse(env || local).data,
    credentialSource: env ? 'env' : local ? 'local' : 'none',
    hasLocalCredential: !!local,
  } as const;
}

export class VoiceSettings {
  private readonly file: string;
  private readonly protection: CredentialProtection;
  private readonly changes = new SerialQueue();
  private local?: Store;

  constructor(private readonly host: Pick<Config, 'dataDir' | 'realtimeVoice'>) {
    this.file = join(host.dataDir, 'voice-settings.json');
    this.protection = new CredentialProtection(host.dataDir, 'kada/voice-settings/v1');
  }

  private async load(): Promise<Store> {
    try {
      const file = await readJson<ProtectedCredentialFile>(this.file).catch(error => {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      });
      // A missing *key* for an existing envelope must never be treated as a new installation.
      this.local = file === undefined ? { version: 1 } : storeSchema.parse(JSON.parse(await this.protection.open(file)));
      return this.local;
    } catch {
      this.local = undefined;
      throw new VoiceSettingsError(409, '无法读取本机语音连接，请使用原系统账户恢复凭据。');
    }
  }

  private async save(next: Store) {
    // Guard accidental pastes into public model/voice fields, including the other service's key.
    const config = this.realtime(next).config;
    const publicValues = [
      ...(config ? Object.values(config) : []),
      next.voiceNotes?.model,
    ].filter((value): value is string => typeof value === 'string');
    for (const secret of [next.realtimeVoice?.apiKey, next.voiceNotes?.apiKey]) {
      if (secret && publicValues.some(value => value === secret || secret.length >= 8 && value.includes(secret))) {
        throw new VoiceSettingsError(400, '请只在密钥框中填写密钥，检查模型和音色。');
      }
    }
    try {
      await atomicJson(this.file, await this.protection.seal(JSON.stringify(storeSchema.parse(next))));
      this.local = next;
    } catch {
      throw new VoiceSettingsError(500, '无法加密保存语音连接，请检查本机目录权限。');
    }
  }

  private realtime(store: Store) {
    const host = this.host.realtimeVoice, entry = store.realtimeVoice;
    const config = host ?? (entry?.source === 'local' ? entry.config : undefined);
    const source = host ? 'config' : config ? 'local' : null;
    const local = entry && entry.source === source && isDeepStrictEqual(entry.config, config) ? entry.apiKey : undefined;
    // Never consult a process credential for a user-created connection.
    return { config, source, ...credential(host && process.env[host.tokenEnv], local) } as const;
  }

  private notes(store: Store) {
    const sfEnv = process.env.SILICONFLOW_API_KEY?.trim();
    const qwenEnv = process.env.DASHSCOPE_API_KEY?.trim();
    const entry = store.voiceNotes;
    if (entry) {
      const kind: VoiceNoteProvider = entry.provider ?? 'siliconflow';
      const matchingEnv = kind === 'qwen' ? qwenEnv : sfEnv;
      const model = entry.model ?? noteDefaults[kind].model;
      const region: VoiceNoteRegion = kind === 'qwen' ? (entry.region ?? 'cn') : 'cn';
      return {
        source: matchingEnv ? 'config' : 'local',
        provider: kind,
        model,
        region,
        ...credential(matchingEnv, entry.apiKey),
      } as const;
    }
    if (sfEnv) {
      return {
        source: 'config',
        provider: 'siliconflow' as VoiceNoteProvider,
        model: noteDefaults.siliconflow.model,
        region: 'cn' as VoiceNoteRegion,
        ...credential(sfEnv, undefined),
      } as const;
    }
    if (qwenEnv) {
      return {
        source: 'config',
        provider: 'qwen' as VoiceNoteProvider,
        model: noteDefaults.qwen.model,
        region: 'cn' as VoiceNoteRegion,
        ...credential(qwenEnv, undefined),
      } as const;
    }
    return {
      source: null,
      provider: null,
      model: null,
      region: null,
      ...credential(undefined, undefined),
    } as const;
  }

  private publicState(store: Store) {
    const { config, token, ...call } = this.realtime(store);
    const { token: noteToken, ...notes } = this.notes(store);
    return {
      realtimeVoice: {
        ...call, configured: !!token, credentialAvailable: !!token,
        provider: config?.provider ?? null, model: config?.model ?? null, voice: config?.voice ?? null,
        maxDurationMinutes: config?.maxDurationMinutes ?? null, envVars: [config?.tokenEnv ?? defaults.openai.tokenEnv],
      },
      voiceNotes: { ...notes, configured: !!noteToken },
    };
  }

  state() {
    return this.changes.run(async () => this.publicState(await this.load()));
  }

  effectiveRealtimeVoice() {
    return this.changes.run(async () => {
      const { config, source, token } = this.realtime(this.local ?? await this.load());
      if (!config || !token) return undefined;
      const original = { ...config };
      return { config: original, resolveToken: () => {
        if (!this.local) return undefined;
        const current = this.realtime(this.local);
        return current.source === source && isDeepStrictEqual(current.config, original) ? current.token : undefined;
      } };
    });
  }

  effectiveVoiceNotes() {
    return this.changes.run(async () => {
      const state = this.notes(this.local ?? await this.load());
      if (!state.token || !state.provider || !state.model || !state.region) return undefined;
      return { provider: state.provider, model: state.model, region: state.region, token: state.token };
    });
  }

  resolveVoiceNoteToken() {
    return this.changes.run(async () => this.notes(this.local ?? await this.load()).token);
  }

  connectRealtimeVoice(raw: unknown) {
    return this.changes.run(async () => {
      const input = callInput.safeParse(raw);
      if (!input.success) throw new VoiceSettingsError(400, '请检查服务、密钥、模型、音色和通话时长。');
      const { apiKey, ...options } = input.data;
      const host = this.host.realtimeVoice;
      if (host && !isDeepStrictEqual(host, { ...host, ...options })) {
        throw new VoiceSettingsError(409, '当前服务由本机配置指定，只能更新密钥。');
      }
      const store = await this.load();
      // Rotating only a key must not silently redirect a Gemini connection to OpenAI.
      const existing = store.realtimeVoice?.source === 'local' ? store.realtimeVoice.config : undefined;
      const kind = options.provider ?? existing?.provider ?? 'openai';
      const config: RealtimeVoiceConfig = host ? { ...host } : {
        provider: kind, ...defaults[kind], transcribeModel: 'gpt-4o-mini-transcribe', maxDurationMinutes: 15,
        ...(existing?.provider === kind ? existing : {}), ...options,
      };
      const next: Store = { ...store, realtimeVoice: { source: host ? 'config' : 'local', config, apiKey } };
      await this.save(next);
      return this.publicState(next).realtimeVoice;
    });
  }

  connectVoiceNotes(raw: unknown) {
    return this.changes.run(async () => {
      const input = noteInput.safeParse(raw);
      if (!input.success) throw new VoiceSettingsError(400, '请检查语音转写服务、模型与密钥。');
      const store = await this.load();
      const existing = store.voiceNotes;
      const { apiKey, ...options } = input.data;
      const kind: VoiceNoteProvider = options.provider ?? existing?.provider ?? 'siliconflow';
      const model = options.model ?? (existing?.provider === kind ? existing.model : undefined) ?? noteDefaults[kind].model;
      const region: VoiceNoteRegion | undefined = kind === 'qwen'
        ? (options.region ?? (existing?.provider === 'qwen' ? existing.region : undefined) ?? 'cn')
        : undefined;
      const next: Store = {
        ...store,
        voiceNotes: { apiKey, provider: kind, model, ...(region ? { region } : {}) },
      };
      await this.save(next);
      return this.publicState(next).voiceNotes;
    });
  }

  disconnect<K extends 'realtimeVoice' | 'voiceNotes'>(key: K) {
    return this.changes.run(async () => {
      const store = await this.load();
      if (!this.publicState(store)[key].hasLocalCredential) throw new VoiceSettingsError(409, '没有可移除的本机密钥。');
      const next = { ...store };
      delete next[key];
      await this.save(next);
      return this.publicState(next)[key];
    });
  }
}
