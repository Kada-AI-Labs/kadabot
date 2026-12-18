import { MemoryMutationError } from '../../user-memory.js';
import type { McpDefinition } from '../../mcp-tools.js';
import { runMcpConnectionAction, type McpConnectionAction } from '../../mcp-connection-actions.js';
import type { RouteModule } from '../http.js';

export const handleSettingsRoutes: RouteModule = async ({ req, url, services, body, send }) => {
  const { config, origin, runtime, devices, browsers } = services;

  if (url.pathname === '/v1/workbench/link' && req.method === 'POST') {
    if (req.headers.host !== `127.0.0.1:${config.port}`) return send(403, { error: 'Use the local workbench address.' });
    return send(201, await browsers.workbench.link((await body(req)).workspace));
  }

  // Environment & memory management
  if (url.pathname === '/v1/environment' && req.method === 'GET') return send(200, await runtime.localSetup());
  if (url.pathname === '/v1/environment/memory' && req.method === 'GET') {
    return send(200, await runtime.localMemory(url.searchParams.get('workspace') ?? undefined, url.searchParams.get('assistant') ?? undefined));
  }
  if (url.pathname === '/v1/settings/memory/capture') {
    if (req.method === 'GET') return send(200, await runtime.memoryCapture(url.searchParams.get('workspace') ?? ''));
    if (req.method === 'PUT') {
      const { workspace, enabled } = await body(req);
      if (typeof workspace !== 'string' || typeof enabled !== 'boolean') throw new MemoryMutationError(400, 'Provide a workspace path and a boolean enabled setting.');
      return send(200, await runtime.memoryCapture(workspace, enabled));
    }
  }
  if (url.pathname === '/v1/settings/memory/review') {
    if (req.method === 'GET') return send(200, await runtime.memoryReview(url.searchParams.get('workspace') ?? ''));
    if (req.method === 'PUT') {
      const { workspace, enabled } = await body(req);
      if (typeof workspace !== 'string' || typeof enabled !== 'boolean') throw new MemoryMutationError(400, 'Provide a workspace path and a boolean enabled setting.');
      return send(200, await runtime.memoryReview(workspace, enabled));
    }
  }
  if (url.pathname === '/v1/environment/memory/candidates' && req.method === 'GET') {
    return send(200, await runtime.memoryCandidates(url.searchParams.get('workspace') ?? '', undefined, undefined, url.searchParams.get('assistant') ?? undefined));
  }
  const candidate = /^\/v1\/environment\/memory\/candidates\/([a-f0-9]{24})\/(accept|reject)$/.exec(url.pathname);
  if (candidate && req.method === 'POST') {
    return send(200, await runtime.memoryCandidates(url.searchParams.get('workspace') ?? '', candidate[1]!, candidate[2] as 'accept' | 'reject', url.searchParams.get('assistant') ?? undefined));
  }
  const memory = /^\/v1\/environment\/memory\/([^/]+)(?:\/(forget))?$/.exec(url.pathname);
  if (memory && ((!memory[2] && req.method === 'PATCH') || (memory[2] === 'forget' && req.method === 'POST'))) {
    const input = await body(req);
    if (typeof input.expectedRevision !== 'string' || typeof input.requestId !== 'string' || (req.method === 'PATCH' && typeof input.text !== 'string')) {
      throw new MemoryMutationError(400, 'Supply expectedRevision, requestId and correction text.');
    }
    return send(200, await runtime.changeMemory(
      decodeURIComponent(memory[1]!),
      { action: memory[2] === 'forget' ? 'forget' : 'correct', expectedRevision: input.expectedRevision, requestId: input.requestId, ...(typeof input.text === 'string' ? { text: input.text } : {}) },
      url.searchParams.get('workspace') ?? undefined,
      url.searchParams.get('assistant') ?? undefined,
    ));
  }
  if (url.pathname === '/v1/environment/refresh' && req.method === 'POST') return send(200, await runtime.localSetup(true));

  // Models, daily budget & teaching
  if (url.pathname === '/v1/settings/models/login-link' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => key !== 'provider') || (input.provider !== undefined && typeof input.provider !== 'string')) {
      throw new Error('Choose only an original Pi provider.');
    }
    return send(200, browsers.modelLogins.create(input.provider as string | undefined));
  }
  if (url.pathname === '/v1/settings/daily-budget/link' && req.method === 'POST') return send(200, browsers.dailyBudgetBrowser.link());
  if (url.pathname === '/v1/settings/daily-budget') {
    if (req.method === 'GET') return send(200, await runtime.dailyBudget.state());
    if (req.method === 'PUT') return send(200, await runtime.dailyBudget.save(await body(req)));
  }
  if (url.pathname === '/v1/teaching/link' && req.method === 'POST') {
    const input = await body(req);
    if (typeof input.workspace !== 'string' || Object.keys(input).some(key => key !== 'workspace')) {
      throw new Error('Choose the original teaching project.');
    }
    return send(200, await browsers.teachingBrowser.link(input.workspace));
  }
  if (url.pathname === '/v1/settings/models/link' && req.method === 'POST') {
    const { workspace } = await body(req);
    if (typeof workspace !== 'string') return send(400, { error: 'Provide the project workspace.' });
    return send(201, await browsers.projectModels.link(workspace));
  }
  if (url.pathname === '/v1/settings/models') {
    const workspace = url.searchParams.get('workspace') ?? undefined;
    if (req.method === 'GET') return send(200, await runtime.providers.list(config.model, workspace));
    if (req.method === 'DELETE') {
      if (!workspace) throw new Error('Provide the current workspace.');
      await runtime.providers.clear(workspace);
      return send(200, { model: await runtime.providers.selected(config.model, workspace) });
    }
  }
  if (['/v1/settings/models/check', '/v1/settings/models/select'].includes(url.pathname) && req.method === 'POST') {
    const input = await body(req);
    if (typeof input.provider !== 'string' || typeof input.modelId !== 'string') throw new Error('Provide provider and modelId.');
    const ref = { provider: input.provider, modelId: input.modelId };
    if (url.pathname.endsWith('/check')) return send(200, await runtime.providers.check(ref));
    if (input.workspace !== undefined && typeof input.workspace !== 'string') throw new Error('Provide a workspace path.');
    return send(200, await runtime.providers.select(ref, input.workspace));
  }

  // Skills
  if (url.pathname === '/v1/settings/skills' && req.method === 'GET') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new Error('Provide the current workspace.');
    return send(200, await runtime.skillCatalog(workspace));
  }
  if (url.pathname === '/v1/settings/skills' && req.method === 'PATCH') {
    const input = await body(req);
    if (typeof input.workspace !== 'string' || typeof input.name !== 'string' || typeof input.enabled !== 'boolean') throw new Error('Provide workspace, name and enabled.');
    return send(200, await runtime.setSkillEnabled(input.workspace, input.name, input.enabled));
  }
  if (url.pathname === '/v1/settings/skills/rollback' && req.method === 'POST') {
    const input = await body(req);
    if (typeof input.name !== 'string' || typeof input.version !== 'string') throw new Error('Provide name and version.');
    return send(200, await runtime.rollbackSkill({ name: input.name, version: input.version }));
  }
  if (url.pathname === '/v1/settings/skills/import' && req.method === 'POST') {
    const { workspace, path, version } = await body(req);
    if (typeof workspace !== 'string' || typeof path !== 'string' || (version !== undefined && (typeof version !== 'string' || !/^[a-f0-9]{64}$/.test(version)))) {
      throw new Error('Provide a workspace, a Skill directory and the current version for an update.');
    }
    return send(200, await runtime.importSkill(workspace, path, version));
  }
  if (url.pathname === '/v1/settings/skills/publish' && req.method === 'POST') {
    const { workspace, path, version } = await body(req);
    if (typeof workspace !== 'string' || typeof path !== 'string' || (version !== undefined && (typeof version !== 'string' || !/^[a-f0-9]{64}$/.test(version)))) {
      throw new Error('Provide a project workspace, Skill directory and the current published version for an update.');
    }
    return send(200, await runtime.publishSkill(workspace, path, version));
  }
  if (url.pathname === '/v1/settings/skills/export' && req.method === 'POST') {
    const { workspace, path, name, version } = await body(req);
    if (typeof workspace !== 'string' || typeof path !== 'string' || typeof name !== 'string' || typeof version !== 'string') {
      throw new Error('Provide workspace, destination, Skill name and version.');
    }
    return send(200, await runtime.exportSkill(workspace, { name, version }, path));
  }

  // MCP connections & project tools
  if (url.pathname === '/v1/settings/mcp/connections-link' && req.method === 'POST') return send(201, browsers.mcpConnections.link());
  if (url.pathname === '/v1/settings/mcp/link' && req.method === 'POST') {
    const { workspace } = await body(req);
    if (typeof workspace !== 'string') return send(400, { error: 'Provide the project workspace.' });
    return send(201, await browsers.projectMcp.link(workspace));
  }
  if (url.pathname === '/v1/settings/mcp') {
    if (req.method === 'GET') return send(200, await runtime.mcp.list());
    if (req.method === 'POST') return send(201, await runtime.mcp.configure(await body(req) as McpDefinition));
  }
  if (url.pathname === '/v1/settings/mcp/project') {
    if (req.method === 'GET') {
      const workspace = url.searchParams.get('workspace');
      if (!workspace) throw new Error('Provide the current workspace.');
      return send(200, { tools: await runtime.mcp.projectTools(workspace) });
    }
    if (req.method === 'PUT') {
      const { workspace, tools } = await body(req);
      if (typeof workspace !== 'string') throw new Error('Provide a workspace path.');
      return send(200, { tools: await runtime.mcp.setProjectTools(workspace, tools) });
    }
  }
  const mcp = /^\/v1\/settings\/mcp\/([^/]+)\/(test|enable|disable|approval|login|logout)$/.exec(url.pathname);
  if (mcp && req.method === 'POST') {
    const id = decodeURIComponent(mcp[1]!);
    return send(200, await runMcpConnectionAction(
      runtime.mcp, id, mcp[2] as McpConnectionAction, () => body(req),
      `${origin}/v1/settings/mcp/oauth/callback`,
    ));
  }

  // Project assistants
  if (url.pathname === '/v1/assistants/browser-link' && req.method === 'POST') {
    return send(201, await browsers.projectAssistants.link((await body(req)).workspace));
  }
  if (url.pathname === '/v1/assistants') {
    if (req.method === 'GET') return send(200, await runtime.assistants.list(url.searchParams.get('workspace')));
    if (req.method === 'POST') return send(201, await runtime.assistants.create(await body(req)));
    return send(405, { error: 'Use GET or POST for assistant definitions.' });
  }
  const assistant = /^\/v1\/assistants\/([a-f0-9-]{36})$/.exec(url.pathname);
  if (assistant) {
    if (req.method === 'GET') return send(200, await runtime.assistants.get(assistant[1]!));
    if (req.method === 'PATCH') return send(200, await runtime.assistants.update(assistant[1]!, await body(req)));
    return send(405, { error: 'Use GET or PATCH for an assistant definition.' });
  }

  // Work items & board
  if (url.pathname === '/v1/work-items') {
    if (req.method === 'GET') return send(200, await runtime.workItems.list(url.searchParams.get('workspace')));
    if (req.method === 'POST') return send(201, await runtime.workItems.create(await body(req)));
  }
  if (url.pathname === '/v1/work-items/board') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new Error('Provide the project workspace.');
    if (req.method === 'GET') return send(200, await runtime.workItems.board(workspace));
    if (req.method === 'PATCH') return send(200, await runtime.workItems.editBoard(workspace, await body(req)));
    return send(405, { error: 'Method not allowed' });
  }
  if (url.pathname === '/v1/work-items/board-link' && req.method === 'POST') {
    const { workspace, manageSharing } = await body(req);
    if (typeof workspace !== 'string') throw new Error('Provide the project workspace.');
    if (manageSharing !== undefined && typeof manageSharing !== 'boolean') throw new Error('Provide a boolean for managing sharing.');
    return send(201, await browsers.workboard.link(workspace, manageSharing === true));
  }
  if (url.pathname === '/v1/work-items/calendar-source' || url.pathname === '/v1/work-items/calendar') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) return send(400, { error: 'Provide the project workspace.' });
    if (url.pathname.endsWith('/calendar')) {
      if (req.method === 'GET') return send(200, await runtime.calendars.month(workspace, url.searchParams.get('month') ?? ''));
    } else {
      if (req.method === 'GET') return send(200, await runtime.calendars.source(workspace));
      if (req.method === 'PUT') return send(200, await runtime.calendars.setSource(workspace, await body(req)));
      if (req.method === 'DELETE') return send(200, await runtime.calendars.clearSource(workspace));
    }
    return send(405, { error: 'Method not allowed' });
  }
  const workItem = /^\/v1\/work-items\/([a-f0-9-]{36})(?:\/(runs|(?:un)?share(?:-(?:replies|controls|edits|starts))?))?$/.exec(url.pathname);
  if (workItem) {
    const id = workItem[1]!;
    if (workItem[2] === 'runs') {
      if (req.method === 'GET') return send(200, await runtime.workItems.runs(id));
      if (req.method === 'POST') return send(201, await runtime.workItems.run(id, await body(req)));
    } else if (workItem[2] && req.method === 'POST') {
      const { accountId, deviceId } = await body(req);
      if (typeof accountId !== 'string' || typeof deviceId !== 'string') throw new Error('Provide accountId and deviceId.');
      const shared = workItem[2].startsWith('share');
      if (shared) await runtime.workItems.get(id);
      const access = workItem[2].split('-')[1] as 'replies' | 'controls' | 'edits' | 'starts' | undefined;
      return send(200, await devices.setSharedWorkItem(accountId, deviceId, id, shared, access));
    } else if (!workItem[2] && req.method === 'PATCH') {
      return send(200, await runtime.workItems.update(id, await body(req)));
    }
  }

  // Credentials & saved browser logins
  if (url.pathname === '/v1/credentials') {
    const project = await runtime.credentialScope(url.searchParams.get('workspace'));
    if (req.method === 'GET') return send(200, await runtime.credentials.list(project));
    if (req.method === 'DELETE') {
      const input = await body(req);
      if (typeof input.name !== 'string' || typeof input.revision !== 'number') throw new Error('Provide credential name and displayed revision.');
      await runtime.credentials.remove(project, input.name, input.revision);
      return send(200, { removed: true });
    }
  }
  if (url.pathname === '/v1/browser-logins') {
    const project = await runtime.credentialScope(url.searchParams.get('workspace'));
    if (req.method === 'GET') return send(200, await runtime.browserLogins.list(project));
    if (req.method === 'POST') return send(200, await runtime.browserLogins.save(project, await body(req).catch(() => { throw new Error('Invalid protected browser login input.'); })));
    if (req.method === 'DELETE') return send(200, await runtime.browserLogins.remove(project, await body(req)));
    return send(405, { error: 'Method not allowed' });
  }
  if (url.pathname === '/v1/browser-logins/browser-link' && req.method === 'POST') {
    return send(200, await browsers.browserLoginBrowser.link((await body(req)).workspace));
  }
  const loginReceipt = /^\/v1\/browser-logins\/receipts\/([A-Za-z0-9_-]{1,120})$/.exec(url.pathname);
  if (loginReceipt && req.method === 'GET') {
    return send(200, await runtime.browserLogins.receipt(await runtime.credentialScope(url.searchParams.get('workspace')), loginReceipt[1]!));
  }

  return false;
};
