import { once } from 'node:events';
import type { ServerResponse } from 'node:http';
import type { AgentEvent, AgentEventStream } from '@earendil-works/pi-durable';
import { redactCredentials } from './util.js';

// Keep Pi's event shape, but never ship provider signatures, embedded media or
// extension bookkeeping to a browser. The JSON transcript uses the same redactor.
export function workbenchEventJson(value: unknown): string {
  return JSON.stringify(value, function (this: Record<string, unknown>, key, field: unknown) {
    if (['thinkingSignature', 'textSignature', 'signature', 'edits'].includes(key)) return undefined;
    if (key === 'data' && (typeof this.kind === 'string' && typeof this.conversationId === 'number' && typeof this.id === 'number' || this.type === 'image' && typeof this.mimeType === 'string')) return undefined;
    if (/^(?:api[_-]?key|access[_-]?key|secret|token|password|authorization|credential)$/i.test(key)) return '[凭据内容已省略]';
    if (key === 'model' && Array.isArray(field)) return field.filter(message => message?.role !== 'system');
    if (key === 'message' && field && typeof field === 'object' && 'role' in field && field.role === 'system') {
      return { role: 'system', content: '' };
    }
    return typeof field === 'string' && !['type', 'kind', 'role', 'name', 'toolName', 'toolCallId'].includes(key)
      ? redactCredentials(field) : field;
  });
}

/** Backpressure stays on Pi's committed watch; its overflow supplies a new snapshot. */
export async function serveWorkbenchEvents(res: ServerResponse, stream: AgentEventStream, authorized = () => true, from?: number): Promise<void> {
  let closed = res.destroyed;
  const cancellation = new AbortController();
  const stop = () => { closed = true; cancellation.abort(); void stream.stop(); };
  res.once('close', stop);
  if (closed) { await stream.stop(); return; }
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store, no-transform',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Accel-Buffering': 'no',
  });
  res.setTimeout(0);
  res.flushHeaders();
  const write = async (events: readonly AgentEvent[]) => {
    if (closed) return;
    if (!authorized()) { stop(); return; }
    // Pi retains the complete watch. Narrow only the initial and overflow
    // snapshots on the wire, leaving live generation and tool slots intact.
    const value = from === undefined ? events : events.map(event =>
      event.type === 'snapshot'
        ? { ...event, entries: event.entries.filter(entry => entry.id >= from) }
        : event);
    if (!res.write('event: events\ndata: ' + workbenchEventJson(value) + '\n\n')) {
      try { await once(res, 'drain', { signal: cancellation.signal }); }
      catch (error) { if (!closed) throw error; }
    }
  };
  const heartbeat = setInterval(() => {
    if (!authorized()) { stop(); return; }
    if (!closed && !res.writableNeedDrain) res.write(': heartbeat\n\n');
  }, 15_000);
  heartbeat.unref();
  try {
    await write([stream.snapshot]);
    if (!closed) stream.start(events => write(events));
    await stream.closed;
  } finally {
    clearInterval(heartbeat);
    res.off('close', stop);
    await stream.stop();
    if (!res.destroyed) res.end();
  }
}
