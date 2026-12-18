import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Models } from '@earendil-works/pi-ai';
import { pickerModels } from './provider-settings.js';
import type { ModelRef } from './config.js';
import { AssistantError, assistantProject, type Assistants } from './assistants.js';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import { projectAssistantsPage } from './legacy-pages/project-assistants-page.js';
import type { SkillCatalogEntry } from './skills.js';
import { tryServeSpaShell } from './web-spa.js';

const prefix = '/project-assistants';
function settingsInput(project:string,input:Record<string,unknown>,namespace:'browser-'|'phone-'){
  const {requestId,...value}=input;
  if(typeof requestId!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(requestId)||Object.hasOwn(value,'workspace'))throw new AssistantError(400,'Provide the original request ID and assistant settings.');
  return {value,scope:{requestId:namespace+requestId,workspace:project,project}};
}

export function createProjectAssistantsAccess(assistants: Assistants, models: Models, origin: string,
  readBody: (request: IncomingMessage) => Promise<Record<string, unknown>>,
  skills: (workspace: string) => Promise<SkillCatalogEntry[]>,
  browserProfiles: (workspace:string) => { name: string; connected: boolean }[],
  defaultModel: (workspace: string) => Promise<ModelRef | undefined>,
  mcpTools: (workspace: string) => Promise<Array<{ name: string; label: string; connectionId: string; description?: string }>> = async () => []) {
  const host = new URL(origin).host, sessions = createLocalBrowserSessions();
  const settings = {
    async state(project:string) {
      const selections = Promise.all([assistants.list(project, project), defaultModel(project)]);
      const [[roles, selected], catalog, availableSkills, availableMcpTools] = await Promise.all([
        selections,
        pickerModels(models, {
          configuredOnly: true,
          include: selections.then(([roles, selected]) => [selected, ...roles.map(role => role.model)]),
        }),
        skills(project),
        mcpTools(project),
      ]);
      return { project, windows: process.platform === 'win32', roles, models: catalog,
        defaultModel: selected ?? null, skills: availableSkills, browserProfiles: browserProfiles(project),
        mcpTools: availableMcpTools };
    },
    async role(project:string,id:string) {
      if(await assistantProject(project)!==project)throw new AssistantError(409,'The original assistant project changed.');
      const role=await assistants.get(id);if(role.project!==project)throw new AssistantError(404,'Assistant not found in this project.');return role;
    },
    async save(project:string,id:string|undefined,input:Record<string,unknown>,namespace:'browser-'|'phone-') {
      const {value,scope}=settingsInput(project,input,namespace);
      return id?assistants.update(id,value,scope):assistants.create({...value,workspace:project},scope);
    },
    async receipt(project:string,id:string|undefined,input:Record<string,unknown>,namespace:'browser-'|'phone-'){
      const {value,scope}=settingsInput(project,input,namespace);
      return assistants.receipt(id,id?value:{...value,workspace:project},scope);
    },
  };
  async function link(workspace: unknown) {
    return { url: origin + prefix + '?open#' + sessions.ticket(await assistantProject(workspace)) };
  }
  async function handle(req: IncomingMessage, res: ServerResponse, url: URL) {
    const path = url.pathname;
    if (path !== prefix && !path.startsWith(prefix + '/')) return false;
    const send = (status: number, data: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(data));
      return true;
    };
    if (req.headers.host !== host || req.headers.origin && req.headers.origin !== origin) return send(403, { error: 'Use the local project assistants address.' });
    if (path === prefix && req.method === 'GET') {
      if (await tryServeSpaShell(req, res, url)) return true;
      const nonce = randomBytes(18).toString('base64url');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'` });
      res.end(projectAssistantsPage.replace('__ASSISTANTS_NONCE__', nonce));
      return true;
    }
    if (path === prefix + '/session' && req.method === 'POST') {
      const token = sessions.exchange((await readBody(req)).ticket);
      return token ? send(200, { token }) : send(401, { error: 'Open project assistants again from Kada.' });
    }
    const project = sessions.scope(req.headers.authorization);
    if (!project) return send(401, { error: 'Open project assistants again from Kada.' });
    if (path === prefix + '/state' && req.method === 'GET') return send(200,await settings.state(project));
    const id = /^\/project-assistants\/roles\/([a-f0-9-]{36})$/.exec(path)?.[1];
    if (id && req.method === 'GET') {
      return send(200,await settings.role(project,id));
    }
    const create = path === prefix + '/roles' && req.method === 'POST';
    if (create || id && req.method === 'PATCH') {
      return send(create?201:200,await settings.save(project,id,await readBody(req),'browser-'));
    }
    return send(404, { error: 'Project assistant action not found.' });
  }
  return { link, handle, settings };
}
export type ProjectAssistantSettings=ReturnType<typeof createProjectAssistantsAccess>['settings'];
