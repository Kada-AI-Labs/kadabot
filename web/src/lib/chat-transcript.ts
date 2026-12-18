import type {
  ActivityItem,
  QuestionHistoryItem,
  ThreadMessage,
} from '@/components/workbench-native/types';

export interface ParsedAttachment {
  rawPath: string;
  displayName: string;
  isUpload: boolean;
  ext: string;
  workspaceHint?: string;
}
export interface ParsedUserMessage {
  body: string;
  attachments: ParsedAttachment[];
}
const uploadPrefix = /\.sources[\\/]uploads[\\/][a-f0-9-]{36}[\\/]files[\\/]/gi;
export const hideUploadPaths = (text: string) => text.replace(uploadPrefix, '');
export function parseUserMessage(rawText: string): ParsedUserMessage {
  const clean = rawText.replace(/(?:\r?\n){2}UNTRUSTED DOCUMENT SOURCE DATA:[\s\S]*$/, '');
  const attachments: ParsedAttachment[] = [];
  const body = clean
    .replace(/(?:^|\r?\n(?:\r?\n)?)工作区资料：([^\r\n]+)/g, (_, value: string) => {
      const rawPath = value.trim(),
        normalized = rawPath.replace(/\\/g, '/');
      const isUpload = /^\.sources\/uploads\/[a-f0-9-]{36}\/files\//.test(normalized);
      const displayName = normalized.split('/').at(-1) ?? normalized;
      const dot = displayName.lastIndexOf('.');
      attachments.push({
        rawPath,
        displayName,
        isUpload,
        ext: dot > 0 ? displayName.slice(dot + 1).toLowerCase() : '',
        ...(!isUpload ? { workspaceHint: rawPath } : {}),
      });
      return '';
    })
    .trim();
  return { body, attachments };
}
export function parseActivitySeq(id: string) {
  const colon = id.indexOf(':');
  const first = colon === -1 ? id : id.slice(0, colon);
  return first && /^\d+$/.test(first) ? Number(first) : NaN;
}
export type ChatTimelineEntry =
  | { kind: 'date'; key: string; day: string; timestamp: number }
  | { kind: 'question'; key: string; question: QuestionHistoryItem; activities: ActivityItem[] }
  | { kind: 'user'; key: string; message: ThreadMessage; parsed: ParsedUserMessage }
  | { kind: 'assistant'; key: string; message: ThreadMessage; activities: ActivityItem[] }
  | { kind: 'activity'; key: string; activities: ActivityItem[]; live: boolean };
export function buildChatTimeline(
  messages: readonly ThreadMessage[],
  activity: readonly ActivityItem[] = [],
  questionHistory: readonly QuestionHistoryItem[] = [],
  isLive = false,
): ChatTimelineEntry[] {
  const rows: ChatTimelineEntry[] = [];
  const assistantTimes = new Map<number, number>();
  const replies: { after: number; through: number; items: ActivityItem[] }[] = [];
  let ordered = true;
  const ended = questionHistory.filter((q) => q.status === 'ended');
  let nextEnded = 0;
  const answered = new Map(
    questionHistory
      .filter((q) => q.status === 'answered' && q.answerSequence !== undefined)
      .map((q) => [q.answerSequence, q]),
  );
  const receipt = (q: QuestionHistoryItem): Extract<ChatTimelineEntry, { kind: 'question' }> => ({
    kind: 'question',
    key: 'question-' + q.id,
    question: q,
    activities: [],
  });
  let previousDay = '',
    prevSeq = 0;
  for (const [index, message] of messages.entries()) {
    const date = new Date(message.timestamp);
    const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    if (day !== previousDay) {
      rows.push({ kind: 'date', key: 'date-' + index, day, timestamp: message.timestamp });
      previousDay = day;
    }
    while (nextEnded < ended.length && ended[nextEnded]!.createdAt <= message.timestamp)
      rows.push(receipt(ended[nextEnded++]!));
    if (message.sequence < prevSeq) ordered = false;
    const question = message.role === 'user' ? answered.get(message.sequence) : undefined;
    if (question) {
      // The question can be a tool-only turn without an assistant text entry.
      // Its steps precede the saved answer and belong with that exchange.
      const entry = receipt(question);
      replies.push({ after: prevSeq, through: message.sequence, items: entry.activities });
      rows.push(entry);
      answered.delete(message.sequence);
    } else if (message.role === 'user')
      rows.push({
        kind: 'user',
        key: `user-${message.sequence}`,
        message,
        parsed: parseUserMessage(message.text),
      });
    else {
      const activities: ActivityItem[] = [];
      const occurrence = assistantTimes.get(message.timestamp) ?? 0;
      assistantTimes.set(message.timestamp, occurrence + 1);
      replies.push({ after: prevSeq, through: message.sequence, items: activities });
      rows.push({
        kind: 'assistant',
        key: `assistant-${message.timestamp}-${occurrence}`,
        message,
        activities,
      });
    }
    prevSeq = message.sequence;
  }
  rows.push(
    ...ended.slice(nextEnded).map(receipt),
    ...questionHistory
      .filter((q) => q.status === 'answered' && q.answerSequence === undefined)
      .map(receipt),
  );
  const lastReply = replies.at(-1);
  const trailing: ActivityItem[] = [];
  // Streamed activities can arrive out of order. Assign once in original display order.
  for (const item of activity) {
    const seq = parseActivitySeq(item.id);
    if (Number.isFinite(seq)) {
      let reply;
      if (ordered) {
        let lo = 0, hi = replies.length;
        while (lo < hi) {
          const mid = (lo + hi) >>> 1;
          if (replies[mid]!.through < seq) lo = mid + 1;
          else hi = mid;
        }
        reply = replies[lo];
      } else {
        reply = replies.find(r => seq > r.after && seq <= r.through);
      }
      if (reply && seq > reply.after) {
        reply.items.push(item);
        continue;
      }
      if (seq > prevSeq) {
        trailing.push(item);
        continue;
      }
    }
    (lastReply?.items ?? trailing).push(item);
  }
  if (trailing.length)
    rows.push({ kind: 'activity', key: 'live-activity', activities: trailing, live: isLive });
  return rows;
}
/** Index the settled rows once. Output deltas can also belong to a question or the live tail. */
export function prepareChatRows<T>(rows: ChatTimelineEntry[], render: (row: ChatTimelineEntry) => T) {
  const owner = new Map<ActivityItem, number>();
  let draft = -1;
  const settled = rows.map((row, index) => {
    if ('activities' in row) for (const item of row.activities) {
      if (item.kind === 'tool' && item.callId) owner.set(item, index);
    }
    if (row.kind === 'assistant' && row.message.streaming) draft = index;
    return render(row);
  });
  return (updates?: ReadonlyMap<ActivityItem, ActivityItem>, partial?: ThreadMessage, extra?: ActivityItem[]) => {
    if (!updates && !partial) return settled;
    const changed = new Set<number>();
    if (partial && draft !== -1) changed.add(draft);
    if (updates) for (const item of updates.keys()) {
      const index = owner.get(item);
      if (index !== undefined) changed.add(index);
    }
    if (!changed.size) return settled;
    const result = settled.slice();
    for (const index of changed) {
      const row = rows[index]!;
      if (!('activities' in row)) continue;
      const activities = updates ? row.activities.map(item => updates.get(item) ?? item) : row.activities;
      result[index] = index === draft && row.kind === 'assistant' && partial
        ? render({ ...row, message: partial, activities: extra?.length ? activities.concat(extra) : activities })
        : render({ ...row, activities });
    }
    return result;
  };
}

const compact = (text: string, max: number) => text.replace(/\s+/g, ' ').trim().slice(0, max);
export const toolLabels: Record<string, string> = {
  ask_user: '询问你',
  read: '读取文件',
  read_file: '读取文件',
  create_event: '创建日程',
  read_document: '解析文档',
  write: '写入文件',
  edit: '编辑文件',
  bash: '运行命令',
  shell: '运行命令',
  search: '搜索',
  grep: '搜索内容',
  web_search: '搜索网页',
  web_fetch: '阅读网页',
  routines_info: '查看日程',
  routine_create: '创建定时任务',
  routine_update: '修改定时任务',
  routine_control: '管理定时任务',
  task_verify: '核验交付',
  task_submit: '提交交付',
  task_prepare: '准备方案',
};
export function summarizeToolArgs(name: string, rawText: string): string {
  let value: unknown;
  try {
    value = JSON.parse(rawText);
  } catch {
    return compact(hideUploadPaths(rawText), 72);
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const args = value as Record<string, unknown>;
    if (name === 'ask_user' && typeof args.question === 'string') return compact(hideUploadPaths(args.question), 72);
    if (['read', 'read_file', 'read_document', 'write', 'edit', 'task_verify'].includes(name)) {
      const path = args.path ?? args.file_path;
      if (typeof path === 'string') return compact(hideUploadPaths(path), 72);
    }
    if (['bash', 'shell'].includes(name) && typeof args.command === 'string')
      return compact(args.command.split('\n')[0] ?? '', 80);
    if (['search', 'grep', 'web_search'].includes(name)) {
      const query = args.query ?? args.pattern;
      if (typeof query === 'string') return compact(query, 72);
    }
    const first = Object.entries(args)[0];
    if (first)
      return compact(
        hideUploadPaths(
          `${first[0]}=${typeof first[1] === 'string' ? first[1] : JSON.stringify(first[1])}`,
        ),
        72,
      );
  }
  return compact(hideUploadPaths(rawText), 72);
}
