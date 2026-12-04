import { artifactList } from './artifacts.js';
import type { LocalRuntime } from './runtime.js';

/** A read-only view of original tasks; all decisions stay on their original conversation. */
export async function workbenchOverview(runtime: LocalRuntime, workspace: string) {
  const rows = (await runtime.list('all', workspace)).filter(row => !row.consultation);
  const tasks = rows.filter(row => row.phase || row.status !== 'answered').map(row => ({
    id: row.id, title: row.thread?.title ?? row.objective.split('\n')[0]!.slice(0, 60),
    status: row.status, group: row.group, summary: row.summary, createdAt: row.createdAt,
    assistant: row.assistant?.name ?? '通用助手',
  }));
  const pending = tasks.filter(row => row.group === 'pending');
  const running = tasks.filter(row => row.group === 'running');
  const delivered = [];
  for (const row of tasks.filter(row => row.status === 'completed')) {
    const status = await runtime.status(row.id);
    if (status.workspace !== workspace || status.remotePolicy || status.thread?.archivedAt || status.status !== 'completed') continue;
    const files = (await artifactList(status)).map(file => {
      const { index, name, state } = file;
      return { index, name, state, ...(state === 'verified' ? { sha256: file.sha256 } : {}) };
    });
    delivered.push({ ...row, completedAt: status.goal?.verification?.completedAt ?? row.createdAt, files });
  }
  delivered.sort((a, b) => b.completedAt - a.completedAt);
  const board = await runtime.workItems.board(workspace);
  const upcoming = board.columns.flatMap(column => column.items)
    .filter(item => item.status === 'open' && Boolean(item.dueAt || item.dueDate))
    .sort((a, b) => (a.dueDay ?? '').localeCompare(b.dueDay ?? '') || (a.dueAt ?? '').localeCompare(b.dueAt ?? ''))
    .map(({ id, title, dueAt, dueDate, timeZone }) => ({ id, title, dueAt, dueDate, timeZone }));
  const counts = { open: 0, parked: 0, done: 0 };
  for (const column of board.columns) for (const item of column.items) counts[item.status]++;
  return { pending, running, delivered, upcoming, counts };
}

export type WorkbenchOverview = Awaited<ReturnType<typeof workbenchOverview>>;
