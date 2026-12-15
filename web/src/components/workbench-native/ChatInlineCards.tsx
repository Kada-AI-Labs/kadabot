// Suparagent approval/receipt and Rakazo artifact patterns, adapted to Kada's
// original digest, revision, file identity and queue contracts (Apache-2.0).
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChartColumn,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Square,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { parseUserMessage, toolLabels } from '@/lib/chat-transcript';
import { request, threadPath } from './api';
import type {
  ApprovalItem,
  DeliveryFile,
  FollowUpRule,
  PreviewTarget,
  QuestionHistoryItem,
  QueueItem,
  TaskBudget,
  ThreadDetail,
  WorkQueueData,
} from './types';
import { liveStatuses, statusLabels } from './types';
import { AsyncButton, FileIcon, Fold, NativeDialog, when } from './shared';
import { Prose } from './Prose';
import { WorkingStatusBar } from './ChatTranscript';

export type ThreadAction = (action: string, body?: unknown) => Promise<void>;
const frame = 'native-conversation-card';
export function BriefConfirmationCard({
  task,
  act,
  prefill,
}: {
  task: ThreadDetail;
  act: ThreadAction;
  prefill: (text: string) => void;
}) {
  const brief = task.brief;
  if (!brief) return null;
  const status = task.status === 'awaiting_confirmation' ? '等待确认'
    : task.status === 'completed' ? '已完成'
    : statusLabels[task.status] ?? task.status;
  return (
    <section className={`${frame} native-brief`} data-testid="brief-card">
      <div className="native-card-label">
        <FileCheck2 className="size-4" />
        任务方案
        <span className="native-brief-state" data-state={task.status}>{status}</span>
      </div>
      <h2>{brief.outcome}</h2>
      <div className="native-brief-files">
        {brief.deliverables.map((name) => (
          <span key={name} className="native-chip">
            <FileIcon name={name} />
            {name}
          </span>
        ))}
        <span className="native-chip native-budget">
          <Clock />
          预算上限 ${brief.budget.maxEstimatedCostUsd} ·{' '}
          {Math.round(brief.budget.maxDurationMs / 60000)} 分钟
        </span>
      </div>
      {task.status === 'awaiting_confirmation' && !task.archived && (
        <div className="native-brief-actions">
          <AsyncButton
            className="native-primary"
            disabled={task.control !== 'active'}
            action={() => act('confirm', { revision: brief.revision, digest: task.briefDigest })}
          >
            按此方案直接开始
          </AsyncButton>
          <Button variant="outline" onClick={() => prefill('调整分析范围或输出格式：')}>
            调整范围或格式
          </Button>
          <Button variant="ghost" onClick={() => prefill('调整任务预算：')}>
            调整预算
          </Button>
        </div>
      )}
      <Fold label="查看完整方案与验收标准" className="native-brief-details">
        <dl className="space-y-3 py-3 text-xs">
          {(
            [
              ['执行范围', brief.scope],
              ['验收标准', brief.criteria.map((c) => c.text)],
              ['输入资料', brief.inputs],
              ['假设', brief.assumptions],
              ['待补充', brief.questions],
            ] as const
          ).map(([label, values]) => (
            <div key={label}>
              <dt className="mb-1 text-muted-foreground">{label}</dt>
              <dd>{values.join('；') || '无'}</dd>
            </div>
          ))}
        </dl>
        {brief.criteria
          .flatMap((c) => (c.verification ? [c.verification.command] : []))
          .map((command) => (
            <pre key={command} className="native-code p-3 text-xs whitespace-pre-wrap">
              {command}
            </pre>
          ))}
        <Fold label="原始方案审计">
          <pre className="native-code max-h-64 overflow-auto p-3 text-[11px] whitespace-pre-wrap break-words">
            {JSON.stringify(
              { brief, digest: task.briefDigest, workspace: task.workspace, budget: task.budget },
              null,
              2,
            )}
          </pre>
        </Fold>
      </Fold>
    </section>
  );
}
export function ActiveQuestionCard({
  task,
  answer,
  prefill,
  busy,
}: {
  task: ThreadDetail;
  answer: (text: string) => Promise<void>;
  prefill: (text: string) => void;
  busy: boolean;
}) {
  const question = task.userQuestion;
  return (
    <section className={`${frame} native-question`} data-testid="question-card">
      <p className="native-card-label">
        <Clock className="size-4" />
        需要你补充
      </p>
      <h2 className="text-[15px] leading-6 font-medium">{question?.text ?? task.question}</h2>
      {question?.detail && (
        <p className="mt-2 text-xs leading-6 text-muted-foreground">{question.detail}</p>
      )}
      {question?.credential || question?.browserSignIn ? (
        <p className="mt-3 text-sm text-muted-foreground">请在本机终端接回会话并处理该请求。</p>
      ) : (
        <div className="mt-3 grid gap-2">
          {question?.options.map((option, index) => (
            <AsyncButton
              key={index}
              variant="outline"
              className="native-choice"
              disabled={busy || task.archived || task.control !== 'active'}
              action={() => answer(option)}
            >
              <span className="native-choice-index">{index + 1}</span>
              <span className="min-w-0 flex-1">{option}</span>
              <ArrowRight aria-hidden="true" />
            </AsyncButton>
          ))}
          <Button variant="ghost" className="native-choice-other" onClick={() => prefill('')}>
            <Pencil />输入其他想法…
          </Button>
        </div>
      )}
    </section>
  );
}
export function QuestionReceiptCard({ question }: { question: QuestionHistoryItem }) {
  const clean = question.answer ? parseUserMessage(question.answer.text) : undefined;
  return (
    <div
      className="native-receipt text-[12px]"
      data-testid="question-receipt"
    >
      <Fold
        label={
          <>
            <Check className="size-3" />
            {question.status === 'answered' ? '已答复' : '问题已结束'} · {question.text}
          </>
        }
      >
        <p className="py-2 leading-6 whitespace-pre-wrap">
          {clean
            ? clean.body || clean.attachments.map((a) => a.displayName).join(', ')
            : '该问题已结束，无需继续答复。'}
        </p>
      </Fold>
    </div>
  );
}
export function ApprovalCard({
  approval,
  task,
  act,
}: {
  approval: ApprovalItem;
  task: ThreadDetail;
  act: ThreadAction;
}) {
  const pending = approval.status === 'pending' && !approval.decision;
  const body = (
    <>
      <p className="native-approval-identity">
        <strong>{approval.connection}</strong>
        {toolLabels[approval.tool] && <span>{toolLabels[approval.tool]}</span>}
        <code>{approval.tool}</code>
      </p>
      <pre className="native-approval-args" aria-label="操作参数" tabIndex={0}>
        {JSON.stringify(approval.arguments, null, 2)}
      </pre>
      <p className="native-approval-scope">
        工作区 · {task.workspace}
        <br />
        {approval.source ? '来自 ' + approval.source.name : '来自当前对话'} · 仅对本次所示参数生效
        {pending && <span className="inline-block"> · 有效至 {when(approval.expiresAt)}</span>}
      </p>
      {approval.result && <p className="mt-2 text-xs">{approval.result}</p>}
    </>
  );
  return pending ? (
    <section className={`${frame} native-approval-card`} data-testid="approval-card">
      <h2 className="flex items-center gap-2">
        <ShieldCheck className="native-approval-icon" />
        需要你批准操作
      </h2>
      {body}
      <div className="mt-4 flex gap-2">
        {(['allow', 'deny'] as const).map((decision) => (
          <AsyncButton
            key={decision}
            className={decision === 'allow' ? 'native-primary' : 'native-deny'}
            variant={decision === 'allow' ? 'default' : 'outline'}
            disabled={task.archived || task.control !== 'active'}
            action={() =>
              act('approvals/' + approval.id + '/' + decision, { digest: approval.digest })
            }
          >
            {decision === 'allow' ? '批准' : '拒绝'}
          </AsyncButton>
        ))}
      </div>
    </section>
  ) : (
    <div className="native-receipt">
      <Fold
        label={
          <>
            <Check className="size-3" />
            {approval.tool} ·{' '}
            {{
              allowed: '已允许一次',
              completed: '已执行',
              denied: '已拒绝',
              expired: '已过期',
              uncertain: '结果待核对',
              stale: '任务已变化',
              dispatching: '正在执行',
            }[approval.status] ?? approval.status}
          </>
        }
      >
        {body}
      </Fold>
    </div>
  );
}
function fileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B';
  const unit = bytes < 1024 ** 2 ? 1 : bytes < 1024 ** 3 ? 2 : 3;
  return (bytes / 1024 ** unit).toLocaleString('zh-CN', { maximumFractionDigits: 1 }) +
    ' ' + ['B', 'KiB', 'MiB', 'GiB'][unit];
}

export function ArtifactFileCard({
  threadId,
  file,
  onPreview,
  source,
}: {
  threadId: string;
  file: DeliveryFile;
  onPreview: (target: PreviewTarget) => void;
  source?: { title: string; completedAt: number };
}) {
  const available = file.state === 'verified' && Boolean(file.sha256),
    report = /\.report\.json$/i.test(file.name);
  const name = file.name.split(/[\\/]/).at(-1) ?? file.name;
  const kind = report ? 'report' : /\.(png|jpe?g|gif|webp|svg)$/i.test(name) ? 'image'
    : /\.(csv|tsv|xlsx?)$/i.test(name) ? 'sheet'
    : /\.(html?|json|[jt]sx?|py|css)$/i.test(name) ? 'code' : 'document';
  const type = report ? '交互报告' : name.match(/\.([a-z0-9]{1,8})$/i)?.[1]?.toUpperCase() ?? '文件';
  return (
    <Button
      variant="ghost"
      className="native-artifact"
      data-kind={kind}
      title={file.name}
      disabled={!available}
      onClick={() => onPreview({ threadId, file })}
      data-testid={report ? 'report-file' : 'delivery-file'}
    >
      <span className="native-file-well">
        {report ? <ChartColumn /> : <FileIcon name={name} />}
      </span>
      <span className="native-file-info">
        <strong className="block truncate">{name}</strong>
        <span className="native-file-meta">
          <span>{type}</span>
          {available && file.bytes !== undefined && <span>{fileSize(file.bytes)}</span>}
          <span className="native-file-status">
            {available && <CheckCircle2 aria-hidden="true" />}
            {available
              ? file.deliveryId
                ? `历史交付 · ${when(file.completedAt)}`
                : '已验证'
              : file.deliveryId
                ? '原核验文件不可用'
                : '已在验收后变化'}
          </span>
        </span>
      </span>
      {available && <><span className="sr-only">{report ? '查看报告' : '查看文件'}</span><ChevronRight aria-hidden="true" /></>}
      {source && (
        <span className="native-file-source">
          <span className="truncate" title={source.title}>{source.title}</span>
          <time dateTime={new Date(source.completedAt).toISOString()}>{when(source.completedAt)}</time>
        </span>
      )}
    </Button>
  );
}
export function DeliveryCard({
  task,
  onPreview,
}: {
  task: ThreadDetail;
  onPreview: (target: PreviewTarget) => void;
}) {
  if (!task.delivery) return null;
  const files = task.files.filter((file) => !file.deliveryId);
  return (
    <section className={`${frame} native-delivery-card`} data-testid="delivery-card">
      <p className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
        <CheckCircle2 className="size-4" />
        本次交付
      </p>
      <Prose html={task.delivery.html} text={task.delivery.summary} />
      <Fold label={`已验收 · ${files.length} 个文件`} className="my-3">
        <p className="py-2 text-xs leading-6 whitespace-pre-wrap text-muted-foreground">
          {task.delivery.verification}
        </p>
      </Fold>
      <div className="grid gap-2">
        {files.map((file) => (
          <ArtifactFileCard key={file.index} threadId={task.id} file={file} onPreview={onPreview} />
        ))}
      </div>
    </section>
  );
}
export function DeliveryHistorySection({
  task,
  onPreview,
}: {
  task: ThreadDetail;
  onPreview: (target: PreviewTarget) => void;
}) {
  const files = task.files.filter((file) => file.deliveryId);
  if (!files.length) return null;
  return (
    <Fold label={`历史交付 · ${files.length} 个文件`}>
      <div className="grid gap-2 pt-2">
        {files.map((file) => (
          <ArtifactFileCard
            key={file.deliveryId + ':' + file.index}
            threadId={task.id}
            file={file}
            onPreview={onPreview}
          />
        ))}
      </div>
    </Fold>
  );
}
export function FollowupInlineCard({
  task,
  onSchedule,
  prefill,
}: {
  task: ThreadDetail;
  onSchedule: (rule?: FollowUpRule) => void;
  prefill: (text: string) => void;
}) {
  const [choice, setChoice] = useState('keep');
  if (!task.followUp || !['completed', 'answered'].includes(task.status)) return null;
  return (
    <section className="px-1 py-1" data-testid="followup-inline">
      <p className="mb-3 text-xs text-muted-foreground">接下来</p>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px]">
        {[
          ['schedule', '定时更新报告'],
          ['continue', '继续补充'],
          ['keep', '保留本次结果'],
        ].map(([value, label]) => (
          <label key={value} className="flex items-center gap-1.5">
            <input
              type="radio"
              name="after-delivery"
              value={value}
              checked={choice === value}
              onChange={() => {
                setChoice(value!);
                if (value === 'schedule') onSchedule();
                if (value === 'continue') prefill('请继续补充：');
              }}
            />
            {label}
          </label>
        ))}
      </div>
      {task.followUp.routines.map((rule) => (
        <button
          key={rule.id}
          className="mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs"
          onClick={() => onSchedule(rule)}
        >
          <Clock className="size-3.5" />
          <span className="max-w-60 truncate">{rule.objective}</span>
          <span className="text-muted-foreground">
            {rule.status === 'scheduled'
              ? when(rule.nextRunAt)
              : (statusLabels[rule.status] ?? rule.status)}
          </span>
        </button>
      ))}
    </section>
  );
}
export function RunControlBar({ task, act }: { task: ThreadDetail; act: ThreadAction }) {
  const [cancel, setCancel] = useState(false);
  if (task.archived) return <p className="text-xs text-muted-foreground">会话已归档，只读。</p>;
  const live = liveStatuses.has(task.status);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-xs">
        {live ? (
          <WorkingStatusBar
            since={task.messages.at(-1)?.timestamp ?? Date.now()}
            tool={task.progress.tools[0]?.name}
          />
        ) : (
          <span className="text-muted-foreground">
            {statusLabels[task.status] ?? task.status}
            {task.reason && ` · ${task.reason}`}
          </span>
        )}
        <span className="ml-auto tabular-nums text-[11px] text-muted-foreground">
          {task.budget.totalTokens.toLocaleString()} tokens
          {task.budget.priceKnown && ` · $${task.budget.estimatedCostUsd.toFixed(3)}`}
        </span>
        {live && (
          <AsyncButton size="sm" variant="ghost" action={() => act('pause', {})}>
            暂停
          </AsyncButton>
        )}
        {(task.status === 'paused' || task.status === 'budget_limited' || task.needsResume) && (
          <AsyncButton size="sm" variant="outline" action={() => act('resume', {})}>
            恢复{task.needsResume ? '额度' : ''}
          </AsyncButton>
        )}
        {!['completed', 'answered', 'cancelled'].includes(task.status) && (
          <Button size="sm" variant="ghost" onClick={() => setCancel(true)}>
            取消
          </Button>
        )}
      </div>
      {task.progress.steps.length > 0 && live && (
        <Fold label={`执行进度 · ${task.progress.steps.length} 步`}>
          <ul className="space-y-2 py-2 text-xs text-muted-foreground">
            {task.progress.steps.map((step, i) => (
              <li key={i} className="flex gap-2">
                {step.status === 'completed' ? (
                  <Check className="size-3" />
                ) : (
                  <span className="tabular-nums">{i + 1}.</span>
                )}
                {step.title}
              </li>
            ))}
          </ul>
        </Fold>
      )}
      <AlertDialog open={cancel} onOpenChange={setCancel}>
        <AlertDialogContent>
          <AlertDialogTitle>取消{task.workQueue ? '全部工作' : '任务'}？</AlertDialogTitle>
          <AlertDialogDescription>
            当前执行将停止{task.workQueue ? '，未完成的待办也会取消' : ''}
            。历史消息与已交付文件会保留。
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>保留任务</AlertDialogCancel>
            <AsyncButton
              variant="destructive"
              action={async () => {
                await act('cancel', {});
                setCancel(false);
              }}
            >
              确认取消
            </AsyncButton>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
export function WorkQueuePanel({
  queue,
  threadId,
  refresh,
}: {
  queue: WorkQueueData;
  threadId: string;
  refresh: (offset?: number) => Promise<void>;
}) {
  const [editing, setEditing] = useState<QueueItem>(),
    [text, setText] = useState(''),
    [budget, setBudget] = useState<TaskBudget>({ maxEstimatedCostUsd: 1, maxDurationMs: 120000 });
  const pending = useRef(new Map<string, string>()),
    [accepted, setAccepted] = useState<string[]>([]);
  async function decide(
    item: Pick<QueueItem, 'id' | 'stateVersion'>,
    action: string,
    details: object = {},
  ) {
    const intent = JSON.stringify([threadId, item.id, item.stateVersion, action, details]);
    const requestId = pending.current.get(intent) ?? crypto.randomUUID();
    pending.current.set(intent, requestId);
    await request(threadPath(threadId) + '/queue/' + item.id + '/' + action, {
      requestId,
      stateVersion: item.stateVersion,
      ...details,
    });
    setAccepted((previous) => [...previous, item.stateVersion]);
    if (action === 'edit') setEditing(undefined);
    await refresh().catch(() => toast.info('操作已完成，暂时无法读取队列。'));
  }
  return (
    <div className="native-queue mx-auto w-full max-w-[740px] px-6">
      <Fold label={`工作队列 · ${queue.total} 项`}>
        <div className="max-h-48 overflow-y-auto pb-3 text-xs">
          {queue.current?.canStop && (
            <AsyncButton size="sm" variant="ghost" action={() => decide(queue.current!, 'stop')}>
              <Square className="size-3" />
              停止当前工作
            </AsyncButton>
          )}
          {queue.items.map((item) => (
            <div key={item.id} className="flex min-w-0 flex-wrap items-center gap-1 border-b py-2">
              <p className="mr-2 min-w-0 flex-1 truncate">{parseUserMessage(item.message).body}</p>
              {item.error && <p className="w-full text-destructive">{item.error}</p>}
              {item.canEdit && (
                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label="编辑待办"
                  onClick={() => {
                    setEditing(item);
                    setText(item.message);
                    setBudget(item.budget);
                  }}
                >
                  <Pencil />
                </Button>
              )}
              {[
                { name: 'up', label: '上移', allowed: item.canMoveUp, icon: ArrowUp },
                { name: 'down', label: '下移', allowed: item.canMoveDown, icon: ArrowDown },
                { name: 'retry', label: '继续准备', allowed: item.canRetry, icon: RotateCcw },
                { name: 'cancel', label: '取消待办', allowed: item.canCancel, icon: X },
              ].map(
                (control) =>
                  control.allowed && (
                    <AsyncButton
                      key={control.name}
                      size="icon-xs"
                      variant="ghost"
                      aria-label={control.label}
                      disabled={accepted.includes(item.stateVersion)}
                      action={() =>
                        decide(
                          item,
                          control.name,
                          ['up', 'down'].includes(control.name)
                            ? { orderVersion: queue.orderVersion }
                            : {},
                        )
                      }
                    >
                      <control.icon />
                    </AsyncButton>
                  ),
              )}
            </div>
          ))}
          <div className="mt-2 flex justify-between">
            {queue.previousOffset !== null && (
              <AsyncButton size="sm" variant="ghost" action={() => refresh(queue.previousOffset!)}>
                上一页
              </AsyncButton>
            )}
            {queue.nextOffset !== null && (
              <AsyncButton size="sm" variant="ghost" action={() => refresh(queue.nextOffset!)}>
                下一页
              </AsyncButton>
            )}
          </div>
        </div>
      </Fold>
      <NativeDialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(undefined);
        }}
        title="编辑待办"
      >
        <label className="native-field">
          工作要求
          <textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="native-field">
            费用上限（USD）
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={budget.maxEstimatedCostUsd}
              onChange={(event) =>
                setBudget({ ...budget, maxEstimatedCostUsd: Number(event.target.value) })
              }
            />
          </label>
          <label className="native-field">
            时长（分钟）
            <input
              type="number"
              min="1"
              value={budget.maxDurationMs / 60000}
              onChange={(event) =>
                setBudget({ ...budget, maxDurationMs: Number(event.target.value) * 60000 })
              }
            />
          </label>
        </div>
        <label className="native-field">
          Token 上限（可选）
          <input
            type="number"
            min="1"
            value={budget.maxTotalTokens ?? ''}
            onChange={(event) =>
              setBudget({
                ...budget,
                maxTotalTokens: event.target.value ? Number(event.target.value) : undefined,
              })
            }
          />
        </label>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setEditing(undefined)}>
            取消
          </Button>
          <AsyncButton
            disabled={!text.trim() || budget.maxEstimatedCostUsd <= 0 || budget.maxDurationMs <= 0}
            action={async () => {
              if (editing) await decide(editing, 'edit', { message: text, budget });
            }}
          >
            保存待办
          </AsyncButton>
        </div>
      </NativeDialog>
    </div>
  );
}
