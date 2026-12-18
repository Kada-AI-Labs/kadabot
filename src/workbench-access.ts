import { randomBytes } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { relative } from 'node:path';
import type { EntryId } from '@earendil-works/pi-durable';
import { artifactList, artifactTarget, openLocalPath } from './artifacts.js';
import { createWorkbenchSessions } from './workbench-sessions.js';
import { memoryProject } from './memory-sources.js';
import type { createPagePreviews } from './page-preview.js';
import type { LocalRuntime, TaskMeta } from './runtime.js';
import type { SettingsRoute } from './ui-routes.js';
import { taskSummaryView } from './task-view.js';
import { workbenchPage } from './legacy-pages/workbench-page.js';
import { tryServeSpaShell } from './web-spa.js';
import { modelRef, thinkingLevel } from './config.js';
import { Workspace } from './workspace.js';
import { workQueuePage, type WorkQueueAction } from './task-threads.js';
import { documentContext } from './document-input.js';
import { workbenchFollowUp, workbenchProjectRoutines, workbenchRoutineRequest } from './workbench-routines.js';
import { workbenchReport } from './workbench-report.js';
import { assistantRef } from './assistants.js';
import { importWorkbenchFile, workbenchFileMaxBytes, WorkbenchFileError } from './workbench-files.js';
import { workbenchMarkdown } from './workbench-markdown.js';
import { workbenchOverview } from './workbench-overview.js';
import { WorkbenchFeedError } from './workbench-feed-store.js';
import { VoiceCallError } from './voice-calls.js';
import { serveWorkbenchEvents } from './workbench-events.js';
import { voiceClipLimit, VoiceNoteError } from './voice-notes.js';

const prefix = '/workbench';
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const requestPattern = /^[A-Za-z0-9_-]{1,120}$/;
const readable = (task: TaskMeta, project: string) => task.workspace === project && !task.remotePolicy && !task.room;
const viewHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
type Link = (workspace: string) => Promise<{ url: string }>;
const workbenchTitle = (meta: Pick<TaskMeta, 'thread' | 'objective'>) => meta.thread?.title ?? meta.objective.split('\n')[0]!.slice(0, 60);

async function taskMessage(input: Record<string, unknown>, project: string) {
  if (typeof input.message !== 'string' || !input.message.trim() || input.message.length > 32_000 || input.message.includes('\0')) {
    throw new Error('请输入 32000 字符以内的消息。');
  }
  if (input.reference === undefined) return input.message;
  if (typeof input.reference !== 'string' || !input.reference.trim() || input.reference.length > 4096 || /[\r\n\0]/.test(input.reference)) {
    throw new Error('请输入工作区里的文件路径。');
  }
  const workspace = await Workspace.open(project, { create: false });
  const file = await workspace.path(input.reference);
  if (!(await lstat(file)).isFile()) throw new Error('请选择工作区里的文件。');
  const reference = relative(workspace.root, file).split(/[\\/]/).join('/');
  const context = await documentContext(workspace, [file]);
  return input.message + '\n\n工作区资料：' + reference + context;
}

export function createWorkbenchAccess(runtime: LocalRuntime, origin: string,
  readBody: (req: IncomingMessage) => Promise<Record<string, unknown>>, links: Readonly<Record<SettingsRoute | 'workboard', Link>>,
  issuePage: ReturnType<typeof createPagePreviews>['issue'],
  options: { workbenchSecret: string; defaultWorkspace?: string; voiceCallLink?: (taskId: string) => Promise<{ url: string }> }) {
  const host = new URL(origin).host;
  const sessions = createWorkbenchSessions(origin, options.workbenchSecret);
  const reportDownloads = new Map<string, { name: string; bytes: Buffer; expiresAt: number }>();
  const findTask = (id: string) => runtime.metadata(id).catch((error: unknown) => {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  });

  async function link(input: unknown) {
    if (typeof input !== 'string' || !input.trim()) throw new Error('请选择本机工作区。');
    const workspace = await Workspace.open(input, { create: false });
    if (!(await lstat(workspace.root)).isDirectory()) throw new Error('工作区必须是文件夹。');
    return { url: origin + prefix + '?open#' + sessions.ticket(workspace.root) };
  }

  async function handle(req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> {
    const path = url.pathname;
    if (path !== prefix && !path.startsWith(prefix + '/')) return false;
    const send = (status: number, data: unknown) => {
      res.writeHead(status, { ...viewHeaders, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
      return true;
    };
    if (req.headers.host !== host || req.headers.origin && req.headers.origin !== origin) return send(403, { error: '请从 Kada 打开本机工作台。' });
    if (path === prefix && req.method === 'GET') {
      if (await tryServeSpaShell(req, res, url)) return true;
      const nonce = randomBytes(18).toString('base64url');
      res.writeHead(200, { ...viewHeaders, 'Content-Type': 'text/html; charset=utf-8',
        'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; frame-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'` });
      res.end(workbenchPage.replace('__WORKBENCH_NONCE__', nonce));
      return true;
    }
    if (path === prefix + '/icon.svg' && req.method === 'GET') {
      const asset = await readFile(new URL('../docs/brand/kada-icon.svg', import.meta.url));
      res.writeHead(200, { ...viewHeaders, 'Content-Type': 'image/svg+xml', 'Content-Security-Policy': "default-src 'none'" });
      res.end(asset);
      return true;
    }
    const companionClip = /^\/workbench\/companion\/(idle|working|waiting|happy|error|sleep)\.mp4$/.exec(path);
    if (companionClip && req.method === 'GET') {
      let bytes: Buffer;
      try {
        bytes = await readFile(new URL(`../docs/brand/companion/${companionClip[1]}.mp4`, import.meta.url));
      } catch {
        return send(404, { error: 'Companion clip not found.' });
      }
      const total = bytes.length;
      const baseHeaders = {
        ...viewHeaders,
        'Content-Type': 'video/mp4',
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
        'Content-Security-Policy': "default-src 'none'",
      };
      const range = req.headers.range;
      const match = typeof range === 'string' ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
      if (match) {
        const start = match[1] ? Number(match[1]) : Math.max(0, total - Number(match[2] || 0));
        const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
        if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) {
          res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${total}` });
          res.end();
          return true;
        }
        const chunk = bytes.subarray(start, end + 1);
        res.writeHead(206, { ...baseHeaders, 'Content-Range': `bytes ${start}-${end}/${total}`, 'Content-Length': String(chunk.length) });
        res.end(chunk);
        return true;
      }
      res.writeHead(200, { ...baseHeaders, 'Content-Length': String(total) });
      res.end(bytes);
      return true;
    }
    if (path === prefix + '/session' && req.method === 'POST') {
      const { ticket } = await readBody(req);
      const token = sessions.exchange(ticket);
      return token ? send(200, { token, workspace: sessions.scope(token) }) : send(401, { error: '工作台链接已过期，请从 Kada 重新打开。' });
    }
    if (path === prefix + '/local-session' && req.method === 'POST') {
      if (req.headers.origin !== origin || req.headers['sec-fetch-site'] !== 'same-origin' ||
          !String(req.headers['content-type'] ?? '').toLowerCase().includes('application/json')) {
        return send(403, { error: '请从本机工作台页面直接连接。' });
      }
      const body = await readBody(req);
      const expectedWorkspace = typeof body.expectedWorkspace === 'string' && body.expectedWorkspace.trim()
        ? body.expectedWorkspace.trim()
        : undefined;
      const candidate = options.defaultWorkspace ?? process.cwd();
      let workspace: Workspace;
      try {
        workspace = await Workspace.open(candidate, { create: false });
        if (!(await lstat(workspace.root)).isDirectory()) return send(404, { error: '未找到可用的本机默认工作区。' });
      } catch {
        return send(404, { error: '未找到可用的本机默认工作区。' });
      }
      if (expectedWorkspace && expectedWorkspace !== workspace.root) {
        return send(409, { error: '此页面属于其他工作区。' });
      }
      const token = sessions.exchange(sessions.ticket(workspace.root));
      return token ? send(200, { token, workspace: workspace.root }) : send(500, { error: '无法建立本机工作台会话。' });
    }
    const reportDownload = /^\/workbench\/report-download\/([A-Za-z0-9_-]{32})$/.exec(path);
    if (reportDownload && req.method === 'GET') {
      const item = reportDownloads.get(reportDownload[1]!);
      reportDownloads.delete(reportDownload[1]!);
      if (!item || item.expiresAt <= Date.now() || req.headers['sec-fetch-site'] !== 'same-origin') {
        return send(404, { error: '报告下载已过期，请重新打开报告。' });
      }
      const filename = encodeURIComponent(item.name).replace(/[!'()*]/g, character => '%' + character.charCodeAt(0).toString(16));
      res.writeHead(200, { ...viewHeaders, 'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': "attachment; filename*=UTF-8''" + filename });
      res.end(item.bytes);
      return true;
    }
    const project = sessions.scope(req.headers.authorization);
    if (!project) {
      res.setHeader('X-Kada-Workbench-Session', 'required');
      return send(401, { error: '本机工作区连接已失效。' });
    }
    if ((await Workspace.open(project, { create: false })).root !== project) return send(409, { error: '工作区位置已变化，请重新打开。' });
    if (path === prefix + '/session' && req.method === 'GET') return send(200, { workspace: project });
    if (path === prefix + '/voice-transcribe' && req.method === 'POST') {
      if (req.headers['content-type']?.split(';')[0]?.trim().toLowerCase() !== 'audio/wav') {
        return send(415, { error: '请发送 audio/wav 格式的录音。' });
      }
      if (Number(req.headers['content-length']) > voiceClipLimit) return send(413, { error: '每段录音最多 5 MiB。' });
      const chunks: Buffer[] = [];
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > voiceClipLimit) return send(413, { error: '每段录音最多 5 MiB。' });
        chunks.push(Buffer.from(chunk));
      }
      try {
        const text = await runtime.transcribeRecording(Buffer.concat(chunks));
        return send(200, { text });
      } catch (error) {
        if (error instanceof VoiceNoteError) return send(error.status, { error: error.message });
        throw error;
      }
    }
    const upload = /^\/workbench\/files\/([a-f0-9-]{36})$/.exec(path);
    if (upload && req.method === 'PUT') {
      try {
        if (!uuid.test(upload[1]!)) return send(400, { error: '请选择原文件重新上传。' });
        const encodedName = req.headers['x-kada-filename'];
        if (typeof encodedName !== 'string') return send(400, { error: '缺少文件名称。' });
        let name: string;
        try { name = decodeURIComponent(encodedName); } catch { return send(400, { error: '文件名称无效。' }); }
        if (Number(req.headers['content-length']) > workbenchFileMaxBytes) return send(413, { error: '每个文件最多 5 MiB。' });
        const chunks: Buffer[] = []; let bytes = 0;
        for await (const chunk of req) {
          bytes += chunk.length;
          if (bytes > workbenchFileMaxBytes) return send(413, { error: '每个文件最多 5 MiB。' });
          chunks.push(Buffer.from(chunk));
        }
        return send(201, await importWorkbenchFile(project, upload[1]!, name, Buffer.concat(chunks)));
      } catch (error) {
        if (error instanceof WorkbenchFileError) return send(error.status, { error: error.message });
        throw error;
      }
    }
    if (path === prefix + '/brief' && req.method === 'GET') {
      return send(200, await runtime.dailyBrief.refresh(project, true));
    }
    if (path === prefix + '/brief/settings' && req.method === 'POST') {
      return send(200, await runtime.dailyBrief.settings(project, await readBody(req)));
    }
    if (path === prefix + '/brief/dismiss' && req.method === 'POST') {
      const input = await readBody(req);
      if (Object.keys(input).length !== 1 || typeof input.key !== 'string') {
        return send(400, { error: '请选择原简报事项。' });
      }
      return send(200, await runtime.dailyBrief.dismiss(project, input.key));
    }

    try {
      if (path === prefix + '/preferences' && req.method === 'GET') return send(200, await runtime.feed.getPreferences(project));
      if (path === prefix + '/preferences' && req.method === 'POST') return send(200, await runtime.feed.updatePreferences(project, await readBody(req)));
      if (path === prefix + '/feed' && req.method === 'GET') {
        return send(200, await runtime.feed.list(project, { markSeen: url.searchParams.get('seen') === '1' }));
      }
      if (path === prefix + '/feed/settings' && req.method === 'POST') return send(200, await runtime.feed.updateSettings(project, await readBody(req)));
      if (path === prefix + '/feed/generate' && req.method === 'POST') return send(200, await runtime.generateWorkbenchFeed(project, { trigger: 'manual' }));
      const feedPost = /^\/workbench\/feed\/posts\/(\d{4}-\d{2}-\d{2})\/(\d{1,3})\/(like|dismiss)$/.exec(path);
      if (feedPost && req.method === 'POST') {
        const [, day, index, action] = feedPost;
        return action === 'like' ? send(200, { post: await runtime.feed.toggleLike(project, day!, Number(index)) })
          : send(200, await runtime.feed.dismiss(project, day!, Number(index)));
      }
    } catch (error) {
      if (error instanceof WorkbenchFeedError) return send(error.status, { error: error.message });
      throw error;
    }

    if (path === prefix + '/overview' && req.method === 'GET') return send(200, await workbenchOverview(runtime, project));
    const prepareItem = /^\/workbench\/work-items\/([a-f0-9-]{36})\/prepare$/.exec(path)?.[1];
    if (prepareItem && req.method === 'POST') {
      const item = await runtime.workItems.get(prepareItem);
      if (item.project !== await memoryProject(project)) return send(404, { error: '当前项目中没有该任务。' });
      if (item.workspace !== project) return send(409, { error: '请从此任务的原工作区打开工作台，再准备方案。' });
      const input = await readBody(req);
      if (Object.keys(input).some(key => !['revision', 'requestId'].includes(key))) return send(400, { error: '请先准备执行方案，再到原会话确认。' });
      const task = await runtime.workItems.run(prepareItem, { ...input, confirmed: false });
      return send(201, { id: task.id });
    }
    if ((path === prefix + '/threads' || path === prefix + '/state') && req.method === 'GET') {
      const selected = runtime.providers.selected(runtime.config.model, project);
      const [{ rows, inbox }, projectRoot, preferences, feedUnread, model, models,
        brief, voiceCallAvailable, voiceNoteAvailable] = await Promise.all([
        runtime.workbenchDirectory(project),
        memoryProject(project),
        runtime.feed.getPreferences(project),
        runtime.feed.unreadCount(project),
        selected,
        runtime.providers.pickerModels({ configuredOnly: true, include: selected.then(model => [model]) }),
        runtime.dailyBrief.refresh(project),
        options?.voiceCallLink ? runtime.hasRealtimeVoice() : false,
        runtime.hasVoiceNotes(),
      ]);
      const threads = rows.map(row => ({ id: row.id, title: workbenchTitle(row), status: row.status, group: row.group, createdAt: row.createdAt,
        ...(row.workItem ? { workItem: row.workItem } : {}) }));
      return send(200, {
        workspace: project,
        project: projectRoot,
        threads,
        preferences,
        feedUnread,
        inbox,
        brief,
        model: model ?? null,
        models,
        voiceCallAvailable,
        voiceNoteAvailable,
      });
    }
    if (path === prefix + '/threads' && req.method === 'POST') {
      const input = await readBody(req);
      if (typeof input.id !== 'string' || !uuid.test(input.id)) return send(400, { error: '缺少新会话 ID。' });
      if (input.executionMode !== undefined && input.executionMode !== 'direct' && input.executionMode !== 'confirm') {
        return send(400, { error: '请选择有效的执行模式。' });
      }
      const existing = await findTask(input.id);
      if (existing && !readable(existing, project)) return send(404, { error: '在当前工作区找不到此会话。' });
      const assistant = input.assistant === undefined ? undefined : assistantRef(input.assistant);
      const selection = { ...(input.modelSelection === undefined ? {} : { modelSelection: modelRef(input.modelSelection, 'modelSelection') }), ...(input.thinkingLevel === undefined ? {} : { thinkingLevel: thinkingLevel(input.thinkingLevel) }) };
      const direct = input.executionMode === 'direct';
      const task = await runtime.create(await taskMessage(input, project), project, [], {
        id: input.id, chat: true, origin: 'workbench', prepare: !direct, directExecution: direct,
        ...selection, ...(assistant ? { assistant } : {}),
      });
      return send(201, { id: task.id });
    }
    const destination = /^\/workbench\/links\/([A-Za-z]+)$/.exec(path)?.[1];
    if (req.method === 'POST' && destination && Object.hasOwn(links, destination)) {
      return send(200, await links[destination as keyof typeof links](project));
    }

    if (path === prefix + '/routines' && req.method === 'GET') return send(200, await workbenchProjectRoutines(runtime, project));
    const routineRoute = /^\/workbench\/threads\/([a-f0-9-]{36})\/routines(?:\/([A-Za-z0-9_-]{1,120})(?:\/(pause|resume))?)?$/.exec(path);
    if (routineRoute && uuid.test(routineRoute[1]!)) {
      const meta = await findTask(routineRoute[1]!);
      if (!meta || !readable(meta, project)) return send(404, { error: '在当前工作区找不到此会话。' });
      const input = req.method === 'POST' ? await readBody(req) : {};
      try {
        const result = await workbenchRoutineRequest(runtime, meta, req.method ?? '', routineRoute[2], routineRoute[3], input);
        return send(result.status, result.data);
      } catch (error) {
        const status = error && typeof error === 'object' && 'status' in error ? error.status : undefined;
        return error instanceof Error && typeof status === 'number' && status >= 400 && status < 500
          ? send(status, { error: status === 409 ? '日程设置已变化，请查看最新设置后再保存。' : error.message })
          : send(500, { error: '暂时无法确认保存结果，请稍后核对。' });
      }
    }

    const route = /^\/workbench\/threads\/([a-f0-9-]{36})(?:\/(events|messages|voice-call(?:-link)?|confirm|read|pause|resume|cancel|queue\/(?:initial|work-\d+)\/(?:cancel|retry|edit|up|down|stop)|approvals\/(?:[a-f0-9-]{36}:)?\d+\/(?:allow|deny)|files\/(\d+)\/(preview|open)))?$/.exec(path);
    if (!route || !uuid.test(route[1]!)) return send(404, { error: '当前工作台没有该入口。' });
    const [, id, action, index, fileAction] = route;
    const meta = await findTask(id!);
    if (!meta || !readable(meta, project)) return send(404, { error: '在当前工作区找不到此会话。' });
    if (action === 'events') {
      if (req.method !== 'GET') return send(405, { error: '当前请求不支持该操作。' });
      const from = url.searchParams.has('from') ? Number(url.searchParams.get('from')) : undefined;
      if (from !== undefined && (!Number.isSafeInteger(from) || from < 1)) return send(400, { error: '无效的历史记录位置。' });
      await serveWorkbenchEvents(res, await runtime.watchThreadEvents(meta.id), () => sessions.scope(req.headers.authorization) === project, from);
      return true;
    }
    if (!action && req.method === 'GET') {
      const cursor = url.searchParams.get('before');
      const before = cursor === null ? undefined : Number(cursor);
      if (before !== undefined && (!Number.isSafeInteger(before) || before <= 0)) return send(400, { error: '无效的历史记录位置。' });
      const detail = before === undefined ? await runtime.workbenchThread(meta.id, project) : undefined;
      if (before === undefined && !detail) return send(404, { error: '在当前工作区找不到此会话。' });
      const history = detail?.history ?? await runtime.sharedThreadMessages(meta.id, before as EntryId, true);
      const messages = history.messages.flatMap(message => {
        if (message.role !== 'user') return [{ ...message, html: workbenchMarkdown(message.text) }];
        if (message.text.startsWith('USER_CONFIRMED_BRIEF ')) return [];
        if (!meta.workThreadContinuations) return [message];
        const assignment = /^NEW_ASSISTANT_WORK: ([\s\S]+)\nPrepare a new brief for this assignment with this total budget: \{[^\n]+\}\. (?:The previous work and its confirmation are finished|The previous work has ended and its confirmation no longer applies); no new execution is authorized until the owner confirms this new brief\.$/.exec(message.text);
        return assignment ? [{ ...message, text: assignment[1]! }] : [message];
      });
      if (!detail) return send(200, { messages, activity: history.activity, before: history.before });
      const { status } = detail;
      const queueOffset=Number(url.searchParams.get('queueOffset')??0);
      if(!Number.isSafeInteger(queueOffset)||queueOffset<0)return send(400,{error:'无效的队列分页位置。'});
      const { brief, briefDigest, budget, resumeBudget, question, userQuestion, reason, progress, delivery } = taskSummaryView(status);
      const files = (await artifactList(status, true)).filter(file => 'deliveryId' in file || status.status === 'completed').map(file => {
        const { index: fileIndex, name, state } = file;
        const history = 'deliveryId' in file && 'completedAt' in file ? { deliveryId: file.deliveryId, completedAt: file.completedAt } : {};
        return { index: fileIndex, name, state, ...history, ...(state === 'verified' ? { sha256: file.sha256, bytes: file.bytes } : {}) };
      });
      return send(200, { id: status.id, title: workbenchTitle(status), status: status.status,workspace:status.workspace,thread:status.thread,
        executionMode: meta.directExecution ? 'direct' : 'confirm',
        model: status.model, thinkingLevel: status.thinkingLevel, activity: history.activity,
        ...(status.assistant ? { assistant: { id: status.assistant.id, revision: status.assistant.revision, name: status.assistant.name } } : {}),
        needsResume: Boolean(status.goal?.confirmation && (Date.now() >= status.deadlineAt ||
          status.budget.costLimit != null && status.budget.estimatedCostUsd >= status.budget.costLimit ||
          status.budget.tokenLimit !== null && status.budget.totalTokens >= status.budget.tokenLimit)),
        brief, briefDigest, budget, resumeBudget, question, userQuestion, reason, progress,
        delivery: delivery ? { summary: delivery.summary, html: workbenchMarkdown(delivery.summary), verification: delivery.verification } : null,
        questionHistory: detail.questions,
        approvals: detail.approvals.filter(action => !action.member), control: status.control,
        workQueue:status.workThreadContinuations?workQueuePage(status,status.workQueue,queueOffset,status.goal):null,
        files, before: history.before, messages, archived: Boolean(meta.thread?.archivedAt), followUp: await workbenchFollowUp(runtime, meta) });
    }
    if (req.method !== 'POST' || !action) return send(405, { error: '当前请求不支持该操作。' });
    if (action === 'voice-call' || action === 'voice-call-link') {
      if (!options?.voiceCallLink || !await runtime.hasRealtimeVoice()) {
        return send(409, { error: '请先在「设置 → 消息渠道与设备 → 手机与语音」中连接实时语音通话。' });
      }
      try { return send(200, await options.voiceCallLink(meta.id)); }
      catch (error) {
        if (error instanceof VoiceCallError) return send(error.status, { error: error.message });
        throw error;
      }
    }
    const input = await readBody(req);
    const queue=/^queue\/(initial|work-\d+)\/(cancel|retry|edit|up|down|stop)$/.exec(action);
    if(queue){
      const fields=['requestId','stateVersion',...(queue[2]==='edit'?['message','budget']:queue[2]==='up'||queue[2]==='down'?['orderVersion']:[])];
      if(Object.keys(input).some(key=>!fields.includes(key))||typeof input.requestId!=='string'||!requestPattern.test(input.requestId)||typeof input.stateVersion!=='string'||!/^[a-f0-9]{64}$/.test(input.stateVersion))return send(400,{error:'请核对当前待办及状态版本。'});
      return send(200,await runtime.decideOwnerWorkQueue(meta.id,queue[1]!,queue[2] as WorkQueueAction,input,project));
    }
    const approval=/^approvals\/((?:[a-f0-9-]{36}:)?\d+)\/(allow|deny)$/.exec(action);
    if(approval){
      if(Object.keys(input).some(key=>key!=='digest')||typeof input.digest!=='string'||!/^[a-f0-9]{64}$/.test(input.digest))return send(400,{error:'请核对当前动作参数与摘要。'});
      const original=(await runtime.approvals(meta.id)).find(item=>item.id===approval[1]&&!item.member);
      if(!original)return send(404,{error:'当前工作区会话没有这项动作审批。'});
      await runtime.decideApproval(meta.id,original.id,approval[2] as 'allow'|'deny',input.digest);
      return send(200,{ok:true});
    }
    switch (action) {
      case 'messages': {
        const { questionId, requestId } = input;
        if (typeof requestId !== 'string' || !requestPattern.test(requestId)) return send(400, { error: '缺少消息请求 ID。' });
        if (questionId !== undefined && (typeof questionId !== 'string' || !/^\d{1,20}$/.test(questionId))) {
          return send(400, { error: '请重新选择该会话并查看当前待答问题。' });
        }
        const message = await taskMessage(input, project);
        if (typeof questionId === 'string') {
          const question = (await runtime.status(meta.id)).userQuestion;
          if (question?.credential || question?.browserSignIn) return send(409, { error: '请在本机终端处理这项请求。' });
          await runtime.answerQuestion(meta.id, questionId, requestId, message);
        } else await runtime.followUp(meta.id, message, requestId);
        break;
      }
      case 'confirm':
        if (typeof input.revision !== 'number' || !Number.isSafeInteger(input.revision) || typeof input.digest !== 'string') {
          return send(400, { error: '请确认当前显示的方案版本。' });
        }
        await runtime.confirm(meta.id, input.revision, input.digest);
        break;
      case 'pause': await runtime.pause(meta.id); break;
      case 'resume': await runtime.resume(meta.id); break;
      case 'cancel': await runtime.cancel(meta.id); break;
      case 'read': await runtime.readTaskNotifications(meta.id); break;
      default: {
        const status = await runtime.status(meta.id);
        if(input.deliveryId!==undefined&&(typeof input.deliveryId!=='string'||!/^[A-Za-z0-9_-]{1,120}$/.test(input.deliveryId)))return send(400,{error:'请选择原交付文件。'});
        const artifact = await artifactTarget(status, Number(index),input.deliveryId as string|undefined);
        if (artifact.sha256 !== input.sha256) return send(409, { error: '文件版本已变化，请重新查看交付。' });
        if (fileAction === 'open') {
          await openLocalPath(artifact.path, artifact.kind);
          break;
        }
        if (artifact.kind === 'file' && /\.report\.json$/i.test(artifact.name)) {
          const report = await workbenchReport(status, artifact.index, input.deliveryId as string | undefined);
          const snapshot = await (await Workspace.open(artifact.workspace, { create: false })).readBinarySnapshot(artifact.path, 1_048_576);
          if (snapshot.file.sha256 !== artifact.sha256) return send(409, { error: '报告已变化，请重新核验后打开。' });
          const now = Date.now();
          for (const [id, item] of reportDownloads) if (item.expiresAt <= now) reportDownloads.delete(id);
          while (reportDownloads.size >= 16) reportDownloads.delete(reportDownloads.keys().next().value!);
          const downloadId = randomBytes(24).toString('base64url');
          reportDownloads.set(downloadId, { name: artifact.name, bytes: snapshot.data, expiresAt: now + 5 * 60_000 });
          return send(200, { kind: 'report', ...report, downloadUrl: origin + prefix + '/report-download/' + downloadId });
        }
        if (artifact.kind === 'file' && /\.html?$/i.test(artifact.name)) {
          const preview = await issuePage(status, artifact.index,input.deliveryId as string|undefined);
          return send(200, { kind: 'page', url: preview.url + '/document', openUrl: preview.url });
        }
        if (artifact.kind === 'file' && /\.(txt|md|csv|json)$/i.test(artifact.name) && artifact.bytes <= 1_048_576) {
          const snapshot = await (await Workspace.open(artifact.workspace, { create: false })).readSnapshot(artifact.path);
          if (snapshot.file.sha256 !== artifact.sha256) return send(409, { error: '文件已在验收后变化。' });
          return send(200, { kind: 'text', text: snapshot.text });
        }
        return send(200, { kind: 'file' });
      }
    }
    return send(200, { ok: true });
  }
  return { link, handle };
}
