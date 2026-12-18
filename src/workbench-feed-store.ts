// Clean-room architecture/UX reference only: nanoMuse FeedFlow.kt / FeedPost.kt
// @ 09850259cab00d27af83786f00faa09b5d8494bf (GPL-3.0). No source code copied.
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { URL } from 'node:url';
import { parse, stringify } from 'yaml';
import { z } from 'zod';
import { usageDay } from './daily-budget.js';
import { profileLimits, tones, type CompanionProfile } from './companion-profile.js';
import { atomicJson, mapConcurrent, readJson, redactCredentials, SerialQueue } from './util.js';

export type WorkbenchExecutionMode = 'direct' | 'confirm';
export type WorkbenchPreferences = { executionMode: WorkbenchExecutionMode; profile?: CompanionProfile };
export type WorkbenchFeedPostKind = 'brief' | 'routine' | 'delivery' | 'digest';
export type WorkbenchFeedArtifact = { taskId: string; index: number; name: string; sha256?: string };
export type WorkbenchFeedPost = {
  id: string; day: string; index: number; kind: WorkbenchFeedPostKind; emoji: string;
  title: string; summary: string; sourceLabel?: string; sourceUrl?: string;
  taskId?: string; routineId?: string; artifact?: WorkbenchFeedArtifact;
  prompt?: string; actionLabel?: string; createdAt: number; liked: boolean;
  dismissed?: boolean; dedupeKey?: string;
};
export type WorkbenchFeedSettings = {
  enabled: boolean; scheduleTime: string; timeZone: string; instructions: string;
  lastGeneratedAt?: number; lastSeenAt?: number;
};

export class WorkbenchFeedError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const settingsUpdate = z.object({
  enabled: z.boolean().optional(),
  scheduleTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).optional(),
  timeZone: z.string().min(1).refine(zone => {
    try { usageDay(new Date(), zone); return true; }
    catch { return false; }
  }).optional(),
  instructions: z.string().max(1000).refine(value => !value.includes('\0')).optional(),
}).strict();
const nameField = z.string().trim().regex(/^[^\p{Cc}\p{Zl}\p{Zp}]*$/u);
const preferencesUpdate = z.union([
  z.object({ executionMode: z.enum(['direct', 'confirm']) }).strict(),
  z.object({ profile: z.object({
    name: nameField.min(1).max(profileLimits.name),
    address: nameField.max(profileLimits.address),
    tone: z.enum(tones),
    notes: z.string().trim().max(profileLimits.notes).refine(value => !value.includes('\0')),
  }).strict().nullable() }).strict(),
]);
type StoredSettings = WorkbenchFeedSettings & { workspace: string };

function cleanFeedText(raw: string): string {
  return redactCredentials(raw)
    .replace(/^.*(?:\bENOENT\b|\bfile_exists:).*$/gim, '')
    .replace(/Task checks passed\./gi, '')
    .replace(/(["'`])(?:[A-Za-z]:[\\/]|\/(?:Users|home|tmp|private|var|mnt|Volumes|workspace|workspaces|opt|etc)\/)[^\r\n]*?\1/g, '')
    .replace(/(?<![\w:/])(?:[A-Za-z]:[\\/]|\/(?:Users|home|tmp|private|var|mnt|Volumes|workspace|workspaces|opt|etc)\/)[^\s<>"'`，。；！？）)]+/g, '')
    .replace(/^[ \t]*\d+:[ \t]*/gm, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n').trim();
}

function excerpt(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const prefix = text.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, '');
  const boundary = Math.max(prefix.lastIndexOf('\n'), prefix.lastIndexOf(' '));
  return (boundary > limit * 0.75 ? prefix.slice(0, boundary) : prefix).trimEnd() + '…';
}

export function sanitizeFeedSummary(raw: string, fallback = '内容已更新。'): string {
  return excerpt(cleanFeedText(raw) || cleanFeedText(fallback) || '内容已更新。', 480);
}

export function sanitizeFeedTitle(raw: string, fallback = '工作台动态'): string {
  const title = (value: string) => (cleanFeedText(value).split(/\r?\n/).find(line => line.trim()) ?? '')
    .replace(/^[#*\s]+/, '').replace(/^\d+:[ \t]*/, '').trim();
  return excerpt(title(raw) || title(fallback) || '工作台动态', 90);
}

function sourceUrl(value?: string): string | undefined {
  const url = value ? URL.parse(redactCredentials(value)) : null;
  return url && (url.protocol === 'http:' || url.protocol === 'https:') ? url.href : undefined;
}

type PostIndex = Pick<WorkbenchFeedPost, 'day' | 'index' | 'createdAt' | 'dismissed' | 'dedupeKey'> & {
  version: string;
};
const indexCapacity = 16_384;
const bodyCapacity = 256;

export class WorkbenchFeedStore {
  private readonly changes = new SerialQueue();
  private readonly index = new Map<string, PostIndex>();
  private readonly bodies = new Map<PostIndex, WorkbenchFeedPost>();
  private readonly root: string;
  private readonly preferencesFile: string;

  constructor(dataDir: string) {
    this.root = join(dataDir, 'workbench-feed');
    this.preferencesFile = join(dataDir, 'workbench-preferences.json');
  }

  private workspaceKey(workspace: string): string {
    return createHash('sha256').update(workspace).digest('hex').slice(0, 24);
  }
  private directory(workspace: string): string { return join(this.root, this.workspaceKey(workspace)); }
  private settingsFile(workspace: string): string { return join(this.directory(workspace), 'settings.json'); }
  private postFile(workspace: string, day: string, index: number): string {
    return join(this.directory(workspace), day, String(index).padStart(2, '0') + '.md');
  }

  private async preferences(): Promise<Record<string, WorkbenchPreferences>> {
    try { return await readJson<Record<string, WorkbenchPreferences>>(this.preferencesFile); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; return {}; }
  }
  getPreferences(workspace: string): Promise<WorkbenchPreferences> {
    return this.changes.run(async () => (await this.preferences())[workspace] ?? { executionMode: 'direct' });
  }
  async updatePreferences(workspace: string, input: unknown): Promise<WorkbenchPreferences> {
    const result = preferencesUpdate.safeParse(input);
    if (!result.success) throw new WorkbenchFeedError(400, '请检查助手资料或执行模式。');
    return this.changes.run(async () => {
      const preferences = await this.preferences();
      const next = { ...preferences[workspace] ?? { executionMode: 'direct' } };
      if ('executionMode' in result.data) next.executionMode = result.data.executionMode;
      else if (result.data.profile === null) delete next.profile;
      else next.profile = result.data.profile;
      preferences[workspace] = next;
      await atomicJson(this.preferencesFile, preferences);
      return next;
    });
  }

  private async settings(workspace: string): Promise<WorkbenchFeedSettings> {
    try {
      const { workspace: _workspace, ...settings } = await readJson<StoredSettings>(this.settingsFile(workspace));
      return settings;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      return {
        enabled: true, scheduleTime: '08:00',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', instructions: '',
      };
    }
  }
  private saveSettings(workspace: string, settings: WorkbenchFeedSettings): Promise<void> {
    return atomicJson(this.settingsFile(workspace), { ...settings, workspace });
  }
  getSettings(workspace: string): Promise<WorkbenchFeedSettings> {
    return this.changes.run(() => this.settings(workspace));
  }
  async updateSettings(workspace: string, input: unknown): Promise<WorkbenchFeedSettings> {
    const result = settingsUpdate.safeParse(input);
    if (!result.success) {
      const messages: Record<string, string> = {
        enabled: '请选择是否启用动态。', scheduleTime: '请使用 HH:mm 格式设置动态时间。',
        timeZone: '请选择有效的时区。', instructions: '关注内容最多 1000 字，且不能含空字符。',
      };
      throw new WorkbenchFeedError(400, messages[String(result.error.issues[0]?.path[0])] ?? '动态设置包含无效或不支持的选项。');
    }
    return this.changes.run(async () => {
      const current = await this.settings(workspace);
      const settings = { ...current, enabled: result.data.enabled ?? current.enabled,
        scheduleTime: result.data.scheduleTime ?? current.scheduleTime, timeZone: result.data.timeZone ?? current.timeZone,
        instructions: result.data.instructions ?? current.instructions };
      await this.saveSettings(workspace, settings);
      return settings;
    });
  }
  markGenerated(workspace: string, at = Date.now()): Promise<WorkbenchFeedSettings> {
    return this.changes.run(async () => {
      const settings = { ...await this.settings(workspace), lastGeneratedAt: at };
      await this.saveSettings(workspace, settings);
      return settings;
    });
  }

  private async readPost(workspace: string, day: string, index: number): Promise<WorkbenchFeedPost> {
    const text = await readFile(this.postFile(workspace, day, index), 'utf8');
    const parts = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(text);
    if (!parts) throw new Error('动态文件格式无效。');
    const metadata = parse(parts[1]!) as Omit<WorkbenchFeedPost, 'summary'>;
    return { ...metadata, day, index, title: sanitizeFeedTitle(metadata.title),
      sourceUrl: sourceUrl(metadata.sourceUrl), summary: sanitizeFeedSummary(parts[2]!) };
  }
  private remember(row: PostIndex, post: WorkbenchFeedPost) {
    this.bodies.set(row, post);
    if (this.bodies.size > bodyCapacity) this.bodies.delete(this.bodies.keys().next().value!);
    return post;
  }
  private async body(workspace: string, row: PostIndex) {
    return this.bodies.get(row) ?? this.remember(row, await this.readPost(workspace, row.day, row.index));
  }

  private async posts(workspace: string): Promise<PostIndex[]> {
    const root = this.directory(workspace);
    let days;
    try { days = await readdir(root, { withFileTypes: true }); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; return []; }
    const directories = days.filter(day => day.isDirectory() && dayPattern.test(day.name));
    const groups = await mapConcurrent(directories, 8, async day => {
      const files = [];
      for (const file of await readdir(join(root, day.name), { withFileTypes: true })) {
        if (!file.isFile() || !/^\d{2,3}\.md$/.test(file.name)) continue;
        const index = Number(file.name.slice(0, -3));
        if (index < 1 || index > 999 || file.name !== String(index).padStart(2, '0') + '.md') continue;
        files.push({ path: join(root, day.name, file.name), day: day.name, index });
      }
      return files;
    });
    // A full scan must not evict the start of the same scan when the archive
    // exceeds capacity. Only admit a bounded prefix, retaining the other workspaces
    // in least-recently-scanned order. Always verify the file, even on a hit.
    const files = groups.flat();
    const rows = await mapConcurrent(files, 12, async ({ path, day, index }, position) => {
      const info = await stat(path, { bigint: true });
      const version = [info.dev, info.ino, info.size, info.mtimeNs, info.ctimeNs].join(':');
      const cached = this.index.get(path);
      if (cached?.version === version) return cached;
      const post = await this.readPost(workspace, day, index);
      const row = { version, day, index, createdAt: post.createdAt, dismissed: post.dismissed, dedupeKey: post.dedupeKey };
      if (position >= files.length - bodyCapacity) this.remember(row, post);
      return row;
    });
    for (let i = 0; i < Math.min(indexCapacity, rows.length); i++) {
      const { path } = files[i]!;
      this.index.delete(path);
      this.index.set(path, rows[i]!);
    }
    while (this.index.size > indexCapacity) this.index.delete(this.index.keys().next().value!);
    return rows;
  }
  private async writePost(workspace: string, post: WorkbenchFeedPost): Promise<void> {
    const file = this.postFile(workspace, post.day, post.index);
    await mkdir(dirname(file), { recursive: true, mode: 0o700 });
    const temp = file + '.' + randomUUID() + '.tmp';
    const { summary, ...metadata } = post;
    await writeFile(temp, '---\n' + stringify(metadata) + '---\n\n' + summary + '\n', { mode: 0o600 });
    await rename(temp, file);
    this.index.delete(file);
  }

  list(workspace: string, options?: { limit?: number; markSeen?: boolean }): Promise<{
    posts: WorkbenchFeedPost[]; settings: WorkbenchFeedSettings; unreadCount: number;
  }> {
    return this.changes.run(async () => {
      const settings = await this.settings(workspace);
      const posts = (await this.posts(workspace)).filter(post => !post.dismissed)
        .sort((a, b) => b.createdAt - a.createdAt || b.day.localeCompare(a.day) || b.index - a.index);
      let unreadCount = posts.filter(post => post.createdAt > (settings.lastSeenAt ?? 0)).length;
      const visible = posts.slice(0, Math.max(0, Math.floor(options?.limit ?? 60)));
      const bodies = await mapConcurrent(visible, 12, row => this.body(workspace, row));
      if (options?.markSeen) {
        settings.lastSeenAt = Math.max(settings.lastSeenAt ?? 0, posts[0]?.createdAt ?? 0, Date.now());
        await this.saveSettings(workspace, settings);
        unreadCount = 0;
      }
      return { posts: structuredClone(bodies), settings, unreadCount };
    });
  }
  unreadCount(workspace: string): Promise<number> {
    return this.changes.run(async () => {
      const { lastSeenAt = 0 } = await this.settings(workspace);
      const posts = await this.posts(workspace);
      return posts.reduce((count, post) => count + Number(!post.dismissed && post.createdAt > lastSeenAt), 0);
    });
  }
  publish(workspace: string, input: {
    kind: WorkbenchFeedPostKind; emoji?: string; title: string; summary: string;
    sourceLabel?: string; sourceUrl?: string; taskId?: string; routineId?: string;
    artifact?: WorkbenchFeedArtifact; prompt?: string; actionLabel?: string;
    createdAt?: number; dedupeKey?: string;
  }): Promise<{ post: WorkbenchFeedPost; created: boolean }> {
    return this.changes.run(async () => {
      const settings = await this.settings(workspace), posts = await this.posts(workspace);
      const existing = input.dedupeKey === undefined ? undefined : posts.find(post => post.dedupeKey === input.dedupeKey);
      if (existing) return { post: structuredClone(await this.body(workspace, existing)), created: false };
      const createdAt = input.createdAt ?? Date.now(), day = usageDay(new Date(createdAt), settings.timeZone);
      const index = Math.max(0, ...posts.filter(post => post.day === day).map(post => post.index)) + 1;
      if (index > 999) throw new WorkbenchFeedError(409, '今天的动态已满，请明天再发布。');
      const url = sourceUrl(input.sourceUrl);
      const post: WorkbenchFeedPost = {
        id: randomUUID(), day, index, kind: input.kind, emoji: input.emoji ?? '✨',
        title: sanitizeFeedTitle(input.title), summary: sanitizeFeedSummary(input.summary), createdAt, liked: false,
        ...(input.sourceLabel ? { sourceLabel: sanitizeFeedTitle(input.sourceLabel) } : {}),
        ...(url ? { sourceUrl: url } : {}), ...(input.taskId ? { taskId: input.taskId } : {}),
        ...(input.routineId ? { routineId: input.routineId } : {}), ...(input.artifact ? { artifact: input.artifact } : {}),
        ...(input.prompt ? { prompt: sanitizeFeedSummary(input.prompt) } : {}),
        ...(input.actionLabel ? { actionLabel: sanitizeFeedTitle(input.actionLabel) } : {}),
        ...(input.dedupeKey === undefined ? {} : { dedupeKey: input.dedupeKey }),
      };
      await this.writePost(workspace, post);
      return { post, created: true };
    });
  }

  private async selectedPost(workspace: string, day: string, index: number): Promise<WorkbenchFeedPost> {
    if (!dayPattern.test(day) || !Number.isInteger(index) || index < 1 || index > 999) {
      throw new WorkbenchFeedError(404, '找不到这条动态。');
    }
    try { return await this.readPost(workspace, day, index); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      throw new WorkbenchFeedError(404, '找不到这条动态。');
    }
  }
  toggleLike(workspace: string, day: string, index: number): Promise<WorkbenchFeedPost> {
    return this.changes.run(async () => {
      const post = await this.selectedPost(workspace, day, index);
      if (post.dismissed) throw new WorkbenchFeedError(404, '找不到这条动态。');
      post.liked = !post.liked;
      await this.writePost(workspace, post);
      return post;
    });
  }
  dismiss(workspace: string, day: string, index: number): Promise<{ ok: true }> {
    return this.changes.run(async () => {
      const post = await this.selectedPost(workspace, day, index);
      post.dismissed = true;
      await this.writePost(workspace, post);
      return { ok: true };
    });
  }
  dueWorkspaces(now = Date.now()): Promise<string[]> {
    return this.changes.run(async () => {
      let directories;
      try { directories = await readdir(this.root, { withFileTypes: true }); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; return []; }
      const due: string[] = [];
      for (const directory of directories) {
        if (!directory.isDirectory() || !/^[a-f0-9]{24}$/.test(directory.name)) continue;
        let settings: StoredSettings;
        try { settings = await readJson<StoredSettings>(join(this.root, directory.name, 'settings.json')); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; continue; }
        if (!settings.workspace || this.workspaceKey(settings.workspace) !== directory.name || !settings.enabled) continue;
        const day = usageDay(new Date(now), settings.timeZone);
        const clock = new Intl.DateTimeFormat('en-GB', {
          timeZone: settings.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).format(new Date(now));
        if (clock >= settings.scheduleTime && (settings.lastGeneratedAt === undefined ||
          usageDay(new Date(settings.lastGeneratedAt), settings.timeZone) !== day)) due.push(settings.workspace);
      }
      return due;
    });
  }
}
