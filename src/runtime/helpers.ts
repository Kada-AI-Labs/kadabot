import { createHash } from 'node:crypto';
import { stat } from 'node:fs/promises';
import { AssistantEntry, UserEntry, type EntryRecord, type Extension } from '@earendil-works/pi-durable';
import type { GoalState } from '../goal.js';
import { budgetValues, type TaskBudget } from '../preparation.js';
import { memberMemoryTools } from '../member-memory.js';
import { conversationAnswer } from '../conversation.js';
import { workflowObjectInput } from '../workflow-context.js';
import { assistantCollaboratorRef, type AssistantCollaboratorPin, type AssistantCollaboratorRef, type AssistantRef } from '../assistants.js';
import { RoomError, roomMessageInput } from '../assistant-rooms.js';
import { threadTitle } from '../task-threads.js';
import type { RoomSummary, TaskMeta } from './types.js';

export function workItemAnswerVersion(meta: TaskMeta, goal?: GoalState): string | null {
  if (!meta.workItem || meta.remotePolicy || meta.control !== 'active' || goal?.phase !== 'waiting_user' || !goal.question) return null;
  return createHash('sha256').update(JSON.stringify([meta.id, goal.revision, goal.epoch, goal.question, goal.reason])).digest('hex');
}

const optionalHostToolNames = new Set([
  'user_remember', 'user_memory_search', 'project_tasks', 'history_search', 'history_read', 'save_chart',
  'request_credential', 'credential_request', 'credentials_list',
]);

export function optionalHostTool(name: string) {
  return optionalHostToolNames.has(name) || name.startsWith('project_gmail_') || name.startsWith('project_calendar_');
}

export function stagedOptionalTools(extensions: Extension[]) {
  return extensions.flatMap(extension => extension.tools ?? []).filter(tool => optionalHostTool(tool.name));
}

export function publicTaskMeta({
  threadEditReceipts: _receipts, roomEditReceipts: _roomEdits, roomCreationReceipt: _roomCreation,
  assistantDirectoryChange: _directoryChange, assistantDirectoryReceipts: _directoryReceipts,
  room: _room, roomQuestions: _roomQuestionCapability, roomRevision: _roomRevision,
  chatGmail: _chatGmail, gmailWrite: _gmailWrite, gmailFiles: _gmailFiles,
  browserDriver: _browserDriver, browserSession: _browserSession,
  routineGmail: _routineGmail, routineCalendar: _routineCalendar, routineToolWatch: _routineToolWatch,
  routineWebhook: _routineWebhook, routinePreviousRun: _routinePreviousRun,
  chatCalendar: _chatCalendar, calendarWrite: _calendarWrite, calendarAvailability: _calendarAvailability,
  ...meta
}: TaskMeta) {
  return meta;
}

export function roomSummary(meta: TaskMeta & { room: AssistantCollaboratorPin[] }): RoomSummary {
  return {
    id: meta.id,
    title: meta.objective,
    workspace: meta.workspace,
    control: meta.control,
    createdAt: meta.createdAt,
    revision: meta.roomRevision ?? 1,
    members: meta.room.map(({ id, revision, name, model, workspace, memoryScope, tools }) => ({
      id,
      revision,
      name,
      model,
      ...(workspace ? { workspace } : {}),
      ...(tools.some(tool => (memberMemoryTools as readonly string[]).includes(tool))
        ? { memory: { scope: memoryScope ?? 'shared', tools: tools.filter(tool => (memberMemoryTools as readonly string[]).includes(tool)) } }
        : {}),
    })),
  };
}

export const browserRoomWorkId = (workspace: string, requestId: string) =>
  'browser-' + createHash('sha256').update(JSON.stringify([workspace, requestId])).digest('hex');

export function browserRoomWorkInput(workspace: string, id: string, raw: Record<string, unknown>) {
  const { requestId, revision, memberId, message, workflow: ref, input, files, scope } = raw;
  if (Object.keys(raw).some(key => !['requestId', 'revision', 'memberId', 'message', 'workflow', 'input', 'files', 'scope', 'budget'].includes(key)) ||
    typeof requestId !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(requestId) ||
    !Number.isSafeInteger(revision) || Number(revision) < 1 || !raw.budget || typeof raw.budget !== 'object') {
    throw new RoomError(400, 'Provide the original work request, budget and current team revision.');
  }
  const selected = ref as { id: string; revision: number } | undefined;
  if (selected !== undefined && (!selected || Object.keys(selected).some(key => !['id', 'revision'].includes(key)) || typeof selected.id !== 'string' || !Number.isSafeInteger(selected.revision) || selected.revision < 1)) {
    throw new RoomError(400, 'Choose the saved workflow ID and revision.');
  }
  const structured = input === undefined ? undefined : workflowObjectInput(input);
  const budget = budgetValues(raw.budget as TaskBudget);
  const turnId = browserRoomWorkId(workspace, requestId);
  const normalized = roomMessageInput({ memberId, message, requestId: turnId, roomRevision: revision, files });
  const refs = scope === undefined ? undefined : roomMemberRefs(scope);
  const fingerprint = createHash('sha256').update(JSON.stringify([id, normalized, budget, selected, structured, refs])).digest('hex');
  return { revision, selected, structured, budget, turnId, normalized, refs, fingerprint };
}

export function isRoom(meta: TaskMeta): meta is TaskMeta & { room: AssistantCollaboratorPin[] } {
  return meta.room !== undefined;
}

export function sameTeamWorkspace(team: { workspace: string; members: { workspace?: string }[] }, workspace: string) {
  return team.workspace === workspace && team.members.every(member => member.workspace === undefined || member.workspace === workspace);
}

export function memoryOwner(meta: TaskMeta) {
  return meta.assistant?.memoryScope === 'isolated' ? meta.assistant.id : undefined;
}

export function roomMemberRefs(input: unknown) {
  if (!Array.isArray(input) || input.length < 2 || input.length > 8) throw new RoomError(400, 'Choose two to eight room members.');
  const refs = input.map(assistantCollaboratorRef);
  if (new Set(refs.map(ref => ref.id)).size !== refs.length) throw new RoomError(400, 'Choose distinct room members.');
  return refs;
}

export function teamSettingsFields(raw: Record<string, unknown>, update = false) {
  if (Object.keys(raw).some(key => !['requestId', 'title', 'members', ...(update ? ['revision'] : [])].includes(key)) ||
    typeof raw.requestId !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(raw.requestId)) {
    throw new RoomError(400, 'Provide the original team settings request, title and exact same-project members.');
  }
  const members = roomMemberRefs(raw.members).map(ref => {
    if (ref.workspace !== undefined) throw new RoomError(400, 'Team settings members use the original same project.');
    return { id: ref.id, revision: ref.revision };
  });
  if (update && (typeof raw.revision !== 'number' || !Number.isSafeInteger(raw.revision) || raw.revision < 1)) {
    throw new RoomError(400, 'Provide the original team definition revision.');
  }
  return { requestId: raw.requestId, title: threadTitle(raw.title), members, revision: update ? raw.revision as number : undefined };
}

export const teamCreationFingerprint = (workspace: string, title: string, members: AssistantRef[]) =>
  createHash('sha256').update(JSON.stringify(['native-team-settings-create/v1', workspace, title, members])).digest('hex');

export const roomEditFingerprint = (id: string, revision: number, name: string | undefined, refs: AssistantCollaboratorRef[] | undefined, preserve = false) =>
  createHash('sha256').update(JSON.stringify([id, revision, name, refs, ...(preserve ? ['preserve-member-access'] : [])])).digest('hex');

export function transcriptMessages(entry: EntryRecord) {
  if (!UserEntry.is(entry) && !AssistantEntry.is(entry)) return [];
  return (entry.model ?? []).flatMap(message => {
    if (message.role !== 'user' && message.role !== 'assistant') return [];
    const text = message.role === 'user'
      ? typeof message.content === 'string' ? message.content
        : message.content.filter(block => block.type === 'text').map(block => block.text).join('\n')
      : conversationAnswer(message);
    return text ? [{ sequence: Number(entry.id), role: message.role, text, timestamp: message.timestamp }] : [];
  });
}

export function relatedThread(source: TaskMeta, target: TaskMeta): boolean {
  if (target.id === source.id || target.remotePolicy || target.routineOccurrenceId || target.workItem || target.workspace !== source.workspace) return false;
  if (target.thread?.sourceTaskId === source.id) return true;
  const role = source.assistant;
  return !!role && target.assistant?.id === role.id && target.assistant.project === role.project;
}

export async function catalogStorageVersion(path: string) {
  const version = async (file: string) => {
    try {
      const { dev, ino, size, mtimeNs, ctimeNs } = await stat(file, { bigint: true });
      return [dev, ino, size, mtimeNs, ctimeNs].join(':');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  };
  const [database, wal] = await Promise.all([version(path), version(path + '-wal')]);
  return database === undefined ? undefined : database + '/' + (wal ?? '');
}

export function userOwnedInput(text: string) {
  if (!text.startsWith('SYSTEM SHARE SOURCE DATA ')) return text;
  const end = text.indexOf('\n');
  if (end < 0) return '';
  try {
    const value = JSON.parse(text.slice('SYSTEM SHARE SOURCE DATA '.length, end)) as { pasted?: string[] };
    let own = text.slice(end + 1);
    for (const part of value.pasted ?? []) own = own.split(part).join('[external shared source omitted]');
    return own;
  } catch {
    return '';
  }
}

export const browserSignInRequest = (questionId: string) => 'browser-sign-in-' + questionId;
export const browserSignInCompleted = 'The user finished the requested browser step. Acquire a new lease and observe the browser before continuing.';
export const browserSignInDeclined = 'The user declined the requested browser step. Continue only if there is another authorized path.';
