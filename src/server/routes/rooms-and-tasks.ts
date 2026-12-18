import { thinkingLevel } from '../../config.js';
import type { LocalRuntime } from '../../runtime.js';
import { AssistantError, assistantDirectoryScope, type AssistantRef, type AssistantCollaboratorRef } from '../../assistants.js';
import { AssistantPeerError } from '../../assistant-peer-state.js';
import { RoomError } from '../../assistant-rooms.js';
import { BrowserLoginError } from '../../browser-logins.js';
import { artifactTarget, openLocalPath } from '../../artifacts.js';
import type { SkillSelection } from '../../skills.js';
import { taskView } from '../../task-view.js';
import type { RouteModule } from '../http.js';

export const handleRoomsAndTasksRoutes: RouteModule = async ({ req, url, services, body, send }) => {
  const { runtime, devices, chartPreviews, pagePreviews, browsers } = services;

  // Assistant rooms
  if (url.pathname === '/v1/assistant-rooms') {
    if (req.method === 'GET') return send(200, await runtime.listRooms());
    if (req.method === 'POST') return send(201, await runtime.createRoom(await body(req)));
    return send(405, { error: 'Method not allowed' });
  }
  if (url.pathname === '/v1/assistant-rooms/browser-link' && req.method === 'POST') {
    return send(201, await browsers.assistantTeams.link((await body(req)).workspace));
  }
  const roomStop = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/turns\/([A-Za-z0-9_-]{1,120})\/stop$/.exec(url.pathname);
  if (roomStop) return req.method === 'POST' ? send(200, await runtime.stopRoomWork(roomStop[1]!, roomStop[2]!, await body(req))) : send(405, { error: 'Method not allowed' });
  const roomQuestions = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/questions$/.exec(url.pathname);
  if (roomQuestions) return req.method === 'GET' ? send(200, await runtime.roomQuestions(roomQuestions[1]!)) : send(405, { error: 'Method not allowed' });
  const roomAnswer = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/turns\/([A-Za-z0-9_-]{1,120})\/questions\/(\d+)\/answer$/.exec(url.pathname);
  if (roomAnswer) {
    if (req.method !== 'POST') return send(405, { error: 'Method not allowed' });
    const input = await body(req);
    if (Object.keys(input).some(key => !['requestId', 'text'].includes(key)) || typeof input.requestId !== 'string' || typeof input.text !== 'string') {
      throw new RoomError(400, 'Provide only the original question request ID and information answer.');
    }
    return send(200, await runtime.answerRoomQuestion(roomAnswer[1]!, roomAnswer[2]!, roomAnswer[3]!, input.requestId, input.text));
  }
  const workflowApprovals = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/workflow-approvals$/.exec(url.pathname);
  if (workflowApprovals) return req.method === 'GET' ? send(200, await runtime.roomWorkflowApprovals(workflowApprovals[1]!)) : send(405, { error: 'Method not allowed' });
  const workflowDecision = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/turns\/([A-Za-z0-9_-]{1,120})\/workflow-approvals\/(approval-\d+)$/.exec(url.pathname);
  if (workflowDecision) {
    if (req.method !== 'POST') return send(405, { error: 'Method not allowed' });
    const input = await body(req);
    if (Object.keys(input).some(key => !['decision', 'digest', 'notes'].includes(key)) ||
      typeof input.digest !== 'string' || !['approve', 'reject'].includes(input.decision as string) ||
      (input.notes !== undefined && typeof input.notes !== 'string')) {
      throw new RoomError(400, 'Provide only the displayed workflow decision, digest and optional notes.');
    }
    return send(200, await runtime.decideRoomWorkflow(workflowDecision[1]!, workflowDecision[2]!, workflowDecision[3]!, input.decision as 'approve' | 'reject', input.digest, input.notes as string | undefined));
  }
  const roomBrowserRequests = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/browser-requests$/.exec(url.pathname);
  if (roomBrowserRequests) return req.method === 'GET' ? send(200, await runtime.roomBrowserQuestions(roomBrowserRequests[1]!)) : send(405, { error: 'Method not allowed' });
  const roomSignIn = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/turns\/([A-Za-z0-9_-]{1,120})\/questions\/(\d+)\/browser-sign-in$/.exec(url.pathname);
  if (roomSignIn) {
    if (req.method !== 'POST') return send(405, { error: 'Method not allowed' });
    const input = await body(req);
    if (Object.keys(input).some(key => key !== 'action') || !['takeover', 'continue', 'decline'].includes(input.action as string)) {
      throw new RoomError(400, 'Provide only a protected browser action: takeover, continue or decline.');
    }
    await runtime.roomBrowserSignIn(roomSignIn[1]!, roomSignIn[2]!, roomSignIn[3]!, input.action as 'takeover' | 'continue' | 'decline');
    return send(200, { status: 'ok' });
  }
  const roomFile = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})\/messages\/(\d+)\/attachments\/(\d+)$/.exec(url.pathname);
  if (roomFile && req.method === 'GET') {
    return send(200, await runtime.roomAttachment(roomFile[1]!, Number(roomFile[2]), Number(roomFile[3])));
  }
  const room = /^\/v1\/assistant-rooms\/([a-f0-9-]{36})(?:\/(messages|(?:un)?share(?:-replies|-files)?))?$/.exec(url.pathname);
  if (room) {
    const [, id, action] = room;
    if (!action && req.method === 'GET') {
      const before = url.searchParams.get('before');
      return send(200, await runtime.roomDetails(id!, before === null ? undefined : Number(before)));
    }
    if (!action && req.method === 'PATCH') return send(200, await runtime.updateRoom(id!, await body(req)));
    if (action === 'messages' && req.method === 'POST') return send(200, await runtime.sendRoomMessage(id!, await body(req)));
    if (action && action !== 'messages' && req.method === 'POST') {
      if (!(await runtime.metadata(id!)).room) return send(404, { error: 'Assistant room not found.' });
      const { accountId, deviceId } = await body(req);
      if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new Error('Provide the paired account and device IDs.');
      const access = action.endsWith('-files') ? 'files' : action.endsWith('-replies') ? 'replies' : 'view';
      return send(200, await devices.setSharedThread(accountId, deviceId, id!, action.startsWith('share'), access));
    }
    return send(405, { error: 'Method not allowed' });
  }

  // Task list & create
  if (url.pathname === '/v1/tasks' && req.method === 'GET') return send(200, await runtime.list(url.searchParams.get('filter') ?? 'all'));
  if (url.pathname === '/v1/tasks' && req.method === 'POST') {
    const input = await body(req);
    if (typeof input.objective !== 'string' || (input.workspace !== undefined && typeof input.workspace !== 'string')) throw new Error('Expected objective and optional workspace strings');
    if (input.confirmed !== undefined && typeof input.confirmed !== 'boolean') throw new Error('confirmed must be a boolean');
    if (input.mode !== undefined && input.mode !== 'chat') throw new Error('mode must be chat when supplied');
    if (input.mode === 'chat' && input.confirmed === true) throw new Error('An ordinary conversation cannot preconfirm a task');
    return send(201, await runtime.create(input.objective, input.workspace, input.acceptance, {
      prepare: input.confirmed !== true,
      chat: input.mode === 'chat',
      skills: input.skills as SkillSelection[] | undefined,
      assistant: input.assistant as AssistantRef | undefined,
      collaborators: input.collaborators as AssistantCollaboratorRef[] | undefined,
      assistantDirectory: assistantDirectoryScope(input.assistantDirectory),
      thinkingLevel: thinkingLevel(input.thinkingLevel),
      browserProfile: input.browserProfile as string | undefined,
    }));
  }

  // Task sub-resources
  const voiceCallLink = /^\/v1\/tasks\/([a-f0-9-]{36})\/voice-call-link$/.exec(url.pathname);
  if (voiceCallLink && req.method === 'POST') return send(200, await browsers.voiceCalls.link(voiceCallLink[1]!));

  const workQueueRoute = /^\/v1\/tasks\/([a-f0-9-]{36})\/work-queue(?:\/(initial|work-\d+)\/(cancel|retry|edit|up|down|stop))?$/.exec(url.pathname);
  if (workQueueRoute) {
    if (!workQueueRoute[2] && req.method === 'GET') return send(200, await runtime.ownerWorkQueue(workQueueRoute[1]!, Number(url.searchParams.get('offset') ?? 0)));
    if (workQueueRoute[2] && req.method === 'POST') {
      return send(200, await runtime.decideOwnerWorkQueue(workQueueRoute[1]!, workQueueRoute[2], workQueueRoute[3] as Parameters<LocalRuntime['decideOwnerWorkQueue']>[2], await body(req)));
    }
    return send(405, { error: 'Method not allowed' });
  }

  const artifacts = /^\/v1\/tasks\/([a-f0-9-]{36})\/artifacts(?:\/(\d+)\/(open|chart|page))?$/.exec(url.pathname);
  if (artifacts) {
    if (artifacts[2] === undefined && req.method === 'GET') return send(200, await runtime.artifacts(artifacts[1]!));
    if (artifacts[2] !== undefined && req.method === 'POST') {
      if (artifacts[3] === 'chart') return send(200, await chartPreviews.issue(await runtime.status(artifacts[1]!), Number(artifacts[2])));
      if (artifacts[3] === 'page') return send(200, await pagePreviews.issue(await runtime.status(artifacts[1]!), Number(artifacts[2])));
      const input = await body(req);
      if (input.reveal !== undefined && typeof input.reveal !== 'boolean') throw new Error('reveal must be a boolean.');
      const artifact = await artifactTarget(await runtime.status(artifacts[1]!), Number(artifacts[2]));
      await openLocalPath(artifact.path, artifact.kind, input.reveal === true);
      return send(200, { ok: true, path: artifact.path });
    }
  }

  const capture = /^\/v1\/tasks\/([a-f0-9-]{36})\/skills\/capture$/.exec(url.pathname);
  if (capture && req.method === 'POST') {
    const input = await body(req);
    if (typeof input.path !== 'string') throw new Error('Provide the verified Skill directory.');
    return send(200, await runtime.captureSkill(capture[1]!, input.path));
  }

  const voice = /^\/v1\/tasks\/([a-f0-9-]{36})\/voice-notes(?:\/([A-Za-z0-9_-]{1,120})(\/send)?)?$/.exec(url.pathname);
  if (voice) {
    const [, taskId, requestId, submit] = voice;
    if (!requestId && req.method === 'POST') return send(200, await runtime.transcribeVoice(taskId!, await body(req)));
    if (requestId && !submit && req.method === 'GET') return send(200, await runtime.voiceNote(taskId!, requestId));
    if (requestId && submit && req.method === 'POST') return send(200, await runtime.sendVoiceNote(taskId!, requestId));
    return send(405, { error: 'Method not allowed' });
  }

  const speech = /^\/v1\/tasks\/([a-f0-9-]{36})\/voice-speech(?:\/([A-Za-z0-9_-]{1,120})\/play)?$/.exec(url.pathname);
  if (speech) {
    const [, taskId, requestId] = speech;
    if (!requestId && req.method === 'POST') {
      const input = await body(req);
      if (typeof input.requestId !== 'string') throw new Error('Provide a speech request ID.');
      return send(200, await runtime.renderVoiceReply(taskId!, input.requestId));
    }
    if (requestId && req.method === 'POST') {
      const file = await runtime.voiceReplyFile(taskId!, requestId);
      await openLocalPath(file.path, 'file');
      return send(200, { file });
    }
    return send(405, { error: 'Method not allowed' });
  }

  const directoryRoute = /^\/v1\/tasks\/([a-f0-9-]{36})\/assistant-directory$/.exec(url.pathname);
  if (directoryRoute) {
    if (req.method === 'GET') return send(200, await runtime.taskAssistantDirectory(directoryRoute[1]!));
    if (req.method === 'POST') return send(200, await runtime.refreshTaskAssistantDirectory(directoryRoute[1]!, await body(req)));
    return send(405, { error: 'Method not allowed' });
  }

  const threadPlanRoute = /^\/v1\/tasks\/([a-f0-9-]{36})\/thread-plans(?:\/([a-f0-9-]{36}))?$/.exec(url.pathname);
  if (threadPlanRoute) {
    const [, sourceId, targetId] = threadPlanRoute;
    if (!targetId && req.method === 'GET') return send(200, await runtime.threadPlans(sourceId!));
    if (targetId && req.method === 'POST') {
      const input = await body(req);
      if (Object.keys(input).some(key => !['revision', 'digest'].includes(key)) || !Number.isSafeInteger(input.revision) || (input.revision as number) < 1 || typeof input.digest !== 'string' || !/^[a-f0-9]{64}$/.test(input.digest)) {
        throw new Error('Expected only positive revision and original brief digest.');
      }
      await runtime.confirmThreadPlan(sourceId!, targetId, input.revision as number, input.digest);
      return send(200, { ok: true });
    }
    return send(405, { error: 'Method not allowed' });
  }

  const threadRoute = /^\/v1\/tasks\/([a-f0-9-]{36})\/(threads?)$/.exec(url.pathname);
  if (threadRoute) {
    const [, taskId, route] = threadRoute;
    if (route === 'threads' && req.method === 'POST') return send(201, await runtime.startThread(taskId!, await body(req)));
    if (route === 'thread' && req.method === 'PATCH') return send(200, await runtime.editThread(taskId!, await body(req)));
    return send(405, { error: 'Method not allowed' });
  }

  const modelProposal = /^\/v1\/tasks\/([a-f0-9-]{36})\/model-proposals(?:\/([1-9]\d{0,19}))?$/.exec(url.pathname);
  if (modelProposal) {
    const [, taskId, id] = modelProposal;
    if (!id && req.method === 'GET') return send(200, await runtime.projectModelProposals(taskId!));
    if (id && req.method === 'POST') {
      const { decision } = await body(req);
      if (decision !== 'apply' && decision !== 'decline') throw new Error('Choose apply or decline.');
      return send(200, await runtime.decideProjectModel(taskId!, id, decision));
    }
    return send(405, { error: 'Method not allowed' });
  }

  const mcpProposal = /^\/v1\/tasks\/([a-f0-9-]{36})\/mcp-proposals(?:\/([1-9]\d{0,19}))?$/.exec(url.pathname);
  if (mcpProposal) {
    const [, taskId, id] = mcpProposal;
    if (!id && req.method === 'GET') return send(200, await runtime.mcpSettingsProposals(taskId!));
    if (id && req.method === 'POST') {
      const { decision } = await body(req);
      if (decision !== 'apply' && decision !== 'decline') throw new Error('Choose apply or decline.');
      return send(200, await runtime.decideMcpProposal(taskId!, id, decision));
    }
    return send(405, { error: 'Method not allowed' });
  }

  const snapshotLink = /^\/v1\/tasks\/([a-f0-9-]{36})\/snapshots\/link$/.exec(url.pathname);
  if (snapshotLink && req.method === 'POST') return send(201, await browsers.snapshotsBrowser.link(snapshotLink[1]!));
  const snapshotRoute = /^\/v1\/tasks\/([a-f0-9-]{36})\/snapshots(?:\/([a-f0-9-]{36})\/(preview|restore))?$/.exec(url.pathname);
  if (snapshotRoute) {
    const [, taskId, snapshotId, operation] = snapshotRoute;
    if (!operation && req.method === 'GET') return send(200, await runtime.workspaceSnapshots(taskId!));
    if (!operation && req.method === 'POST') {
      const { label } = await body(req);
      if (typeof label !== 'string') throw new Error('Provide a snapshot label.');
      return send(201, await runtime.saveWorkspaceSnapshot(taskId!, label));
    }
    if (operation === 'preview' && req.method === 'GET') return send(200, await runtime.previewWorkspaceRestore(taskId!, snapshotId!));
    if (operation === 'restore' && req.method === 'POST') {
      const { version } = await body(req);
      if (typeof version !== 'string') throw new Error('Provide the displayed preview version.');
      return send(200, await runtime.restoreWorkspace(taskId!, snapshotId!, version));
    }
    return send(405, { error: 'Method not allowed' });
  }

  const assistantSignIn = /^\/v1\/tasks\/([a-f0-9-]{36})\/assistant-work\/(assign-(?:[a-f0-9-]{36}-)?\d+)\/questions\/(\d+)\/browser-sign-in$/.exec(url.pathname);
  if (assistantSignIn) {
    if (req.method !== 'POST') return send(405, { error: 'Method not allowed' });
    const input = await body(req);
    if (Object.keys(input).some(key => key !== 'action') || !['takeover', 'continue', 'decline'].includes(input.action as string)) {
      throw new AssistantPeerError(400, 'Provide only a protected browser action: takeover, continue or decline.');
    }
    await runtime.assistantBrowserSignIn(assistantSignIn[1]!, assistantSignIn[2]!, assistantSignIn[3]!, input.action as 'takeover' | 'continue' | 'decline');
    return send(200, { status: 'ok' });
  }

  const assistantWork = /^\/v1\/tasks\/([a-f0-9-]{36})\/assistant-work(?:\/(assign-(?:[a-f0-9-]{36}-)?\d+)(?:\/(stop|guide|questions\/(\d+)\/answer))?)?$/.exec(url.pathname);
  if (assistantWork) {
    const [, taskId, id, action, questionId] = assistantWork;
    if (!action && req.method === 'GET') {
      return send(200, id ? await runtime.assistantResult(taskId!, id) : (await runtime.status(taskId!)).assistantWork);
    }
    if (!id || !action || req.method !== 'POST') return send(405, { error: 'Method not allowed' });
    const input = await body(req);
    if (typeof input.requestId !== 'string') throw new Error('Provide the original request ID.');
    if (action === 'stop') {
      if (typeof input.version !== 'string' || !/^[a-f0-9]{64}$/.test(input.version)) throw new Error('Provide the displayed work version.');
      return send(200, await runtime.stopAssignedAssistant(taskId!, id, input.version, input.requestId));
    }
    const text = questionId ? input.answer : input.text;
    if (typeof text !== 'string') throw new Error('Provide the answer or guidance as text.');
    return send(200, await runtime.inputAssistantWork(taskId!, {
      id, requestId: input.requestId, text, ...(questionId ? { questionId } : {}),
    }, questionId ? 'answer' : 'guidance'));
  }

  const childControl = /^\/v1\/tasks\/([a-f0-9-]{36})\/delegations\/(\d+)\/(stop|interrupt)$/.exec(url.pathname);
  if (childControl && req.method === 'POST') {
    const [, task, child, action] = childControl;
    if (action === 'stop') return send(200, await runtime.stopChild(task!, Number(child)));
    const { toolTaskId } = await body(req);
    if (toolTaskId !== undefined && typeof toolTaskId !== 'number') throw new Error('Provide a valid tool task ID.');
    return send(200, await runtime.interruptChild(task!, Number(child), { toolTaskId }));
  }

  const childAnswer = /^\/v1\/tasks\/([a-f0-9-]{36})\/delegations\/(\d+)\/questions\/(\d+)\/answer$/.exec(url.pathname);
  if (childAnswer && req.method === 'POST') {
    const { requestId, answer } = await body(req);
    if (typeof requestId !== 'string' || typeof answer !== 'string') throw new Error('Provide requestId and answer strings.');
    return send(200, await runtime.answerChildQuestion(childAnswer[1]!, Number(childAnswer[2]), childAnswer[3]!, requestId, answer));
  }

  const approvalRoute = /^\/v1\/tasks\/([a-f0-9-]{36})\/approvals(?:\/((?:[a-f0-9-]{36}:)?\d+)\/(allow|deny|share|unshare))?$/.exec(url.pathname);
  if (approvalRoute) {
    if (req.method === 'GET' && !approvalRoute[2]) return send(200, await runtime.approvals(approvalRoute[1]!));
    if (req.method === 'POST' && approvalRoute[2]) {
      const { digest, accountId, deviceId } = await body(req);
      if (typeof digest !== 'string') throw new Error('Provide the displayed action digest.');
      if (approvalRoute[3] === 'share' || approvalRoute[3] === 'unshare') {
        if (approvalRoute[2].includes(':')) return send(403, { error: 'Member actions require the original local owner decision.' });
        if (typeof accountId !== 'string' || typeof deviceId !== 'string' || !/^[a-f0-9]{64}$/.test(digest)) {
          throw new Error('Provide the account, device and displayed action digest.');
        }
        const taskId = approvalRoute[1]!, approvalId = approvalRoute[2];
        const shared = approvalRoute[3] === 'share';
        if (shared && !await runtime.sharedApproval(taskId, approvalId, digest)) {
          return send(409, { error: 'This action is no longer available to share.' });
        }
        return send(200, await devices.setSharedApproval(accountId, deviceId, { taskId, approvalId, digest }, shared));
      }
      return send(200, await runtime.decideApproval(approvalRoute[1]!, approvalRoute[2], approvalRoute[3] as 'allow' | 'deny', digest));
    }
  }

  const questionAnswer = /^\/v1\/tasks\/([a-f0-9-]{36})\/questions\/(\d+)\/answer$/.exec(url.pathname);
  if (questionAnswer && req.method === 'POST') {
    const { requestId, answer } = await body(req);
    if (typeof requestId !== 'string' || typeof answer !== 'string') throw new Error('Provide requestId and answer strings.');
    await runtime.answerQuestion(questionAnswer[1]!, questionAnswer[2]!, requestId, answer);
    return send(200, { requestId });
  }

  const savedLoginFill = /^\/v1\/tasks\/([a-f0-9-]{36})\/browser-sign-in\/(\d+)\/fill$/.exec(url.pathname);
  if (savedLoginFill && req.method === 'POST') {
    return send(200, await runtime.fillBrowserLogin(savedLoginFill[1]!, savedLoginFill[2]!, await body(req).catch(() => { throw new Error('Invalid saved login fill metadata.'); })));
  }

  const taskLogins = /^\/v1\/tasks\/([a-f0-9-]{36})\/browser-logins(?:\/(fill|receipt))?$/.exec(url.pathname);
  if (taskLogins) {
    if (req.method === 'GET' && !taskLogins[2]) return send(200, await runtime.browserLoginTargets(taskLogins[1]!));
    if (req.method === 'POST' && taskLogins[2]) {
      const input = await body(req);
      if (Object.keys(input).some(key => !['target', taskLogins[2] === 'fill' ? 'login' : 'requestId'].includes(key))) {
        throw new BrowserLoginError(400, 'Use the exact original login target and public fill metadata only.');
      }
      if (taskLogins[2] === 'receipt') {
        if (typeof input.requestId !== 'string') throw new BrowserLoginError(400, 'Provide the original fill request ID.');
        return send(200, await runtime.browserLoginTargetReceipt(taskLogins[1]!, input.target, input.requestId));
      }
      if (!input.login || typeof input.login !== 'object' || Array.isArray(input.login)) {
        throw new BrowserLoginError(400, 'Choose the original saved login name/revision/request.');
      }
      return send(200, await runtime.fillBrowserLoginTarget(taskLogins[1]!, input.target, input.login as Record<string, unknown>));
    }
    return send(405, { error: 'Method not allowed' });
  }

  const signIn = /^\/v1\/tasks\/([a-f0-9-]{36})\/browser-sign-in\/(\d+)$/.exec(url.pathname);
  if (signIn && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).length !== 1 || (input.action !== 'takeover' && input.action !== 'continue' && input.action !== 'decline')) {
      return send(400, { error: 'Choose takeover, continue or decline. Enter login details in the browser.' });
    }
    await runtime.browserSignIn(signIn[1]!, signIn[2]!, input.action);
    return send(200, { ok: true });
  }

  const credentialInput = /^\/v1\/tasks\/([a-f0-9-]{36})\/credentials\/(\d+)$/.exec(url.pathname);
  if (credentialInput && req.method === 'POST') {
    const input = await body(req).catch(() => { throw new Error('Invalid protected credential input.'); });
    if (!((Object.keys(input).length === 1 && typeof input.value === 'string') || (Object.keys(input).length === 1 && input.decline === true))) {
      throw new Error('Provide a protected credential value or decline.');
    }
    await runtime.provideCredential(credentialInput[1]!, credentialInput[2]!, typeof input.value === 'string' ? input.value : undefined);
    return send(200, { accepted: true });
  }

  // Generic task detail & lifecycle controls (must remain last among /v1/tasks/:id routes)
  const match = /^\/v1\/tasks\/([a-f0-9-]{36})(?:\/(pause|resume|cancel|messages|confirm|view|memory))?$/.exec(url.pathname);
  if (!match) return false;
  const id = match[1]!;
  if (match[2] === 'memory' && req.method === 'GET') return send(200, await runtime.taskMemory(id));
  if (match[2] === 'view' && req.method === 'GET') return send(200, taskView(await runtime.status(id)));
  if (!match[2] && req.method === 'GET') return send(200, await runtime.status(id));
  if (req.method !== 'POST') return send(405, { error: 'Method not allowed' });
  const input = await body(req);
  switch (match[2]) {
    case 'pause': await runtime.pause(id); break;
    case 'resume': await runtime.resume(id); break;
    case 'cancel': await runtime.cancel(id); break;
    case 'confirm':
      if (!Number.isSafeInteger(input.revision) || typeof input.digest !== 'string') throw new Error('Confirm requires the displayed brief revision and digest');
      await runtime.confirm(id, input.revision as number, input.digest);
      break;
    case 'messages':
      if (Object.hasOwn(input, 'assistant') || Object.hasOwn(input, 'collaborators')) {
        throw new AssistantError(409, 'An existing task keeps its original assistant selection. Select roles for a new task.');
      }
      if (typeof input.message !== 'string' || (input.requestId !== undefined && typeof input.requestId !== 'string')) {
        throw new Error('Expected message and optional requestId strings');
      }
      await runtime.followUp(id, input.message, input.requestId);
      break;
    default:
      return false;
  }
  return send(200, { ok: true });
};
