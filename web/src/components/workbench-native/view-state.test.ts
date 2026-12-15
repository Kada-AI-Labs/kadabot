import { describe, expect, it } from 'vitest';
import type { FeedPost, OverviewPayload } from './types';
import { hasOverviewActivity, isQuietSystemBrief } from './view-state';

const notice = (): FeedPost => ({
  id: 'empty-daily-brief', day: '2026-12-12', index: 0, kind: 'brief',
  title: '今日动态速览', sourceLabel: '每日速览',
  summary: '今天还没有新的定时产出或交付。可以告诉我想关注的主题，或安排一个定时任务。',
  prompt: '请根据今日动态，帮我整理接下来最值得关注的事项。',
  createdAt: 100, liked: false,
});
const emptyOverview = (): OverviewPayload => ({
  pending: [], running: [], delivered: [], upcoming: [], counts: { open: 0, parked: 0, done: 0 },
});

describe('quiet feed projection', () => {
  it('recognizes only the producer’s exact no-content notice', () => {
    expect(isQuietSystemBrief(notice())).toBe(true);
    expect(isQuietSystemBrief({ ...notice(), summary: ` ${notice().summary}\n` })).toBe(true);
  });
  it.each([
    { liked: true },
    { taskId: 'original-task' },
    { sourceUrl: 'https://example.com/source' },
    { artifact: { taskId: 'original-task', index: 0, name: 'report.md', sha256: 'original-digest' } },
    { summary: notice().summary + '\n另有一项交付需要你查看。' },
    { summary: '资料研究已完成，下面是本次的关键结论。' },
    { title: '真实的今日总结' },
    { kind: 'digest' },
    { sourceLabel: '用户保存的日报' },
    { prompt: '继续研究这条动态' },
  ])('retains meaningful or explicitly kept content: %j', change => {
    expect(isQuietSystemBrief({ ...notice(), ...change })).toBe(false);
  });
});

describe('overview empty state', () => {
  it('is empty only when every projection and count is empty', () => {
    expect(hasOverviewActivity(emptyOverview())).toBe(false);
  });
  it.each(['open', 'parked', 'done'] as const)('retains counts-only workboard activity: %s', key => {
    const data = emptyOverview();
    data.counts[key] = 1;
    expect(hasOverviewActivity(data)).toBe(true);
  });
  it.each(['pending', 'running'] as const)('retains %s threads without workboard counts', key => {
    const data = emptyOverview();
    data[key] = [{ id: 'thread', title: '原始任务', status: key, group: 'active', createdAt: 100 }];
    expect(hasOverviewActivity(data)).toBe(true);
  });
  it('retains delivered and upcoming items independently of counts', () => {
    const delivery = emptyOverview();
    delivery.delivered = [{ id: 'delivered', title: '交付', status: 'completed', group: 'done', createdAt: 100, completedAt: 200, files: [] }];
    expect(hasOverviewActivity(delivery)).toBe(true);
    const upcoming = emptyOverview();
    upcoming.upcoming = [{ id: 'next', title: '下一项任务', dueDate: '2026-12-13' }];
    expect(hasOverviewActivity(upcoming)).toBe(true);
  });
});
