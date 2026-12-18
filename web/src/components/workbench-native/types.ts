// JSON projections of src/workbench-access.ts; no Node/Pi runtime ships to the browser.
export type ExecutionMode = 'direct' | 'confirm';
export interface ModelRef {
  provider: string;
  modelId: string;
}
export interface ThreadMessage {
  sequence: number;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  html?: string;
  streaming?: boolean;
}
export type ActivityItem =
  | { id: string; kind: 'thinking'; text: string }
  | { id: string; kind: 'tool'; name: string; text: string; callId?: string; output?: string; running?: boolean };
export interface UserQuestion {
  id: string;
  text: string;
  options: string[];
  detail?: string;
  createdAt: number;
  credential?: unknown;
  browserSignIn?: string;
}
export interface QuestionHistoryItem extends Omit<UserQuestion, 'credential' | 'browserSignIn'> {
  status: 'answered' | 'ended';
  answer?: { text: string };
  answerSequence?: number;
}
export interface TaskBudget {
  maxEstimatedCostUsd: number;
  maxDurationMs: number;
  maxTotalTokens?: number;
}
export interface BriefData {
  revision: number;
  outcome: string;
  deliverables: string[];
  inputs: string[];
  scope: string[];
  assumptions: string[];
  questions: string[];
  criteria: { text: string; method: string; verification?: { command: string } }[];
  budget: TaskBudget;
}
export interface ApprovalItem {
  id: string;
  status: string;
  digest: string;
  connection: string;
  tool: string;
  arguments: Record<string, unknown>;
  source?: { name: string };
  createdAt?: number;
  expiresAt: number;
  decision?: unknown;
  result?: string;
}
export interface DeliveryFile {
  index: number;
  name: string;
  state: string;
  bytes?: number;
  sha256?: string;
  deliveryId?: string;
  completedAt?: number;
}
export interface QueueItem {
  id: string;
  message: string;
  budget: TaskBudget;
  status: string;
  createdAt?: number;
  error?: string;
  stateVersion: string;
  canCancel?: boolean;
  canRetry?: boolean;
  canEdit?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  canStop?: boolean;
}
export interface WorkQueueData {
  offset: number;
  total: number;
  previousOffset: number | null;
  nextOffset: number | null;
  orderVersion: string;
  poll: boolean;
  current: { id: string; stateVersion: string; canStop: boolean } | null;
  items: QueueItem[];
}
export type RoutineSchedule =
  | { kind: 'daily'; time: string; timeZone: string }
  | { kind: 'weekly'; time: string; timeZone: string; weekday: number }
  | { kind: string; [key: string]: unknown };
export interface FollowUpRule {
  id: string;
  revision: number;
  status: 'scheduled' | 'paused' | 'completed' | 'cancelled';
  objective: string;
  displayTitle?: string;
  workspace: string;
  reportTo: string;
  schedule: RoutineSchedule;
  budget: TaskBudget;
  nextRunAt?: string;
  nextTiming?: unknown;
  canEdit: boolean;
  sourceId?: string;
  sourceTitle?: string;
  executor?: string;
  lastOccurrence?: { scheduledAt: string; status: string; taskId?: string };
  history?: {
    id: string;
    scheduledAt: string;
    status: string;
    taskId?: string;
    taskStatus?: string;
    taskSummary?: string;
  }[];
}
export interface ThreadDetail {
  streamTools?: { base: ActivityItem[]; updates: ReadonlyMap<ActivityItem, ActivityItem> };
  streamPrefix?: { messages: ThreadMessage[]; activity: ActivityItem[] };
  streamRunning?: boolean;
  id: string;
  title: string;
  status: string;
  workspace: string;
  archived: boolean;
  executionMode: ExecutionMode;
  thread?: { sourceWorkspace?: string; [key: string]: unknown };
  model?: ModelRef;
  thinkingLevel?: string;
  assistant?: { id: string; revision: number; name: string };
  needsResume: boolean;
  brief: BriefData | null;
  briefDigest?: string;
  question: string | null;
  userQuestion?: UserQuestion;
  questionHistory: QuestionHistoryItem[];
  reason: string | null;
  messages: ThreadMessage[];
  activity: ActivityItem[];
  before: number | null;
  budget: {
    estimatedCostUsd: number;
    costLimit: number | null;
    priceKnown: boolean;
    totalTokens: number;
  };
  progress: {
    steps: { title: string; status: string }[];
    tools: { id: string; name: string; worker: boolean }[];
  };
  control: string;
  delivery: { summary: string; html?: string; verification: string } | null;
  approvals: ApprovalItem[];
  workQueue: WorkQueueData | null;
  files: DeliveryFile[];
  followUp: { executor: string; routines: FollowUpRule[] } | null;
}
export interface ThreadSummary {
  id: string;
  title: string;
  status: string;
  group: string;
  createdAt: number;
  summary?: string;
  assistant?: string;
}
export interface DailyBrief {
  enabled: boolean;
  settings?: { morning: string; timeZone: string };
  card?: { rows: { key: string; taskId?: string; title: string; detail: string }[] } | null;
}
export interface DirectoryPayload {
  workspace: string;
  project: string;
  threads: ThreadSummary[];
  preferences: { executionMode: ExecutionMode; profile?: import('../../../../src/companion-profile').CompanionProfile };
  feedUnread: number;
  inbox: { taskId?: string; readAt?: number }[];
  brief: DailyBrief;
  model: ModelRef | null;
  models: (ModelRef & { name: string; configured?: boolean; thinkingLevels?: string[] })[];
  voiceCallAvailable: boolean;
  voiceNoteAvailable: boolean;
}
export interface OverviewPayload {
  pending: ThreadSummary[];
  running: ThreadSummary[];
  delivered: (ThreadSummary & { completedAt: number; files: DeliveryFile[] })[];
  upcoming: { id: string; title: string; dueAt?: string; dueDate?: string; timeZone?: string }[];
  counts: { open: number; parked: number; done: number };
}
export interface FeedPost {
  id: string;
  day: string;
  index: number;
  kind: string;
  emoji?: string;
  title: string;
  summary: string;
  sourceLabel?: string;
  sourceUrl?: string;
  taskId?: string;
  prompt?: string;
  createdAt: number;
  liked: boolean;
  artifact?: { taskId: string; index: number; name: string; sha256?: string };
}
export interface FeedSettings {
  enabled: boolean;
  scheduleTime: string;
  timeZone: string;
  instructions: string;
  lastGeneratedAt?: number;
}
export interface FeedPayload {
  posts: FeedPost[];
  settings: FeedSettings;
  unreadCount: number;
}
export interface ReportSection {
  id: string;
  title: string;
  text?: string;
  chart?: {
    unit: string;
    max: number;
    note?: string;
    items: { label: string; value: number; highlight?: boolean }[];
  };
  table?: { columns: string[]; rows: string[][] };
  sources?: { name: string; artifact: number; note?: string }[];
}
export interface ReportPayload {
  kind: 'report';
  report: {
    title: string;
    subtitle?: string;
    description?: string;
    summary: string;
    sections: ReportSection[];
  };
  sources: { index: number; name?: string; state: string; sha256?: string; deliveryId?: string }[];
  downloadUrl: string;
}
export type FilePreview =
  | { kind: 'text'; text: string }
  | { kind: 'page'; url: string; openUrl: string }
  | { kind: 'file' }
  | ReportPayload;
export interface PreviewTarget {
  threadId: string;
  file: DeliveryFile;
}
export interface ChatDraft {
  text: string;
  reference: string;
  attachmentName: string;
  quote: string;
}
export type DraftUpdate = ChatDraft | ((previous: ChatDraft) => ChatDraft);
export const emptyDraft = (): ChatDraft => ({
  text: '',
  reference: '',
  attachmentName: '',
  quote: '',
});
export const liveStatuses = new Set([
  'running',
  'preparing',
  'verifying',
  'queued',
  'initializing',
]);
export const statusLabels: Record<string, string> = {
  running: '正在进行',
  preparing: '准备方案',
  verifying: '核验中',
  queued: '排队中',
  initializing: '正在启动',
  completed: '已交付',
  answered: '已答复',
  waiting_user: '等待答复',
  waiting_assistant: '等待助手',
  awaiting_confirmation: '待确认方案',
  clarifying: '待补充',
  paused: '已暂停',
  cancelled: '已取消',
  blocked: '遇到阻碍',
  budget_limited: '额度已用尽',
  needs_attention: '需要处理',
  failed: '执行失败',
  interrupted: '已停止',
  active: '进行中',
};
