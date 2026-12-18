import { mkdir, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { atomicJson, readJson } from '../util.js';
import type { TaskMeta } from './types.js';

const MAX_CACHE_ENTRIES = 1024;
const TASK_ID_PATTERN = /^[a-f0-9-]{36}$/;

/** Stat-verified bounded LRU cache for persisted task metadata files (tasks/<id>/task.json). */
export class TaskMetadataStore {
  private readonly cache = new Map<string, { version: string; meta: TaskMeta }>();

  constructor(private readonly dataDir: string) {}

  directory(id: string): string {
    if (!TASK_ID_PATTERN.test(id)) throw new Error('Invalid task ID');
    return join(this.dataDir, 'tasks', id);
  }

  metaFile(id: string): string {
    return join(this.directory(id), 'task.json');
  }

  has(id: string): boolean {
    return this.cache.has(id);
  }

  delete(id: string): void {
    this.cache.delete(id);
  }

  clear(): void {
    this.cache.clear();
  }

  async write(id: string, meta: TaskMeta): Promise<void> {
    await atomicJson(this.metaFile(id), meta);
    this.cache.delete(id);
  }

  async snapshot(id: string): Promise<Readonly<TaskMeta>> {
    // Replacing tasks/<id>/task.json need not touch the top-level tasks directory.
    // Check the file itself so another runtime's writes and in-place edits are visible.
    const file = this.metaFile(id);
    const info = await stat(file, { bigint: true });
    const version = [info.dev, info.ino, info.size, info.mtimeNs, info.ctimeNs].join(':');
    const cached = this.cache.get(id);
    if (cached?.version === version) {
      this.cache.delete(id);
      this.cache.set(id, cached);
      return cached.meta;
    }
    const meta = await readJson<TaskMeta>(file);
    this.cache.delete(id);
    if (this.cache.size >= MAX_CACHE_ENTRIES) {
      this.cache.delete(this.cache.keys().next().value!);
    }
    this.cache.set(id, { version, meta });
    return meta;
  }

  async read(id: string): Promise<TaskMeta> {
    return structuredClone(await this.snapshot(id));
  }

  async taskIds(): Promise<string[]> {
    const directory = join(this.dataDir, 'tasks');
    const names = await readdir(directory).catch(async error => {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      await mkdir(directory, { recursive: true, mode: 0o700 });
      return readdir(directory);
    });
    return names.filter(name => TASK_ID_PATTERN.test(name));
  }

  async directoryMetadata(id: string): Promise<Readonly<TaskMeta> | undefined> {
    try {
      const meta = await this.snapshot(id);
      if (meta.id === id) return meta;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      this.cache.delete(id);
    }
    return undefined;
  }

  async existingMetadata(id: string): Promise<TaskMeta | undefined> {
    try {
      return await this.read(id);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    return undefined;
  }

  async list(includeRooms = false): Promise<TaskMeta[]> {
    const values = await Promise.all((await this.taskIds()).map(id => this.existingMetadata(id)));
    return values
      .filter((meta): meta is TaskMeta => meta !== undefined && (includeRooms || !meta.room))
      .sort((a, b) => b.createdAt - a.createdAt);
  }
}
