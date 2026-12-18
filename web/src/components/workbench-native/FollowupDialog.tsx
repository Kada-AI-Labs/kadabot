import { useEffect, useRef, useState } from 'react';
import { followUpBudget } from '../../../../src/follow-up-defaults';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';
import { ApiError, message } from '@/lib/api';
import { request, routinePath } from './api';
import type { FollowUpRule, TaskBudget } from './types';
import { AsyncButton, NativeDialog } from './shared';
import { nextScheduleTime } from './schedule-display';

export interface SchedulePreset {
  objective: string;
  kind: 'daily' | 'weekly';
  time: string;
  weekday?: number;
}
export interface ScheduleTarget {
  threadId: string;
  title: string;
  rule?: FollowUpRule;
  preset?: SchedulePreset;
}
type Values = {
  objective: string;
  schedule: { kind: 'daily' | 'weekly'; time: string; timeZone: string; weekday?: number };
  budget: TaskBudget;
};
function valuesFor(rule?: FollowUpRule, preset?: SchedulePreset): Values {
  const kind = rule ? (rule.schedule.kind === 'weekly' ? 'weekly' : 'daily') : (preset?.kind ?? 'daily');
  const weekday = rule
    ? (rule.schedule.kind === 'weekly' && typeof rule.schedule.weekday === 'number' ? rule.schedule.weekday : undefined)
    : (kind === 'weekly' ? (preset?.weekday ?? 1) : undefined);
  return {
    objective: rule?.objective ?? preset?.objective ?? '继续更新当前会话的报告，核对最新来源并交付。',
    schedule: {
      kind,
      time: typeof rule?.schedule.time === 'string' ? rule.schedule.time : (preset?.time ?? '09:00'),
      timeZone:
        typeof rule?.schedule.timeZone === 'string'
          ? rule.schedule.timeZone
          : Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(weekday !== undefined ? { weekday } : {}),
    },
    budget: rule?.budget ?? { ...followUpBudget },
  };
}
function matches(rule: FollowUpRule, values: Values) {
  return (
    rule.objective === values.objective &&
    rule.schedule.kind === values.schedule.kind &&
    rule.schedule.time === values.schedule.time &&
    rule.schedule.timeZone === values.schedule.timeZone &&
    ('weekday' in rule.schedule ? rule.schedule.weekday : undefined) === values.schedule.weekday &&
    rule.budget.maxDurationMs === values.budget.maxDurationMs &&
    rule.budget.maxEstimatedCostUsd === values.budget.maxEstimatedCostUsd &&
    rule.budget.maxTotalTokens === values.budget.maxTotalTokens
  );
}
function SchedulePreview({ threadId, schedule }: { threadId: string; schedule: Values['schedule'] }) {
  const [preview, setPreview] = useState<{ nextRunAt: string } | { error: string }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setPreview(undefined);
    const timer = setTimeout(async () => {
      try {
        const result = await request<{ nextRunAt: string }>(
          routinePath(threadId) + '/preview',
          { schedule },
          controller.signal,
        );
        if (!controller.signal.aborted) setPreview(result);
      } catch (error) {
        if (!controller.signal.aborted) setPreview({ error: message(error) });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [threadId, schedule, attempt]);

  if (preview && 'error' in preview) {
    return (
      <div className="flex items-center gap-2">
        <p role="alert" className="text-xs text-destructive">{preview.error}</p>
        <Button variant="ghost" size="xs" onClick={() => setAttempt(value => value + 1)}>
          重新计算
        </Button>
      </div>
    );
  }
  return (
    <p role="status" className="text-xs text-muted-foreground">
      {preview ? '下次运行 · ' + nextScheduleTime(preview.nextRunAt, schedule.timeZone) : '正在计算下次运行时间…'}
    </p>
  );
}

export function FollowupDialog({
  target,
  onClose,
  onSaved,
}: {
  target: ScheduleTarget;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [values, setValues] = useState(() => valuesFor(target.rule, target.preset)),
    [current, setCurrent] = useState(target.rule),
    [latest, setLatest] = useState<FollowUpRule>(),
    [error, setError] = useState('');
  const [pending, setPending] = useState(false),
    [busy, setBusy] = useState(false);
  const command = useRef<{
    path: string;
    body: object;
    id: string;
    values: Values;
    expectedStatus?: 'paused' | 'scheduled';
  }>(undefined);
  useEffect(() => {
    if (!target.rule) return;
    const controller = new AbortController();
    void request<FollowUpRule>(
      routinePath(target.threadId, target.rule.id),
      undefined,
      controller.signal,
    )
      .then((rule) => {
        setCurrent(rule);
        setValues(valuesFor(rule));
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(message(error));
      });
    return () => controller.abort();
  }, [target]);
  const close = (open: boolean) => {
    if (!open && !busy && !pending) onClose();
  };
  async function finish(expectedStatus?: 'paused' | 'scheduled') {
    command.current = undefined;
    setPending(false);
    toast.success(expectedStatus === 'paused' ? '日程已暂停' : expectedStatus === 'scheduled' ? '日程已恢复' : '日程已保存');
    await onSaved();
    onClose();
  }
  async function reconcile() {
    const saved = command.current;
    if (!saved) return;
    const { routines } = await request<{ routines: FollowUpRule[] }>(routinePath(target.threadId));
    const rule = routines.find((row) => row.id === saved.id);
    if (
      rule &&
      matches(rule, saved.values) &&
      (!saved.expectedStatus || rule.status === saved.expectedStatus)
    ) {
      return finish(saved.expectedStatus);
    }
    if (rule) setLatest(rule);
    setError(
      rule
        ? '已读取最新日程，保存内容存在差异。请采用最新版本后重新编辑。'
        : '尚未找到原请求的保存结果，可继续核对或重试原请求。',
    );
  }
  async function submitExisting() {
    const saved = command.current;
    if (!saved) return;
    setBusy(true);
    setError('');
    try {
      await request<FollowUpRule>(saved.path, saved.body);
      await finish(saved.expectedStatus);
    } catch (error) {
      setError(message(error));
      if (error instanceof ApiError && error.status < 500) {
        setPending(false);
        if (current)
          setLatest(await request<FollowUpRule>(routinePath(target.threadId, current.id)));
        command.current = undefined;
      } else setPending(true);
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    let id = current?.id;
    const requestId = crypto.randomUUID();
    if (!id) {
      const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(JSON.stringify([target.threadId, requestId])),
      );
      id =
        'workbench-' +
        [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    }
    command.current = {
      path: routinePath(target.threadId, current?.id),
      body: { requestId, ...(current ? { expectedRevision: current.revision } : {}), ...values },
      id,
      values,
    };
    await submitExisting();
  }
  async function changeStatus() {
    if (!current) return;
    const action = current.status === 'scheduled' ? 'pause' : 'resume';
    command.current = {
      path: routinePath(target.threadId, current.id) + '/' + action,
      body: { requestId: crypto.randomUUID(), expectedRevision: current.revision },
      id: current.id,
      values: valuesFor(current),
      expectedStatus: action === 'pause' ? 'paused' : 'scheduled',
    };
    await submitExisting();
  }
  const supported = !current || current.canEdit;
  const canPreview = !busy && !pending && supported && Boolean(values.schedule.timeZone.trim());
  const canSave = canPreview && Boolean(values.objective.trim()) &&
    values.budget.maxEstimatedCostUsd > 0 && values.budget.maxDurationMs > 0;
  return (
    <NativeDialog
      open
      onOpenChange={close}
      title={current ? '编辑日程' : '设置定时跟进'}
      description={`来源会话：${target.title}`}
    >
      <fieldset disabled={busy || pending} className="grid gap-4">
        <label className="native-field">
          工作说明
          <textarea
            rows={3}
            value={values.objective}
            onChange={(event) => setValues({ ...values, objective: event.target.value })}
            maxLength={32000}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="native-field">
            频率
            <select
              value={values.schedule.kind}
              onChange={(event) =>
                setValues({
                  ...values,
                  schedule: {
                    kind: event.target.value === 'weekly' ? 'weekly' : 'daily',
                    time: values.schedule.time,
                    timeZone: values.schedule.timeZone,
                    ...(event.target.value === 'weekly' ? { weekday: 1 } : {}),
                  },
                })
              }
            >
              <option value="daily">每天</option>
              <option value="weekly">每周</option>
            </select>
          </label>
          <label className="native-field">
            时间
            <input
              type="time"
              value={values.schedule.time}
              onChange={(event) =>
                setValues({ ...values, schedule: { ...values.schedule, time: event.target.value } })
              }
            />
          </label>
        </div>
        {values.schedule.kind === 'weekly' && (
          <label className="native-field">
            星期
            <select
              value={values.schedule.weekday ?? 1}
              onChange={(event) =>
                setValues({
                  ...values,
                  schedule: { ...values.schedule, weekday: Number(event.target.value) },
                })
              }
            >
              {['周日', '周一', '周二', '周三', '周四', '周五', '周六'].map((day, index) => (
                <option key={day} value={index}>
                  {day}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="native-field">
          时区
          <input
            value={values.schedule.timeZone}
            onChange={(event) =>
              setValues({
                ...values,
                schedule: { ...values.schedule, timeZone: event.target.value },
              })
            }
          />
        </label>
        {canPreview && <SchedulePreview threadId={target.threadId} schedule={values.schedule} />}
        <div className="grid grid-cols-2 gap-3">
          <label className="native-field">
            每次费用上限（USD）
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={values.budget.maxEstimatedCostUsd}
              onChange={(event) =>
                setValues({
                  ...values,
                  budget: { ...values.budget, maxEstimatedCostUsd: Number(event.target.value) },
                })
              }
            />
          </label>
          <label className="native-field">
            每次时限（分钟）
            <input
              type="number"
              min="1"
              value={values.budget.maxDurationMs / 60000}
              onChange={(event) =>
                setValues({
                  ...values,
                  budget: { ...values.budget, maxDurationMs: Number(event.target.value) * 60000 },
                })
              }
            />
          </label>
        </div>
        <label className="native-field">
          Token 上限（可选）
          <input
            type="number"
            min="1"
            value={values.budget.maxTotalTokens ?? ''}
            onChange={(event) =>
              setValues({
                ...values,
                budget: {
                  ...values.budget,
                  maxTotalTokens: event.target.value ? Number(event.target.value) : undefined,
                },
              })
            }
          />
        </label>
      </fieldset>
      {!supported && (
        <p className="text-xs text-muted-foreground">此日程的触发设置请在原入口处理。</p>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      {pending && (
        <div className="flex gap-2">
          <AsyncButton variant="outline" action={reconcile}>
            核对保存结果
          </AsyncButton>
          <AsyncButton variant="outline" action={submitExisting}>
            重试原请求
          </AsyncButton>
        </div>
      )}
      {latest && (
        <Button
          variant="outline"
          onClick={() => {
            setCurrent(latest);
            setValues(valuesFor(latest));
            setLatest(undefined);
            setError('');
            setPending(false);
            command.current = undefined;
          }}
        >
          采用最新设置
        </Button>
      )}
      <footer className="flex flex-wrap justify-end gap-2 border-t pt-4">
        {current && ['scheduled', 'paused'].includes(current.status) && (
          <AsyncButton disabled={pending || busy} variant="ghost" action={changeStatus}>
            {current.status === 'scheduled' ? '暂停日程' : '恢复日程'}
          </AsyncButton>
        )}
        <Button variant="outline" disabled={busy || pending} onClick={onClose}>
          取消
        </Button>
        <AsyncButton className="native-primary" disabled={!canSave} action={save}>
          保存日程
        </AsyncButton>
      </footer>
    </NativeDialog>
  );
}
