import type { Conversation, EntryId, Extension, Harness } from '@earendil-works/pi-durable';
import type { openNodeSqliteStorage } from '@earendil-works/pi-durable/storage/sqlite/node';
import type { Models, ModelThinkingLevel } from '@earendil-works/pi-ai';
import type { ModelRef } from '../config.js';
import type { Workspace } from '../workspace.js';
import type { SerialQueue } from '../util.js';
import type { AcceptanceCheck } from '../checks.js';
import type { ComputerBridge } from '../computer.js';
import type { MethodStore } from '../learning.js';
import type { SkillSelection, SkillState, SkillStore } from '../skills.js';
import type { DiscoveryOptions, LocalContext } from '../discovery.js';
import type { McpPin, McpWatchChange } from '../mcp-tools.js';
import type { GmailMutation, RoutineGmailMatch } from '../project-gmail.js';
import type { CalendarMutation, RoutineCalendarMatch } from '../project-calendars.js';
import type { EventIdentity, LocalRoutineOptions, RoutineInput, RoutinePreviousRun } from '../routines.js';
import type { RoutineHttpNetwork } from '../routine-http.js';
import type { WorkItemLink } from '../work-items.js';
import type { RemoteComputerPeer, RemoteComputerRouteInfo } from '../remote-computer-work.js';
import type { SavedPages } from '../saved-pages.js';
import type { InputImage } from '../input-images.js';
import type { approvalViews, MemberApprovalHooks } from '../approvals.js';
import type { GithubIssue, GithubPullRequest } from '../github-routine-events.js';
import type { RoutineFilesChange } from '../routine-files.js';
import type { MemberAppPin } from '../member-apps.js';
import type { CredentialNetwork } from '../application-credentials.js';
import type { AssistantCollaboratorPin, AssistantDirectoryScope, AssistantPin } from '../assistants.js';
import type { createRoomBrowsers } from '../assistant-rooms.js';
import type { VoiceSynthesizer, VoiceTranscriber } from '../voice-notes.js';
import type { TaskThread } from '../task-threads.js';

export type Control = 'active' | 'paused' | 'cancelled' | 'budget_limited';
export type RemoteTaskControl = 'pause' | 'continue' | 'cancel';
export type SourceApprovalView = Awaited<ReturnType<typeof approvalViews>>[number] & { source?: { taskId: string; name: string } };
export type RemoteTaskScope = { workspace: string } | 'shared-work-item' | 'shared-thread';

export class TaskConflictError extends Error {
  readonly status = 409;
}

export interface RoomSummary {
  id: string;
  title: string;
  workspace: string;
  control: Control;
  createdAt: number;
  revision: number;
  members: Array<{
    id: string;
    revision: number;
    name: string;
    model: AssistantCollaboratorPin['model'];
    workspace?: string;
    memory?: { scope: 'shared' | 'isolated'; tools: string[] };
  }>;
}

export interface TaskMeta {
  id: string;
  assistant?: AssistantPin;
  collaborators?: AssistantCollaboratorPin[];
  assistantDirectory?: AssistantDirectoryScope;
  assistantDirectoryRevision?: number;
  assistantDirectoryDeadline?: number;
  assistantDirectoryChange?: { requestId: string; fingerprint: string; digest: string; replacedScope?: string[] };
  assistantDirectoryReceipts?: Record<string, { fingerprint: string; result: { taskId: string; scope: AssistantDirectoryScope; revision: number; digest: string; count: number; confirmationRequired: boolean } }>;
  jsxPageDelivery?: true;
  assistantConsultationApplications?: true;
  assistantConsultationQuestions?: true;
  collaborationProject?: string;
  room?: AssistantCollaboratorPin[];
  roomQuestions?: true;
  roomRevision?: number;
  roomEditReceipts?: Record<string, { fingerprint: string; result: RoomSummary }>;
  roomCreationReceipt?: { requestId: string; fingerprint: string; result: RoomSummary };
  chartDelivery?: true;
  pageDelivery?: true;
  objective: string;
  workspace: string;
  model: ModelRef;
  thinkingLevel?: ModelThinkingLevel;
  subagentModel?: ModelRef;
  createdAt: number;
  deadlineAt: number;
  maxSubagents: number;
  control: Control;
  remotePaused?: true;
  remoteControlRevision?: string;
  schemaVersion?: 2 | 3;
  /** Stored per task: absence preserves the historical checkpoint requirement. */
  planPolicy?: 'advisory';
  preparation?: boolean;
  /** Absent on historical/explicit tasks. A chat creates GoalDoc only on task_prepare. */
  entrypoint?: 'chat';
  directExecution?: true;
  chatReminders?: true | 'managed';
  chatRoutines?: true | 'workflows';
  chatRoutineEvents?: true;
  chatRoutineContinuity?: true;
  chatRoutineWatch?: true | 'calendar' | 'files' | 'mcp';
  chatTeams?: true | 'projects';
  chatTeamEdits?: true;
  chatTeamQuestions?: true;
  toolResultPaging?: true;
  chatTeamStops?: true;
  chatTeamApprovals?: true;
  chatTeamWorkflows?: true | 'routes' | 'approvals' | 'context';
  chatWorkflowPatterns?: true;
  chatWorkflowNodes?: true;
  chatWorkflowNodeConfig?: true;
  chatWorkflowTriggers?: true;
  chatWorkflowImages?: true;
  chatWorkflowVideo?: true;
  chatComputers?: true;
  chatPages?: true;
  chatWorkItems?: { project: string };
  chatAssistants?: { project: string };
  chatConsultations?: true | 'threads';
  chatConsultationContext?: true;
  chatConsultationQuestions?: true;
  consultationContext?: { applications?: true; apps?: MemberAppPin };
  consultationThreads?: true;
  chatAssistantThreads?: true | 'standing';
  workThreadContinuations?: true;
  chatThreadQuestions?: true;
  chatThreadApprovals?: true;
  chatThreadProjects?: true;
  consultation?: true;
  chatSkills?: { project: string };
  modelProposals?: true;
  mcpProposals?: true;
  historyRecall?: true;
  automaticHistory?: { project: string };
  projectTaskCatalog?: true;
  chatGmail?: string;
  gmailWrite?: { fingerprint: string; tools: GmailMutation[] };
  gmailFiles?: string;
  chatCalendar?: string;
  calendarWrite?: { fingerprint: string; tools: CalendarMutation[] };
  calendarAvailability?: string;
  projectCatalog?: true;
  threadTools?: true;
  thread?: TaskThread;
  threadEditReceipts?: Record<string, { fingerprint: string; result: TaskThread }>;
  snapshotBeforeTurn?: true;
  structuredQuestions?: true;
  credentialProject?: string;
  /** Cumulative conversation limits after an explicit refill; configured grants stay unchanged. */
  chatBudget?: { costLimit: number; tokenLimit: number | null };
  learning?: boolean;
  /** Absent on v0.6 and older tasks: retain their tool/prompt semantics on recovery. */
  resourcePolicy?: 'pi-skills';
  /** Only new tasks opt in; old tasks never acquire personal context during recovery. */
  discovery?: boolean;
  /** New tasks only: existing discovery tasks retain their original metadata-only context. */
  userMemory?: true;
  memoryTracking?: true;
  acceptance?: AcceptanceCheck[];
  maxTotalTokens?: number;
  maxEstimatedCostUsd?: number;
  maxDurationMs?: number;
  creationHash?: string;
  skillSelection?: SkillSelection[];
  skillPins?: SkillState;
  skillPolicy?: 'catalogue';
  initializationError?: string;
  remotePolicy?: 'workspace';
  initialImages?: InputImage[];
  mcpPins?: McpPin[];
  mcpDiscovery?: 'deferred';
  optionalToolDiscovery?: true;
  routineOccurrenceId?: string;
  routineIssue?: GithubIssue;
  routinePullRequest?: GithubPullRequest;
  routineGmail?: RoutineGmailMatch;
  routineCalendar?: RoutineCalendarMatch;
  routineFiles?: RoutineFilesChange;
  routineToolWatch?: McpWatchChange;
  routineWebhook?: EventIdentity['webhook'];
  routinePreviousRun?: RoutinePreviousRun;
  browserDriver?: string;
  browserProfile?: string;
  browserSession?: string;
  routineNotifyOnChange?: true;
  workItem?: WorkItemLink;
  review?: boolean;
  maxReworks?: number;
  maxStalls?: number;
}

export interface Active {
  // A commit or close replaces this marker, including during a directory read.
  directoryRead?: { answered?: boolean };
  harness: Harness;
  storage: Awaited<ReturnType<typeof openNodeSqliteStorage>>;
  root: Conversation;
  meta: TaskMeta;
  workspace: Workspace;
  enabled: boolean;
  retiring?: true;
  roomBrowsers?: ReturnType<typeof createRoomBrowsers>;
  installMemberApps(members: readonly AssistantCollaboratorPin[]): Promise<void>;
  memberApprovals: MemberApprovalHooks;
  reviewExtensions: Extension[];
  executionExtensions: Extension[];
  childAdmission: SerialQueue;
  preparationExtensions: Extension[];
  chatExtensions: Extension[];
  consultation?: Extension;
  methods?: MethodStore;
  skills?: SkillStore;
  localContext?: LocalContext;
  /** Disposable cache derived from Pi entries; rebuilt from storage after reopening. */
  compactionCounts: Map<Conversation['id'], { last?: EntryId; count: number }>;
}

export type TaskReader = Pick<Active, 'storage' | 'meta'> & {
  harness: Pick<Harness, 'commit' | 'snapshot'>;
  root: Pick<Conversation, 'id'>;
};

export type ComputerRuntime = Pick<ComputerBridge, 'forTask' | 'release'> &
  Partial<Pick<ComputerBridge, 'status' | 'takeover' | 'returnControl' | 'browserKey' | 'browserSession' | 'savedLoginOrigin' | 'fillSavedLogin' | 'scopeWorkspace' | 'ownsControl' | 'registerControlViewer' | 'humanDesktop'>>;

export interface RuntimeOptions {
  models: Models;
  extensions?: Extension[];
  computer?: ComputerRuntime;
  browserProfiles?: ReadonlyMap<string, ComputerRuntime>;
  pages?: SavedPages;
  nativeRoutineAdmission?: (origin: NonNullable<RoutineInput['originNative']>, workspace: string, revision: number, messageId?: string) => Promise<void>;
  remoteComputerRequest?: (peer: RemoteComputerPeer, path: string, body: unknown, signal: AbortSignal) => Promise<Response | undefined>;
  remoteComputerRouteInfo?: (peer: RemoteComputerPeer) => Promise<RemoteComputerRouteInfo | undefined>;
  discovery?: DiscoveryOptions;
  routineClock?: Pick<LocalRoutineOptions, 'now' | 'setTimer'>;
  routineHttp?: RoutineHttpNetwork;
  credentialNetwork?: CredentialNetwork;
  voiceTranscriber?: VoiceTranscriber;
  voiceSynthesizer?: VoiceSynthesizer;
  /** Compatibility fixtures only; never changes persisted tasks. */
  legacyResources?: boolean;
}

export type BrowserHold = {
  taskId: string;
  questionId: string;
  scope?:
    | { kind: 'assistant'; workId: string; conversationId: number }
    | { kind: 'room'; turnId: string; stage: number; conversationId: number };
};
