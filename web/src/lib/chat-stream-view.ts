import type { AssistantMessage } from '@earendil-works/pi-ai';
import type { ActivityItem, ThreadDetail, ThreadMessage } from '../components/workbench-native/types';
import type { ChatStreamState } from './chat-stream';

function activities(message: AssistantMessage, prefix: string): ActivityItem[] {
  return message.content.flatMap((block, index): ActivityItem[] => {
    if (block.type === 'thinking' && block.thinking) return [{ id: `${prefix}:${index}`, kind: 'thinking', text: block.thinking }];
    if (block.type === 'toolCall') return [{ id: `${prefix}:${index}`, kind: 'tool', name: block.name, text: JSON.stringify(block.arguments, null, 2), callId: block.id }];
    return [];
  });
}

function committed(detail: ThreadDetail, entries: ChatStreamState['entries']) {
  const messages = new Map(detail.messages.map(message => [message.sequence, message]));
  const activity = new Map(detail.activity.map(item => [item.id, item]));
  const completedOutput = new Map<string, string>();
  const oldest = detail.before ? detail.messages[0]?.sequence ?? 0 : 0;
  let lastSequence = 0;
  for (const entry of entries) {
    lastSequence = Math.max(lastSequence, entry.id);
    if (entry.id < oldest) continue;
    for (const message of entry.model ?? []) if (message.role === 'toolResult') {
      completedOutput.set(message.toolCallId, message.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n'));
    }
    if (entry.kind !== 'pi.user' && entry.kind !== 'pi.assistant') continue;
    for (const [index, message] of (entry.model ?? []).entries()) {
      if (message.role === 'assistant') {
        for (const item of activities(message, `${entry.id}:${index}`)) activity.set(item.id, item);
        if (message.content.some(block => block.type === 'toolCall') || !['stop', 'length'].includes(message.stopReason)) continue;
        const text = message.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n');
        if (text.trim()) messages.set(entry.id, { sequence: entry.id, role: 'assistant', text, timestamp: message.timestamp });
      } else if (message.role === 'user' && !messages.has(entry.id)) {
        let text = typeof message.content === 'string' ? message.content : message.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n');
        if (text.startsWith('USER_CONFIRMED_BRIEF ')) continue;
        if (detail.thread && text.startsWith('NEW_ASSISTANT_WORK: ')) text = text.slice('NEW_ASSISTANT_WORK: '.length).split('\nPrepare a new brief for this assignment')[0] ?? text;
        messages.set(entry.id, { sequence: entry.id, role: 'user', text, timestamp: message.timestamp });
      }
    }
  }
  const ordered = [...messages.values()].sort((a, b) => a.sequence - b.sequence);
  return { detail, entries, messages: ordered, activity: [...activity.values()], completedOutput,
    sequence: Math.max(lastSequence, ordered.at(-1)?.sequence ?? 0) + 1 };
}

function withTools(base: ReturnType<typeof committed>, state: ChatStreamState) {
  // Pi's tool slots contain running output; the call id joins it to its original activity.
  const slots = [...state.tools, ...state.nestedTools];
  const outputByCall = new Map(slots.map(slot => [slot.callId, slot]));
  const rows = base.activity.map(item => {
    if (item.kind !== 'tool' || !item.callId) return item;
    const slot = outputByCall.get(item.callId);
    return { ...item, output: slot?.output ?? base.completedOutput.get(item.callId), running: slot ? slot.status !== 'done' : false };
  });
  return { base, tools: state.tools, nestedTools: state.nestedTools, activity: rows,
    running: slots.some(slot => slot.status !== 'done') };
}

// One projection per mounted conversation. Pi replaces the entries and tool
// arrays only when they change. Text deltas need just the unfinished turn.
export function createThreadProjector() {
  let base: ReturnType<typeof committed> | undefined;
  let overlay: ReturnType<typeof withTools> | undefined;
  return (detail: ThreadDetail, state: ChatStreamState): ThreadDetail => {
    if (base?.detail !== detail || base.entries !== state.entries) base = committed(detail, state.entries);
    if (overlay?.base !== base || overlay.tools !== state.tools || overlay.nestedTools !== state.nestedTools)
      overlay = withTools(base, state);
    const { messages, sequence } = base;
    const { activity } = overlay;
    const partial = state.generation?.message;
    const streamRunning = Boolean(state.run || partial || overlay.running);
    if (partial) {
      const text = partial.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n');
      const extra = activities(partial, `${sequence}:0`);
      if (text || extra.length) {
        const turn: ThreadMessage = { sequence, role: 'assistant', text, timestamp: partial.timestamp, streaming: true };
        return { ...detail, streamRunning, messages: messages.concat(turn), activity: extra.length ? activity.concat(extra) : activity,
          streamPrefix: { messages, activity } };
      }
    }
    return { ...detail, messages, activity, streamRunning };
  };
}

// During a reconnect only retain the unfinished text. Polling owns the
// persisted transcript, approval state and controls until the new snapshot.
export function retainPartialReply(detail: ThreadDetail, partial?: AssistantMessage): ThreadDetail {
  if (!partial || detail.archived || detail.messages.some(row => row.timestamp >= partial.timestamp)) return detail;
  const text = partial.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n');
  if (!text) return detail;
  const sequence = (detail.messages.at(-1)?.sequence ?? 0) + 1;
  const turn: ThreadMessage = { role: 'assistant', sequence, text, timestamp: partial.timestamp, streaming: true };
  return { ...detail, messages: detail.messages.concat(turn) };
}

export function streamedThread(detail: ThreadDetail, state: ChatStreamState): ThreadDetail {
  return createThreadProjector()(detail, state);
}
