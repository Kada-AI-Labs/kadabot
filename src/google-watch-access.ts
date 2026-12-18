import { z } from 'zod';
import { GoogleSyncError, type GoogleSync } from './google-sync.js';
import type { LocalRoutines } from './routines.js';

const objective = z.string().trim().min(1).max(16000);
const ruleInput = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('notify'), objective }),
  z.strictObject({
    action: z.literal('task'), objective,
    budget: z.strictObject({
      maxEstimatedCostUsd: z.number().positive().max(1000),
      maxDurationMs: z.number().int().positive().max(86_400_000),
    }),
  }),
]);

// Called only after the watch handler has verified the origin, browser session and workspace.
export async function googleWatchAction(
  sync: GoogleSync, routines: LocalRoutines, origin: string, workspace: string,
  kind: 'gmail' | 'calendar', path: string, body: Record<string, unknown>,
) {
  const type = kind + '-watch';
  if (path === 'auth/begin') {
    if (Object.keys(body).some(key => key !== 'clientId' && key !== 'clientSecret')) throw new GoogleSyncError(400, '登录请求无效。');
    return sync.beginLogin(origin, body);
  }
  if (path === 'auth/cancel') {
    if (typeof body.state !== 'string') throw new GoogleSyncError(400, '登录请求无效。');
    sync.cancelLogin(body.state);
  } else if (path === 'disconnect') {
    if (!z.strictObject({ clearClient: z.boolean().optional() }).safeParse(body).success) throw new GoogleSyncError(400, '断开连接请求无效。');
    await sync.disconnect(body.clearClient === true);
  } else if (path === 'sync') {
    await sync.syncNow(kind);
  } else if (path === 'settings') {
    await sync.updateSettings(kind, body);
  } else if (path === 'rules') {
    const parsed = ruleInput.safeParse(body);
    if (!parsed.success) throw new GoogleSyncError(400, '请填写规则目标，助手任务还需要费用和时间预算。');
    if (!(await sync.publicState(origin)).connected) throw new GoogleSyncError(409, '请先连接 Google 账号。');
    const value = parsed.data;
    const rule = await routines.create({
      ...value, workspace, schedule: { kind: 'event' },
      event: { source: 'webhook', type, equals: { profileId: 'google-oauth' } },
      ...(value.action === 'task' ? { overlapPolicy: 'skip' as const } : {}),
      budgetPolicy: 'pause',
    }, undefined, 'scheduled');
    return { rule: { id: rule.id, revision: rule.revision } };
  } else {
    const match = /^rules\/([A-Za-z0-9_-]{1,120})\/delete$/.exec(path);
    if (!match) throw new GoogleSyncError(404, '没有此 Google 同步操作。');
    const rule = (await routines.list()).find(row => row.id === match[1] && row.workspace === workspace
      && row.event?.source === 'webhook' && row.event.type === type && row.event.equals.profileId === 'google-oauth');
    if (!rule) throw new GoogleSyncError(404, '找不到此项目的规则。');
    if (body.revision !== rule.revision) throw new GoogleSyncError(409, '规则已更新，请刷新后重试。');
    await routines.cancel(rule.id, rule.revision);
  }
  return { ok: true };
}
