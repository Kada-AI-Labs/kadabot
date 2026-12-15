import type { FeedPost, OverviewPayload } from './types';

// Only the exact no-content notice produced by LocalRuntime's daily brief is quiet.
// Real summaries, linked content and explicit likes remain ordinary feed posts.
export function isQuietSystemBrief(post: FeedPost): boolean {
  return post.kind === 'brief' && post.title === '今日动态速览' && post.sourceLabel === '每日速览' &&
    post.summary.trim() === '今天还没有新的定时产出或交付。可以告诉我想关注的主题，或安排一个定时任务。' &&
    post.prompt === '请根据今日动态，帮我整理接下来最值得关注的事项。' &&
    !post.liked && !post.taskId && !post.artifact && !post.sourceUrl;
}

export function hasOverviewActivity(data: OverviewPayload): boolean {
  return Object.values(data.counts).some(count => count > 0) ||
    data.pending.length > 0 || data.running.length > 0 || data.delivered.length > 0 || data.upcoming.length > 0;
}
