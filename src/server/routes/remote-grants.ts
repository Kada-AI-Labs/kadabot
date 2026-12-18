import { isAbsolute, resolve } from 'node:path';
import { AssistantError, assistantProject } from '../../assistants.js';
import { RoomError } from '../../assistant-rooms.js';
import { WorkItemError } from '../../work-items.js';
import { CloudComputerError } from '../../cloud-computers.js';
import { cloudDesktopGrantSchema } from '../../shared-cloud-desktops.js';
import { cloudManagementGrantSchema } from '../../shared-cloud-management.js';
import { systemDesktopGrantSchema } from '../../shared-system-desktops.js';
import { workflowEditorGrantSchema } from '../../native-workflow-editors.js';
import { nativeConnectionGrantSchema } from '../../native-connections.js';
import type { RouteModule } from '../http.js';

export const handleRemoteGrantsRoutes: RouteModule = async ({ req, url, services, body, send }) => {
  const { runtime, devices, cloudComputers, systemDesktopSource } = services;

  // Paired remote devices & assistant chat binding
  if (url.pathname === '/v1/remote/devices') {
    if (req.method === 'GET') return send(200, await devices.list());
    if (req.method === 'POST') {
      const input = await body(req);
      if (typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') throw new Error('Provide accountId and deviceId.');
      return send(201, await devices.pair(input.accountId, input.deviceId));
    }
  }
  const device = /^\/v1\/remote\/devices\/([^/]+)\/([^/]+)$/.exec(url.pathname);
  if (device && req.method === 'DELETE') {
    return send(200, await devices.revoke(decodeURIComponent(device[1]!), decodeURIComponent(device[2]!)));
  }
  if (url.pathname === '/v1/remote/assistant-chat' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['accountId', 'deviceId', 'taskId'].includes(key)) ||
      typeof input.accountId !== 'string' || typeof input.deviceId !== 'string' ||
      (input.taskId !== null && typeof input.taskId !== 'string')) {
      throw new Error('Provide the paired account/device and original chat ID, or null to unbind.');
    }
    if (typeof input.taskId === 'string') await runtime.namedAssistantChat(input.taskId);
    return send(200, await devices.bindAssistantChat(input.accountId, input.deviceId, input.taskId as string | null));
  }

  // Project-level sharing grants
  const assistantShare = /^\/v1\/remote\/((?:un)?share)-assistant-settings$/.exec(url.pathname);
  if (assistantShare && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['workspace', 'accountId', 'deviceId'].includes(key)) ||
      typeof input.workspace !== 'string' || !isAbsolute(input.workspace) ||
      typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new AssistantError(400, 'Provide the original project and paired account/device.');
    }
    const shared = assistantShare[1] === 'share';
    const project = shared ? await assistantProject(input.workspace) : resolve(input.workspace);
    return send(200, await devices.setSharedAssistantProject(input.accountId, input.deviceId, project, shared));
  }

  const teamShare = /^\/v1\/remote\/((?:un)?share)-team-settings$/.exec(url.pathname);
  if (teamShare && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['workspace', 'accountId', 'deviceId'].includes(key)) ||
      typeof input.workspace !== 'string' || !isAbsolute(input.workspace) ||
      typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new RoomError(400, 'Provide the original team project and paired account/device.');
    }
    const shared = teamShare[1] === 'share';
    const project = shared ? await assistantProject(input.workspace) : resolve(input.workspace);
    return send(200, await devices.setSharedTeamProject(input.accountId, input.deviceId, project, shared));
  }

  if (url.pathname === '/v1/remote/connection-grants' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['accountId', 'deviceId'].includes(key)) || typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new RoomError(400, 'Choose the original paired account and device.');
    }
    return send(200, await devices.connectionGrants(input.accountId, input.deviceId));
  }
  const connectionShare = /^\/v1\/remote\/((?:un)?share)-connection$/.exec(url.pathname);
  if (connectionShare && req.method === 'POST') {
    const { accountId, deviceId, ...raw } = await body(req);
    if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new RoomError(400, 'Choose the original paired account and device.');
    const input = nativeConnectionGrantSchema.omit({ binding: true }).extend({ grantId: nativeConnectionGrantSchema.shape.grantId.optional() }).strict().parse(raw);
    const shared = connectionShare[1] === 'share';
    const prior = (await devices.connectionGrants(accountId, deviceId)).find(row => row.connectionId === input.connectionId);
    const current = shared ? await runtime.mcp.nativeConnectionIdentity(input.connectionId) : undefined;
    if (shared && (!current || input.tools.some(name => !current.tools.includes(name)))) {
      throw new RoomError(409, 'Choose an existing HTTP/SSE connection and only currently discovered tool names. An empty tool list permits account setup only.');
    }
    if (!shared && !prior) return send(200, { shared: false });
    return send(200, await devices.setSharedConnection(accountId, deviceId, { ...input, binding: current?.binding ?? prior!.binding }, shared));
  }

  const workflowGrantList = /^\/v1\/remote\/workflow-(editor|runner|schedule)-grants$/.exec(url.pathname);
  if (workflowGrantList && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['accountId', 'deviceId'].includes(key)) || typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new RoomError(400, 'Choose the original paired account and device.');
    }
    return send(200, await devices.workflowEditorGrants(input.accountId, input.deviceId, workflowGrantList[1] as 'editor' | 'runner' | 'schedule'));
  }
  const workflowEditorShare = /^\/v1\/remote\/((?:un)?share)-workflow-(editor|runner|schedule)$/.exec(url.pathname);
  if (workflowEditorShare && req.method === 'POST') {
    const { accountId, deviceId, ...raw } = await body(req);
    if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new RoomError(400, 'Choose the original paired account and device.');
    const input = workflowEditorGrantSchema.omit({ grantId: true }).extend({ grantId: workflowEditorGrantSchema.shape.grantId.optional() }).strict().parse(raw);
    const shared = workflowEditorShare[1] === 'share';
    if (shared) {
      const meta = await runtime.metadata(input.roomId);
      if (!meta.room || meta.remotePolicy || meta.consultation || meta.thread?.archivedAt || meta.workspace !== input.workspace || (meta.roomRevision ?? 1) !== input.revision) {
        throw new RoomError(409, 'Choose the original team, project and current revision for this editor.');
      }
    }
    return send(200, await devices.setSharedWorkflowEditor(accountId, deviceId, input, shared, workflowEditorShare[2] as 'editor' | 'runner' | 'schedule'));
  }

  const workPlanningShare = /^\/v1\/remote\/((?:un)?share)-work-planning$/.exec(url.pathname);
  if (workPlanningShare && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['workspace', 'accountId', 'deviceId'].includes(key)) ||
      typeof input.workspace !== 'string' || !isAbsolute(input.workspace) ||
      typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new WorkItemError(400, 'Provide the original project and paired account/device for work planning.');
    }
    const shared = workPlanningShare[1] === 'share';
    const project = shared ? await assistantProject(input.workspace) : resolve(input.workspace);
    return send(200, await devices.setSharedWorkProject(input.accountId, input.deviceId, project, shared));
  }

  const projectSettingsShare = /^\/v1\/remote\/((?:un)?share)-project-settings$/.exec(url.pathname);
  if (projectSettingsShare && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['workspace', 'accountId', 'deviceId'].includes(key)) ||
      typeof input.workspace !== 'string' || !isAbsolute(input.workspace) ||
      typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new AssistantError(400, 'Provide the original project and paired account/device for configuration access.');
    }
    const shared = projectSettingsShare[1] === 'share';
    const project = shared ? await assistantProject(input.workspace) : resolve(input.workspace);
    return send(200, await devices.setSharedProjectSettings(input.accountId, input.deviceId, project, shared));
  }

  // Cloud & system desktop grants
  const desktopShare = /^\/v1\/remote\/((?:un)?share)-cloud-desktop$/.exec(url.pathname);
  if (desktopShare && req.method === 'POST') {
    const { accountId, deviceId, ...raw } = await body(req);
    if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new Error('Choose the original paired account and device.');
    const parsed = cloudDesktopGrantSchema.omit({ grantId: true }).extend({ grantId: cloudDesktopGrantSchema.shape.grantId.optional() }).strict().safeParse(raw);
    if (!parsed.success) throw new Error('Choose the exact original project/provider/machine/revision and displayed grant generation for withdrawal.');
    const shared = desktopShare[1] === 'share';
    if (shared) await cloudComputers.viewerTarget(parsed.data.workspace, parsed.data.provider, { machineId: parsed.data.machineId, revision: parsed.data.revision });
    return send(200, await devices.setSharedCloudDesktop(accountId, deviceId, parsed.data, shared));
  }
  if (url.pathname === '/v1/remote/cloud-desktop-grants' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['accountId', 'deviceId'].includes(key)) || typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new Error('Choose the original paired account and device.');
    }
    return send(200, await devices.cloudDesktopGrants(input.accountId, input.deviceId));
  }

  const managementShare = /^\/v1\/remote\/((?:un)?share)-cloud-management$/.exec(url.pathname);
  if (managementShare && req.method === 'POST') {
    const { accountId, deviceId, ...raw } = await body(req);
    if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new CloudComputerError(400, 'Choose the original paired account and device.');
    const parsed = cloudManagementGrantSchema.omit({ grantId: true, bindingKey: true }).extend({
      grantId: cloudManagementGrantSchema.shape.grantId.optional(),
      bindingKey: cloudManagementGrantSchema.shape.bindingKey.optional(),
    }).strict().safeParse(raw);
    if (!parsed.success) throw new CloudComputerError(400, 'Choose the original cloud project/provider, explicit capabilities and displayed grant generation for withdrawal.');
    if (managementShare[1] === 'share') {
      const binding = await cloudComputers.managementBinding(parsed.data.workspace, parsed.data.provider);
      if (parsed.data.bindingKey && parsed.data.bindingKey !== binding.bindingKey) {
        throw new CloudComputerError(409, 'The displayed original cloud provider configuration or credential changed.');
      }
      return send(200, await devices.setSharedCloudManagement(accountId, deviceId, { ...parsed.data, bindingKey: binding.bindingKey }, true));
    }
    const grant = (await devices.cloudManagementGrants(accountId, deviceId)).find(
      row => row.grantId === parsed.data.grantId && row.workspace === parsed.data.workspace && row.provider === parsed.data.provider,
    );
    if (!grant) throw new CloudComputerError(409, 'Choose the current displayed original cloud management grant before withdrawing it.');
    return send(200, await devices.setSharedCloudManagement(accountId, deviceId, grant, false));
  }
  if (url.pathname === '/v1/remote/cloud-management-grants' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['accountId', 'deviceId'].includes(key)) || typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new CloudComputerError(400, 'Choose the original paired account and device.');
    }
    return send(200, await devices.cloudManagementGrants(input.accountId, input.deviceId));
  }

  const systemDesktopShare = /^\/v1\/remote\/((?:un)?share)-system-desktop$/.exec(url.pathname);
  if (systemDesktopShare && req.method === 'POST') {
    const { accountId, deviceId, ...raw } = await body(req);
    if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new CloudComputerError(400, 'Choose the original paired account and device.');
    const input = systemDesktopGrantSchema.omit({ grantId: true }).extend({ grantId: systemDesktopGrantSchema.shape.grantId.optional() }).strict().safeParse(raw);
    if (!input.success) throw new CloudComputerError(400, 'Choose the exact original system profile/driver/device/session and displayed grant ID for withdrawal.');
    const shared = systemDesktopShare[1] === 'share';
    if (shared) {
      const bridge = systemDesktopSource(input.data.profile);
      const status = bridge?.status();
      if (!status?.connected || status.kind !== 'windows-desktop' || status.deviceId !== input.data.deviceId || status.sessionId !== input.data.sessionId || bridge?.browserKey() !== input.data.driverKey) {
        throw new CloudComputerError(409, 'The displayed original Windows desktop profile or driver changed.');
      }
    }
    return send(200, await devices.setSharedSystemDesktop(accountId, deviceId, input.data, shared));
  }
  if (url.pathname === '/v1/remote/system-desktop-grants' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => !['accountId', 'deviceId'].includes(key)) || typeof input.accountId !== 'string' || typeof input.deviceId !== 'string') {
      throw new CloudComputerError(400, 'Choose the original paired account and device.');
    }
    return send(200, await devices.systemDesktopGrants(input.accountId, input.deviceId));
  }

  // Thread & account-level sharing
  const threadShare = /^\/v1\/tasks\/([a-f0-9-]{36})\/((?:un)?share-thread(?:-replies|-controls|-files|-queue)?)$/.exec(url.pathname);
  if (threadShare && req.method === 'POST') {
    const [, id, action] = threadShare;
    const { accountId, deviceId } = await body(req);
    if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new Error('Provide the paired account and device IDs.');
    const shared = action!.startsWith('share-');
    if (shared) {
      const task = await runtime.metadata(id!);
      if (task.remotePolicy) return send(409, { error: 'Share an original local thread from the host.' });
      if (task.room) return send(409, { error: 'Assistant rooms are available from the local host.' });
      if (action!.endsWith('-queue')) await runtime.ownerWorkQueue(id!);
    }
    const access = action!.endsWith('-queue') ? 'queue' : action!.endsWith('-files') ? 'files' : action!.endsWith('-controls') ? 'controls' : action!.endsWith('-replies') ? 'replies' : 'view';
    return send(200, await devices.setSharedThread(accountId, deviceId, id!, shared, access));
  }

  const accountShare = /^\/v1\/(assistant-rooms|tasks|work-items)\/([a-f0-9-]{36})\/accounts(?:\/([A-Za-z0-9][A-Za-z0-9_-]{0,79}))?$/.exec(url.pathname);
  if (accountShare) {
    const [, resource, id, accountId] = accountShare;
    const scope = resource === 'work-items' ? 'shared-work-items' : resource === 'assistant-rooms' ? 'shared-rooms' : 'shared-threads';
    if (scope === 'shared-work-items') {
      await runtime.workItems.get(id!);
    } else {
      const meta = await runtime.metadata(id!).catch(error => {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      });
      if (scope === 'shared-rooms' ? !meta?.room : !meta || meta.room || meta.remotePolicy) {
        return send(404, { error: 'The requested local room or thread was not found.' });
      }
    }
    if (!accountId && req.method === 'GET') return send(200, await devices.accountGrants(scope, id!));
    if (accountId && (req.method === 'PUT' || req.method === 'DELETE')) {
      return send(200, await devices.setAccountGrant(scope, id!, accountId, req.method === 'PUT' ? await body(req) : null));
    }
    return send(405, { error: 'Method not allowed' });
  }

  return false;
};
