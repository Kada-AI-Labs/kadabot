import { createHash } from 'node:crypto';
import { RoutineError, type Routine } from './routines.js';
import type { LocalRuntime, TaskMeta } from './runtime.js';
import { normalizeRoutineSchedule, type RoutineSchedule } from './routine-schedule.js';

const requestPattern = /^[A-Za-z0-9_-]{1,120}$/;
export const canSchedule = (meta: TaskMeta) => meta.entrypoint === 'chat' && Boolean(meta.chatRoutines) &&
  !meta.remotePolicy && !meta.room && !meta.thread?.archivedAt;
const belongsTo = (rule: Routine, meta: TaskMeta) => rule.action === 'task' && rule.workspace === meta.workspace && rule.reportTo === meta.id;
const project = (rule: Routine) => ({
  id: rule.id, revision: rule.revision, status: rule.status, objective: rule.objective, displayTitle: rule.displayTitle,
  workspace: rule.workspace, reportTo: rule.reportTo, assistant: rule.assistant,
  schedule: rule.schedule, budget: rule.budget, nextRunAt: rule.nextRunAt, nextTiming: rule.nextTiming,
  lastOccurrence: rule.lastOccurrence ? { scheduledAt: rule.lastOccurrence.scheduledAt, status: rule.lastOccurrence.status,
    taskId: rule.lastOccurrence.taskId } : undefined,
  canEdit: ['daily', 'weekly'].includes(rule.schedule.kind) && rule.status !== 'cancelled',
});

export async function workbenchFollowUp(runtime: LocalRuntime, meta: TaskMeta) {
  if (!canSchedule(meta)) return null;
  return { executor: meta.assistant?.name ?? 'Kada', routines: (await runtime.routines.list()).filter(rule => belongsTo(rule, meta)).map(project) };
}

export async function workbenchProjectRoutines(runtime: LocalRuntime, workspace: string) {
  const rules = (await runtime.routines.list()).filter(rule => rule.action === 'task' && rule.workspace === workspace);
  const sources = new Map<string, Awaited<ReturnType<LocalRuntime['workbenchRoutineSource']>>>();
  for (const { reportTo } of rules) {
    if (reportTo && !sources.has(reportTo)) sources.set(reportTo, await runtime.workbenchRoutineSource(reportTo, workspace));
  }
  return { routines: rules.flatMap(rule => {
    const source = rule.reportTo && sources.get(rule.reportTo);
    return source ? [{ ...project(rule), ...source }] : [];
  }) };
}

function fields(input: Record<string, unknown>, allowed: string[]) {
  if (Object.keys(input).some(key => !allowed.includes(key))) throw new RoutineError(400, '请使用当前工作台表单，不能更换来源或工作区。');
}

function requestId(input: Record<string, unknown>) {
  if (typeof input.requestId !== 'string' || !requestPattern.test(input.requestId)) throw new RoutineError(400, '无法识别本次操作，请重新打开定时设置。');
  return input.requestId;
}

function expectedRevision(input: Record<string, unknown>) {
  if (!Number.isSafeInteger(input.expectedRevision) || Number(input.expectedRevision) < 1) throw new RoutineError(400, '请重新打开当前日程后再保存。');
  return input.expectedRevision as number;
}

function schedule(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new RoutineError(400, '请选择频率、时间和时区。');
  const value = input as Record<string, unknown>;
  const keys = value.kind === 'weekly' ? ['kind', 'weekday', 'time', 'timeZone'] : ['kind', 'time', 'timeZone'];
  if (!['daily', 'weekly'].includes(String(value.kind)) || Object.keys(value).some(key => !keys.includes(key))) {
    throw new RoutineError(400, '此表单只支持每日或每周日程，其他触发设置请在原入口处理。');
  }
  try { return normalizeRoutineSchedule(input as RoutineSchedule); }
  catch { throw new RoutineError(400, '请核对星期、时间和时区后再保存。'); }
}

function details(input: Record<string, unknown>) {
  if (typeof input.objective !== 'string' || !input.objective.trim() || input.objective.length > 32_000 || input.objective.includes('\0')) {
    throw new RoutineError(400, '请填写 32000 字符以内的工作说明。');
  }
  if (!input.budget || typeof input.budget !== 'object' || Array.isArray(input.budget)) throw new RoutineError(400, '请填写每次运行的费用和时长上限。');
  const budget = input.budget as Record<string, unknown>;
  if (Object.keys(budget).some(key => !['maxEstimatedCostUsd', 'maxDurationMs', 'maxTotalTokens'].includes(key)) ||
    typeof budget.maxEstimatedCostUsd !== 'number' || !Number.isFinite(budget.maxEstimatedCostUsd) || budget.maxEstimatedCostUsd <= 0 ||
    !Number.isSafeInteger(budget.maxDurationMs) || Number(budget.maxDurationMs) <= 0 ||
    budget.maxTotalTokens !== undefined && (!Number.isSafeInteger(budget.maxTotalTokens) || Number(budget.maxTotalTokens) <= 0)) {
    throw new RoutineError(400, '每次费用和时长上限须大于 0；Token 上限须为正整数。');
  }
  return { objective: input.objective.trim(), schedule: schedule(input.schedule), budget: {
    maxEstimatedCostUsd: budget.maxEstimatedCostUsd, maxDurationMs: budget.maxDurationMs as number,
    ...(budget.maxTotalTokens === undefined ? {} : { maxTotalTokens: budget.maxTotalTokens as number }),
  } };
}

export async function workbenchRoutineRequest(runtime: LocalRuntime, meta: TaskMeta, method: string,
  id: string | undefined, action: string | undefined, input: Record<string, unknown>) {
  if (!canSchedule(meta)) throw new RoutineError(409, '请在支持定时跟进的原本机聊天中操作。');
  const list = () => runtime.routines.list();
  if (!id && method === 'GET') return { status: 200, data: await workbenchFollowUp(runtime, meta) };
  if (id === 'preview' && method === 'POST' && !action) {
    fields(input, ['schedule']);
    return { status: 200, data: runtime.routines.preview(schedule(input.schedule)) };
  }
  if (!id && method === 'POST') {
    fields(input, ['requestId', 'objective', 'schedule', 'budget']);
    const request = requestId(input);
    const values = details(input);
    const id = 'workbench-' + createHash('sha256').update(JSON.stringify([meta.id, request])).digest('hex');
    let rule: Routine;
    try { rule = await runtime.routines.create({ ...values, id,
      action: 'task', workspace: meta.workspace, reportTo: meta.id,
      ...(meta.assistant ? { assistant: { id: meta.assistant.id, revision: meta.assistant.revision } } : {}),
      budgetPolicy: 'pause', overlapPolicy: 'skip',
    }); } catch (error) {
      if (error instanceof RoutineError && error.status === 409) {
        const current = (await list()).find(rule => rule.id === id && belongsTo(rule, meta));
        if (current) return { status: 409, data: { error: '原请求对应的日程已存在，当前设置与提交内容不同。', current: project(current) } };
      }
      throw error;
    }
    return { status: 201, data: project(rule) };
  }
  const rule = (await list()).find(rule => rule.id === id && belongsTo(rule, meta));
  if (!rule) throw new RoutineError(404, '在当前工作区会话中找不到此日程。');
  if (method === 'GET' && !action) {
    const records = await runtime.routines.history(rule.id, true);
    const history = [...new Map(records.map(row => [row.id, row])).values()].slice(-5).reverse().map(row => ({
      id: row.id, scheduledAt: row.scheduledAt, status: row.status, taskId: row.taskId,
      taskStatus: row.taskStatus, taskSummary: row.taskSummary,
    }));
    return { status: 200, data: { ...project(rule), history } };
  }
  if (method !== 'POST') return { status: 405, data: { error: '此日程入口不支持该操作。' } };
  const request = requestId(input);
  const revision = expectedRevision(input);
  if (action === 'pause' || action === 'resume') {
    fields(input, ['requestId', 'expectedRevision']);
    const result = await runtime.routines[action](rule.id, { requestId: request, expectedRevision: revision });
    return { status: 200, data: project(result) };
  }
  if (action) throw new RoutineError(404, '当前日程没有此操作。');
  fields(input, ['requestId', 'expectedRevision', 'objective', 'schedule', 'budget']);
  if (!project(rule).canEdit) throw new RoutineError(409, '请从原入口处理此日程的触发设置。');
  const values = details(input);
  const inputFingerprint = createHash('sha256').update(JSON.stringify([meta.id, revision, values])).digest('hex');
  const result = await runtime.routines.update(rule.id, { ...rule, ...values,
    displayTitle: values.objective === rule.objective ? rule.displayTitle : undefined }, {
    requestId: request, expectedRevision: revision, inputFingerprint,
  });
  return { status: 200, data: project(result) };
}
