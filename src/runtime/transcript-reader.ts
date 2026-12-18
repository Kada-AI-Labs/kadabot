import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { BACKGROUND_CONTEXT as ctx } from '@earendil-works/chord/context';
import { ROOT_CONVERSATION_ID, type Cursor, type EntryId, type SubmissionRecord } from '@earendil-works/pi-durable';
import { openNodeSqliteStorage } from '@earendil-works/pi-durable/storage/sqlite/node';
import type { HistoryMessage } from '../history.js';
import { transcriptMessages } from './helpers.js';
import type { TaskMetadataStore } from './metadata-cache.js';
import type { Active, TaskMeta } from './types.js';

type Version = { activity?: { latest: number | null; pending: Set<EntryId> } };
type Projection = { version: Version; routine: boolean; messages: HistoryMessage[]; weight: number };
const maxWeight = 8 * 1024 * 1024;
const maxSessions = 256;

function submittedByUser(record: SubmissionRecord): record is SubmissionRecord & { entry: EntryId } {
  return record.type === 'input' && !!record.requestId?.startsWith('user:') && record.entry !== undefined;
}

/** Reads a single authorized task at a time. Project and owner checks stay in LocalRuntime. */
export class TranscriptReader {
  private readonly versions = new WeakMap<Active, Version>();
  private readonly recent = new Map<string, Projection>();
  private weight = 0;

  constructor(private readonly active: ReadonlyMap<string, Active>, private readonly metadata: TaskMetadataStore) {}

  private drop(id: string) {
    const cached = this.recent.get(id);
    if (!cached) return;
    this.weight -= cached.weight;
    this.recent.delete(id);
  }

  private version(active: Active): Version {
    const existing = this.versions.get(active);
    if (existing) return existing;
    const version: Version = {};
    this.versions.set(active, version);
    active.harness.subscribeCommits(({ changes }) => {
      let changed = false;
      let activity = this.versions.get(active)?.activity;
      for (const change of changes) {
        if ((change.type !== 'entry' && change.type !== 'submission') || change.value.conversationId !== active.root.id) continue;
        changed = true;
        if (!activity || change.type !== 'submission' || !submittedByUser(change.value)) continue;
        // Placement and settlement can notify twice for the same immutable input.
        activity.pending.add(change.value.entry);
        if (activity.pending.size > 200) activity = undefined;
      }
      if (!changed) return;
      this.versions.set(active, { activity });
      this.drop(active.meta.id);
    });
    active.harness.subscribeClose(() => {
      this.versions.delete(active);
      this.drop(active.meta.id);
    });
    return version;
  }

  async lastUserInput(active: Active) {
    const version = this.version(active);
    const saved = version.activity;
    if (saved && !saved.pending.size) return saved.latest;
    let latest = saved?.latest ?? null;
    const include = async (ids: EntryId[]) => {
      for await (const entry of this.admittedEntries(active.storage, ids)) {
        for (const message of entry.model ?? []) {
          if (message.role === 'user') latest = Math.max(latest ?? 0, message.timestamp);
        }
      }
    };
    if (saved) {
      await include([...saved.pending]);
    } else {
      let cursor: Cursor | undefined;
      do {
        const page = await active.storage.scanSubmissions({ conversationId: active.root.id, order: "descending" }, 200, cursor, ctx);
        await include(page.items.flatMap(record =>
          submittedByUser(record) ? [record.entry] : []));
        cursor = page.next;
      } while (cursor);
    }
    version.activity = { latest, pending: new Set() };
    return latest;
  }

  private cached(meta: TaskMeta, active: Active) {
    const cached = this.recent.get(meta.id);
    if (!cached || cached.version !== this.versions.get(active) || cached.routine !== Boolean(meta.routineOccurrenceId)) return;
    this.recent.delete(meta.id);
    this.recent.set(meta.id, cached);
    return cached.messages;
  }

  async visit(meta: TaskMeta, accept: (message: HistoryMessage) => void, context = ctx) {
    const active = this.active.get(meta.id);
    const cached = active && this.cached(meta, active);
    if (cached) {
      for (const message of cached) {
        context.abortSignal?.throwIfAborted();
        accept(message);
      }
      return;
    }

    // Only the live Pi session can invalidate a projection. Stream offline or oversized histories.
    const version = active && this.version(active);
    const messages: HistoryMessage[] = [];
    let weight = 128;
    for await (const row of this.scanHistory(meta, context)) {
      if (version && weight <= maxWeight) {
        weight += row.text.length + 64;
        if (weight <= maxWeight) messages.push(row);
        else messages.length = 0;
      }
      accept(row);
    }
    context.abortSignal?.throwIfAborted();
    if (!active || !version || this.versions.get(active) !== version || weight > maxWeight || this.active.get(meta.id) !== active) return;
    this.drop(meta.id);
    while (this.recent.size >= maxSessions || this.weight + weight > maxWeight)
      this.drop(this.recent.keys().next().value!);
    this.recent.set(meta.id, { version, routine: Boolean(meta.routineOccurrenceId), messages, weight });
    this.weight += weight;
  }

  async original(meta: TaskMeta, entryId: number): Promise<HistoryMessage | undefined> {
    const active = this.active.get(meta.id);
    const cached = active && this.cached(meta, active);
    if (active && cached) {
      // The current projection proves admission. Re-read the original through Pi.
      if (!cached.some(row => row.entryId === entryId)) return;
      const stored = await active.storage.entry(active.root.id, entryId as EntryId, ctx);
      const message = stored && transcriptMessages(stored.entry)[0];
      if (message) return { taskId: meta.id, entryId, role: message.role, text: message.text, timestamp: message.timestamp };
      return;
    }
    for await (const message of this.scanHistory(meta, ctx, entryId)) return message;
  }

  private async *scanHistory(meta: TaskMeta, context = ctx, target?: number): AsyncGenerator<HistoryMessage> {
    const existing = this.active.get(meta.id)?.storage, path = join(this.metadata.directory(meta.id), 'session.sqlite');
    if (!existing) await access(path);
    const storage = existing ?? await openNodeSqliteStorage(path), seen = new Set<number>();
    try {
      if (!await storage.conversation(ROOT_CONVERSATION_ID, context)) throw new Error('Historical Pi conversation is missing.');
      let cursor: Cursor | undefined;
      do {
        context.abortSignal?.throwIfAborted();
        const page = await storage.scanSubmissions({ conversationId: ROOT_CONVERSATION_ID, order: 'descending' }, 200, cursor, context);
        const ids: EntryId[] = [];
        for (const submission of page.items) {
          if (submission.type !== 'input' || !(submission.requestId?.startsWith('user:') || submission.requestId === 'initial' && !meta.routineOccurrenceId)) continue;
          for (const id of [submission.entry, submission.status === 'done' ? submission.answer : undefined]) {
            if (id === undefined || (target !== undefined && id !== target) || seen.has(id)) continue;
            seen.add(id);
            ids.push(id);
          }
        }
        for await (const entry of this.admittedEntries(storage, ids, context)) {
          for (const { role, text, timestamp } of transcriptMessages(entry))
            yield { taskId: meta.id, entryId: entry.id, role, timestamp, text };
        }
        cursor = page.next;
      } while (cursor);
    } finally { if (!existing) await storage.close(ctx); }
  }
  private async *admittedEntries(storage: Active['storage'], ids: EntryId[], context = ctx) {
    // Visit only admitted IDs in submission order, even when reading a dense range.
    for (let start = 0; start < ids.length; start += 64) {
      context.abortSignal?.throwIfAborted();
      const batch = ids.slice(start, start + 64);
      const minEntryId = Math.min(...batch) as EntryId;
      const maxEntryId = Math.max(...batch) as EntryId;
      const span = maxEntryId - minEntryId + 1;
      const range = batch.length >= 4 && span <= batch.length * 2
        ? await storage.scanEntries({ conversationId: ROOT_CONVERSATION_ID, minEntryId, maxEntryId }, span, undefined, context)
        : undefined;
      const entries = range && !range.next ? new Map(range.items.map(row => [row.id, row])) : undefined;
      for (const id of batch) {
        const entry = entries ? entries.get(id) : (await storage.entry(ROOT_CONVERSATION_ID, id, context))?.entry;
        if (entry) yield entry;
      }
    }
  }
}
