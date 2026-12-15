// Browser projections of the existing assistant-teams JSON API.
export type Member = { id: string; revision: number; workspace?: string; name: string; description?: string; model?: { provider: string; modelId: string }; thinkingLevel?: string; toolCount?: number; skillCount?: number; appearance?: { avatar?: string | { mime: string; data: string }; color?: string } };
export type Workflow = { id: string; title: string; revision: number; roomRevision: number; context?: boolean; steps: { memberId?: string; title: string; type?: string }[] };
export type Routine = { id: string; objective: string; revision: number; status: string; room: { id: string; revision: number; memberId: string }; schedule: { kind: string }; workflow?: { id: string; revision: number } };
export type TeamSummary = { id: string; title: string; members: Member[] };
export type TeamsState = { workspace: string; teams: TeamSummary[]; assistants: Member[] };
export type Attachment = { id: number; name: string };
export type TeamMessage = { id: number; requestId: string; role: string; at: number; name: string; text: string; toName?: string; status?: string; attachments?: Attachment[] };
export type Run = { requestId: string; status: string; controlVersion: string; summary?: string; stop?: { confirmed: boolean }; workflow?: { id: string; step: number; total: number; results: { title: string; summary: string; visit?: number; route?: unknown }[] } };
export type Question = { id: string; turnId: string; name: string; text: string; detail?: string; options: string[]; deadlineAt: number };
export type WorkflowApproval = { turnId: string; id: string; title: string; prompt: string; digest: string; expiresAt: number; input: unknown; previousResult: string };
export type ActionApproval = { id: string; digest: string; member: { name: string }; connection: string; tool: string; status: string; arguments: unknown; result?: string };
export type BrowserRequest = { turnId: string; questionId: string; name: string; text: string };
export type Team = TeamSummary & { workspace: string; revision: number; control: string; status: string; active?: { requestId: string; memberId: string; revision: number; workspace?: string }; workflows: Workflow[]; routines: Routine[]; messages: TeamMessage[]; runs: Run[]; nextBefore?: number; questions: Question[]; workflowApprovals: WorkflowApproval[]; actionApprovals: ActionApproval[]; browserRequests: BrowserRequest[] };
export const memberKey = (member: Member, workspace: string) => JSON.stringify([member.id, member.revision, member.workspace || workspace]);
export const teamLabels: Record<string, string> = { idle: '尚无工作', active: '可用', paused: '已暂停', cancelled: '已取消', budget_limited: '预算已到限', pending: '待处理', queued: '排队中', running: '执行中', waiting_user: '等待你处理', answered: '已答复', unanswered: '未完成', interrupted: '已中断', failed: '失败', approved: '已批准', rejected: '已拒绝', completed: '已完成', expired: '已过期', stale: '已失效', uncertain: '效果待核实', allowed: '已批准', denied: '已拒绝', dispatching: '执行中' };
