import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { browserProfilePattern, type Config } from '../config.js';
import { ComputerBridge } from '../computer.js';
import { attachWindowsDesktopHold } from '../windows-desktop-hold.js';
import type { LocalRuntime, RuntimeOptions, ComputerRuntime } from '../runtime.js';
import type { RemoteDevices } from '../remote-devices.js';
import type { NativeMobile } from '../native-mobile.js';
import type { NativeComputerLinks } from '../native-computer-links.js';
import type { CloudComputers } from '../cloud-computers.js';
import type { createCloudComputerAccess } from '../cloud-computers-access.js';
import type { createCloudDesktopViewer } from '../cloud-desktop-viewer.js';
import type { Organizations } from '../organizations.js';
import type { TemplateLibrary } from '../template-library.js';
import type { RemoteTemplateCatalog } from '../remote-template-catalog.js';
import type { TemplateInstallRequests } from '../template-install-requests.js';
import type { TemplateVersions } from '../template-versions.js';
import type { SavedPages } from '../saved-pages.js';
import type { createPagePreviews } from '../page-preview.js';
import type { CustomModelProviders } from '../custom-model-providers.js';
import { createWorkboardAccess } from '../workboard-access.js';
import { createWorkbenchAccess } from '../workbench-access.js';
import { createSkillsCatalogAccess } from '../skills-catalog-access.js';
import { createProjectModelAccess } from '../project-model-access.js';
import { createProjectMcpAccess } from '../project-mcp-access.js';
import { createProjectAssistantsAccess } from '../project-assistants-access.js';
import { createAssistantTeamsAccess } from '../assistant-teams-access.js';
import { createWorkspaceSnapshotAccess } from '../workspace-snapshot-access.js';
import { createMcpConnectionsAccess } from '../mcp-connections-access.js';
import { createVoiceCallAccess } from '../voice-call-access.js';
import { createSavedPagesAccess } from '../saved-pages-access.js';
import { createTemplateInstallAccess } from '../template-install-access.js';
import { createComputerWorkAccess } from '../computer-work-access.js';
import { createOrganizationAccess } from '../organization-access.js';
import { createSubscriptionAccess } from '../subscription-access.js';
import { createGmailWatchAccess } from '../gmail-watch-access.js';
import { createCalendarWatchAccess } from '../calendar-watch-access.js';
import { createBrowserLoginAccess } from '../browser-logins-access.js';
import { createModelLoginAccess } from '../model-login.js';
import { createDailyBudgetAccess } from '../daily-budget-access.js';
import { createTeachingAccess } from '../teaching-access.js';
import { createMemoryManagementAccess } from '../memory-management-access.js';
import { createChannelsHubAccess } from '../channels-hub-access.js';
import { readJsonBody } from './http.js';
import type { ImChannelManager } from '../im-channel-manager.js';
import type { GoogleSync } from '../google-sync.js';

export async function loadOrCreateDaemonToken(dataDir: string): Promise<string> {
  const tokenFile = join(dataDir, 'token');
  let token: string;
  try {
    token = (await readFile(tokenFile, 'utf8')).trim();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    token = randomBytes(32).toString('hex');
    await writeFile(tokenFile, token + '\n', { mode: 0o600 });
  }
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error('Invalid daemon token file');
  return token;
}

export async function connectComputerDrivers(
  config: Config,
  computer: ComputerBridge,
  browserProfiles: Map<string, ComputerBridge>,
  runtimeProfiles: Map<string, ComputerRuntime>,
  cloudComputers: CloudComputers,
) {
  const extensions = config.computer ? [await computer.connect(config.computer)] : [];
  if (config.computer) await attachWindowsDesktopHold(config.dataDir, config.computer, computer);

  const named = Object.entries(config.browserProfiles ?? {});
  const sessions = new Set<string>();
  if (named.length && computer.browserKey()) {
    const session = computer.browserSession();
    if (!session) throw new Error('The default browser must identify its fixed session before adding named profiles.');
    sessions.add(session);
  }
  for (const [name, driver] of named) {
    if (!browserProfilePattern.test(name)) throw new Error('Invalid browser profile name.');
    const profile = new ComputerBridge(true);
    browserProfiles.set(name, profile);
    runtimeProfiles.set(name, profile);
    try {
      await profile.connect(driver);
    } catch {
      await profile.close();
      console.warn('Browser profile ' + name + ' is unavailable at startup.');
      continue;
    }
    await attachWindowsDesktopHold(config.dataDir, driver, profile);
    const session = profile.browserSession();
    if (!session) throw new Error('Browser profile ' + name + ' must identify a fixed browser session.');
    if (sessions.has(session)) throw new Error('Browser profiles cannot use the same browser session.');
    sessions.add(session);
  }
  for (const entry of await cloudComputers.restoreDesktops()) {
    console.warn('Cloud desktop ' + entry.profile + ' is unavailable: ' + entry.problem);
  }
  return extensions;
}

export interface BrowserHandlersInput {
  config: Config;
  origin: string;
  workbenchSecret: string;
  defaultWorkspace?: string;
  runtime: LocalRuntime;
  options?: RuntimeOptions;
  models: RuntimeOptions['models'];
  customProviders: CustomModelProviders;
  devices: RemoteDevices;
  nativeMobile: NativeMobile;
  nativeComputerLinks: NativeComputerLinks;
  cloudDesktopViewer: ReturnType<typeof createCloudDesktopViewer>;
  cloudComputerBrowser: ReturnType<typeof createCloudComputerAccess>;
  organizations: Organizations;
  templates: TemplateLibrary;
  remoteTemplateCatalog: RemoteTemplateCatalog;
  templateRequests: TemplateInstallRequests;
  templateVersions: TemplateVersions;
  savedPages: SavedPages;
  pagePreviews: ReturnType<typeof createPagePreviews>;
  imManager?: ImChannelManager;
  googleSync?: GoogleSync;
}

export function createBrowserHandlers(input: BrowserHandlersInput) {
  const {
    config, origin, runtime, options, models, customProviders, devices, nativeMobile,
    nativeComputerLinks, cloudDesktopViewer, cloudComputerBrowser, organizations,
    templates, remoteTemplateCatalog, templateRequests, templateVersions, savedPages, pagePreviews, imManager, googleSync,
  } = input;

  const workboard = createWorkboardAccess(runtime.workItems, runtime.calendars, devices, origin, readJsonBody);
  const projectModels = createProjectModelAccess(runtime.providers, config.model, origin, readJsonBody);
  const projectMcp = createProjectMcpAccess(runtime.mcp, { gmail: runtime.gmail, calendar: runtime.calendars }, origin, readJsonBody);
  const snapshotsBrowser = createWorkspaceSnapshotAccess(runtime, origin, readJsonBody);
  const mcpConnections = createMcpConnectionsAccess(runtime.mcp, origin, readJsonBody);
  const projectAssistants = createProjectAssistantsAccess(
    runtime.assistants,
    models,
    origin,
    req => readJsonBody(req, 131_072),
    workspace => runtime.skillCatalog(workspace),
    workspace => runtime.computerProfiles(workspace).map(({ name, connected }) => ({ name, connected })),
    workspace => runtime.providers.selected(config.model, workspace),
    workspace => runtime.mcp.availableTools(workspace),
  );
  const assistantTeams = createAssistantTeamsAccess(runtime, origin, readJsonBody, projectAssistants.link);
  const voiceCalls = createVoiceCallAccess(runtime, origin, readJsonBody);
  const skillsBrowser = createSkillsCatalogAccess(runtime, origin, readJsonBody);
  const memoryBrowser = createMemoryManagementAccess(runtime, origin, readJsonBody);
  const channelsBrowser = createChannelsHubAccess(runtime, devices, origin, readJsonBody, imManager, googleSync, nativeMobile);
  const pagesBrowser = createSavedPagesAccess(savedPages, runtime, pagePreviews, origin, req => readJsonBody(req, 820_000), organizations);
  const templateBrowser = createTemplateInstallAccess(
    templateRequests, templateVersions, templates, runtime, origin,
    req => readJsonBody(req, 1_100_000), remoteTemplateCatalog,
  );
  const computerWorkBrowser = createComputerWorkAccess(
    runtime.remoteComputerWork, nativeComputerLinks, origin, readJsonBody, cloudComputerBrowser.link, nativeMobile,
  );
  const organizationBrowser = createOrganizationAccess(organizations, runtime, devices, templates, savedPages, origin, readJsonBody);
  const subscriptionBrowser = createSubscriptionAccess(runtime, origin, readJsonBody);
  const gmailWatchBrowser = createGmailWatchAccess(runtime, origin, readJsonBody, googleSync);
  const calendarWatchBrowser = createCalendarWatchAccess(runtime, origin, readJsonBody, googleSync);
  const browserLoginBrowser = createBrowserLoginAccess(runtime, origin, req => readJsonBody(req, 16_384));
  const modelLogins = createModelLoginAccess(
    models,
    origin,
    config.remoteOrigin,
    req => readJsonBody(req, req.url?.startsWith('/remote/model-login/custom-providers') ? 262_144 : 16_384),
    customProviders,
    options?.models ? config.dataDir : undefined,
  );
  const dailyBudgetBrowser = createDailyBudgetAccess(runtime.dailyBudget, origin, readJsonBody);
  const teachingBrowser = createTeachingAccess(runtime.teaching, origin, req => readJsonBody(req, 32_768));

  const workbench = createWorkbenchAccess(runtime, origin, readJsonBody, {
    workboard: workboard.link,
    model: projectModels.link,
    modelLogin: async () => modelLogins.create(),
    dailyBudget: async () => dailyBudgetBrowser.link(),
    teaching: teachingBrowser.link,
    memory: memoryBrowser.link,
    skills: skillsBrowser.link,
    channels: channelsBrowser.link,
    mcp: projectMcp.link,
    connections: async () => mcpConnections.link(),
    pages: pagesBrowser.link,
    templates: templateBrowser.link,
    computers: computerWorkBrowser.link,
    cloudComputers: cloudComputerBrowser.link,
    subscriptions: subscriptionBrowser.link,
    gmailWatches: gmailWatchBrowser.link,
    calendarWatches: calendarWatchBrowser.link,
    logins: browserLoginBrowser.link,
  }, pagePreviews.issue, { voiceCallLink: voiceCalls.link, workbenchSecret: input.workbenchSecret, defaultWorkspace: input.defaultWorkspace });

  // Ordered dispatch table used by public route handler (preserves exact pre-auth evaluation order).
  const preRemoteHandlers = [
    modelLogins,
    dailyBudgetBrowser,
    teachingBrowser,
    memoryBrowser,
    skillsBrowser,
    channelsBrowser,
  ];
  const postRemoteHandlers = [
    workbench,
    workboard,
    projectModels,
    projectMcp,
    snapshotsBrowser,
    mcpConnections,
    projectAssistants,
    assistantTeams,
    voiceCalls,
    pagesBrowser,
    templateBrowser,
    computerWorkBrowser,
    cloudDesktopViewer,
    cloudComputerBrowser,
    organizationBrowser,
    subscriptionBrowser,
    gmailWatchBrowser,
    calendarWatchBrowser,
    browserLoginBrowser,
  ];

  return {
    workboard,
    workbench,
    projectModels,
    projectMcp,
    snapshotsBrowser,
    mcpConnections,
    projectAssistants,
    assistantTeams,
    voiceCalls,
    memoryBrowser,
    channelsBrowser,
    pagesBrowser,
    templateBrowser,
    computerWorkBrowser,
    organizationBrowser,
    subscriptionBrowser,
    gmailWatchBrowser,
    calendarWatchBrowser,
    browserLoginBrowser,
    modelLogins,
    dailyBudgetBrowser,
    teachingBrowser,
    preRemoteHandlers,
    postRemoteHandlers,
  };
}

export type BrowserHandlers = ReturnType<typeof createBrowserHandlers>;
