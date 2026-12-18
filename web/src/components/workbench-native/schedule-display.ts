import type { ActivityItem, FollowUpRule, ThreadMessage } from './types';

// Older routines stored the entire execution brief as their only label.
// This fallback is for display only. Never write it back to the task.
export function scheduleTitle(rule: Pick<FollowUpRule, 'displayTitle' | 'objective'>) {
  const text = (rule.displayTitle?.trim() || rule.objective.trim())
    .replace(/^(?:每天|每日|每周[日天一二三四五六])\s*(?:早上|上午|下午|晚上|中午|凌晨)?\s*\d{1,2}\s*(?:[:：]\d{2}|点(?:\s*\d{1,2}\s*分)?)\s*/u, '')
    .replace(/[（(]?(?:北京时间\s*)?\b(?:Africa|America|Antarctica|Arctic|Asia|Atlantic|Australia|Europe|Indian|Pacific|Etc)\/[A-Za-z_]+(?:\/[A-Za-z_]+)?[）)]?/g, '')
    .replace(/(?:使用|调用|通过|using\s+)?\s*[\x60]?\bweb_(?:search|fetch)\b[\x60]?(?:\s*(?:[/、，,和与+]|and)\s*[\x60]?\bweb_(?:search|fetch)\b[\x60]?)*/gi, ' ')
    .trim().replace(/^[，,:：、\s]+/, '')
    .replace(/^(?:联网)?搜索\s*(?:最近|过去|近)\s*\d+\s*(?:小时|天)\s*/, '')
    .split(/(?:[（(]包括|[，。；\n])/, 1)[0]?.trim();
  return text?.replace(/领域的最新动态$/, ' 最新动态').replace(/\s+/g, ' ') || '定时任务';
}

export function nextScheduleTime(iso: string, zone?: string) {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '';
  try {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const formatter = new Intl.DateTimeFormat('zh-CN', {
      timeZone: zone, month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
    const label = formatter.format(date);
    if (!zone || formatter.resolvedOptions().timeZone === local) return label;
    const name = zone === 'Asia/Shanghai' ? '北京时间' :
      new Intl.DateTimeFormat('zh-CN', { timeZone: zone, timeZoneName: 'short' })
        .formatToParts(date).find(part => part.type === 'timeZoneName')?.value;
    return name ? label + ' ' + name : label;
  } catch { return ''; }
}

export function scheduleSummary(rule: Pick<FollowUpRule, 'schedule' | 'nextRunAt' | 'status'>) {
  if (rule.status === 'paused') return '已暂停';
  if (rule.status === 'cancelled') return '已取消';
  if (rule.status === 'completed') return '已结束';
  const { kind, timeZone } = rule.schedule;
  const weekday = 'weekday' in rule.schedule ? rule.schedule.weekday : undefined;
  const cadence = kind === 'daily' ? '每天' : kind === 'weekly' ?
    '每周' + (typeof weekday === 'number' ? '日一二三四五六'[weekday] ?? '' : '') : '';
  const next = rule.nextRunAt && nextScheduleTime(rule.nextRunAt, typeof timeZone === 'string' ? timeZone : undefined);
  return [cadence, next && '下次 ' + next].filter(Boolean).join(' · ') || '已安排';
}

// Only fold a verbose standalone confirmation if its original action matches
// the saved schedule below it. Keep errors and unrelated replies in full.
export function isScheduleConfirmation(message: ThreadMessage, activities: ActivityItem[],
  rules: FollowUpRule[] | undefined, chatId?: string) {
  if (!rules?.length || !chatId || message.streaming || message.text.length < 80 ||
      !/^[\s*]*(?:已经?|帮你)(?:建好|创建|安排|设置)/.test(message.text) ||
      /失败|错误|无法|未能|没能|尚未|需要你|待确认|警告|注意|但是|不过|[?？]/.test(message.text)) return false;
  const actions = activities.filter(item => item.kind === 'tool' && item.name !== 'routines_info');
  const create = actions[0];
  if (actions.length !== 1 || create?.kind !== 'tool' || create.name !== 'routine_create' || create.running) return false;
  try {
    const args = JSON.parse(create.text);
    return rules.some(rule => rule.reportTo === chatId && rule.status === 'scheduled' &&
      rule.objective === args.objective && (rule.schedule.kind === 'daily' || rule.schedule.kind === 'weekly') &&
      rule.schedule.kind === args.schedule?.kind && rule.schedule.time === args.schedule.time &&
      rule.schedule.timeZone === args.schedule.timeZone &&
      (rule.schedule.kind !== 'weekly' || rule.schedule.weekday === args.schedule.weekday));
  } catch { return false; }
}
