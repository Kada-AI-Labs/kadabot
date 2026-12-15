import { emptyDraft, type ThreadDetail } from '../components/workbench-native/types';

export type HistoryPage = Pick<ThreadDetail, 'messages' | 'activity' | 'before'>;

export function newPromptDraft(text: string) {
  return { ...emptyDraft(), text };
}

export function mergeHistory(older: HistoryPage, newer: HistoryPage): HistoryPage {
  // The same entry can appear at a page boundary. Prefer the newer projection.
  const first = newer.messages[0]?.sequence ?? Infinity;
  const activity = new Map((older.activity ?? []).map(item => [item.id, item]));
  for (const item of newer.activity) activity.set(item.id, item);
  return {
    before: older.before,
    messages: [...older.messages.filter(row => row.sequence < first), ...newer.messages],
    activity: [...activity.values()],
  };
}

export function latestRead<T>() {
  let active: AbortController | undefined;
  function cancel() {
    active?.abort();
    active = undefined;
  }
  async function run(read: (signal: AbortSignal) => Promise<T>, apply: (value: T) => void) {
    cancel();
    const controller = new AbortController();
    active = controller;
    try {
      const value = await read(controller.signal);
      if (active !== controller) return;
      apply(value);
      return value;
    } catch (error) {
      if (active === controller) throw error;
    } finally {
      if (active === controller) active = undefined;
    }
  }
  return { run, cancel };
}

// Unknown outcomes keep their original id. A received acknowledgement ends the
// write even if updating the UI fails afterwards.
export function deliverOnce<T>() {
  let running: Promise<void> | undefined;
  let attempt: { fingerprint: string; id: string } | undefined;
  return (fingerprint: string, write: (id: string) => Promise<T>,
    accepted: (receipt: T) => Promise<void>, onReadError: (error: unknown) => void) => {
    if (running) return running;
    if (attempt?.fingerprint !== fingerprint) attempt = { fingerprint, id: crypto.randomUUID() };
    const id = attempt.id;
    running = Promise.resolve().then(() => write(id)).then(async receipt => {
      attempt = undefined;
      try { await accepted(receipt); } catch (error) { onReadError(error); }
    }).finally(() => { running = undefined; });
    return running;
  };
}
