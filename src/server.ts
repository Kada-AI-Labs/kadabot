import { createServer } from 'node:http';
import { mkdir } from 'node:fs/promises';
import { timingSafeEqual } from 'node:crypto';
import { join } from 'node:path';
import lockfile from 'proper-lockfile';
import type { Config } from './config.js';
import { ComputerBridge } from './computer.js';
import { CloudComputers, CloudComputerError } from './cloud-computers.js';
import { createCloudComputerAccess } from './cloud-computers-access.js';
import { createCloudDesktopViewer } from './cloud-desktop-viewer.js';
import { SharedCloudDesktops } from './shared-cloud-desktops.js';
import { SharedCloudManagement } from './shared-cloud-management.js';
import { SharedSystemDesktops } from './shared-system-desktops.js';
import { DesktopOwnershipRecovery } from './desktop-ownership-recovery.js';
import { LocalRuntime, type RuntimeOptions, type ComputerRuntime } from './runtime.js';
import { persistentCloudModels } from './models.js';
import { CustomModelProviders } from './custom-model-providers.js';
import { errorText } from './util.js';
import { createRemoteHandler, quarantineLegacyRemoteTasks } from './remote.js';
import { RemoteDevices } from './remote-devices.js';
import { createChartPreviews } from './chart-preview.js';
import { createPagePreviews } from './page-preview.js';
import { watchGithubIssues } from './github-routine-events.js';
import { TemplateLibrary } from './template-library.js';
import { RemoteTemplateCatalog } from './remote-template-catalog.js';
import { TemplateInstallRequests, type TemplateRequestAccess } from './template-install-requests.js';
import { TemplateVersions } from './template-versions.js';
import { NativeComputerLinks, NativeComputerLinkError } from './native-computer-links.js';
import { RemoteComputerError } from './remote-computer-work.js';
import { ShareError } from './ports/openmaus-share/folder-disk.js';
import { Organizations, OrganizationError } from './organizations.js';
import { SavedPages, SavedPageError } from './saved-pages.js';
import { windowCounter } from './ports/page-share-window-counter.js';
import { NativeMobile } from './native-mobile.js';
import { readJsonBody, sendJson, sendRouteError, type RouteModule, type ServerServices } from './server/http.js';
import { connectComputerDrivers, createBrowserHandlers, loadOrCreateDaemonToken } from './server/bootstrap.js';
import { handlePublicRoutes } from './server/routes/public.js';
import { handleComputersAndPagesRoutes } from './server/routes/computers-and-pages.js';
import { handleAutomationRoutes } from './server/routes/automation.js';
import { handleOrgAndTemplatesRoutes } from './server/routes/org-and-templates.js';
import { handleSettingsRoutes } from './server/routes/settings.js';
import { handleRemoteGrantsRoutes } from './server/routes/remote-grants.js';
import { handleRoomsAndTasksRoutes } from './server/routes/rooms-and-tasks.js';
import { ImChannelManager } from './im-channel-manager.js';
import { GoogleSync } from './google-sync.js';

const AUTHENTICATED_ROUTES: readonly RouteModule[] = [
  handleComputersAndPagesRoutes,
  handleAutomationRoutes,
  handleOrgAndTemplatesRoutes,
  handleSettingsRoutes,
  handleRemoteGrantsRoutes,
  handleRoomsAndTasksRoutes,
];

export async function serve(config: Config, options?: RuntimeOptions) {
  await mkdir(config.dataDir, { recursive: true, mode: 0o700 });
  const release = await lockfile.lock(config.dataDir, {
    stale: 5000,
    update: 1000,
    retries: { retries: 6, minTimeout: 1000, maxTimeout: 1000 },
  });

  const origin = `http://127.0.0.1:${config.port}`;
  const computer = new ComputerBridge();
  const browserProfiles = new Map<string, ComputerBridge>();
  const runtimeProfiles = new Map<string, ComputerRuntime>(config.browserProfiles ? [] : options?.browserProfiles ?? []);
  const closeComputers = () => Promise.all([computer.close(), ...[...browserProfiles.values()].map(profile => profile.close())]);
  const desktopOwnershipRecovery = new DesktopOwnershipRecovery({
    isConnected: session => [computer, ...browserProfiles.values()].some(bridge => {
      const status = bridge.status();
      const ownership = status.localProcessOwnership;
      return (ownership?.session === session && ownership.state !== 'released') || (status.connected && bridge.browserSession() === session);
    }),
  });

  let ready = false;
  let runtime: LocalRuntime | undefined;
  let googleSync: GoogleSync | undefined;
  let services: ServerServices | undefined;
  let pushRun: Promise<void> | undefined;
  let pushTimer: NodeJS.Timeout | undefined;
  const githubAbort = new AbortController();
  let githubRun: Promise<void> | undefined;

  let token: string;
  try {
    token = await loadOrCreateDaemonToken(config.dataDir);
  } catch (error) {
    await release();
    throw error;
  }

  const templates = new TemplateLibrary(config.dataDir);
  const chartPreviews = createChartPreviews(origin);
  const pagePreviews = createPagePreviews(origin, { embedded: true });
  const savedPages = new SavedPages(config.dataDir, id => {
    if (!runtime) throw new SavedPageError(503, 'The local runtime is not ready.');
    return runtime.status(id);
  }, token);
  const sharedPageReads = windowCounter(60_000);

  const organizations = new Organizations(config.dataDir, async (scope, id) => {
    if (!runtime) throw new OrganizationError(503, 'The local runtime is not ready.');
    if (scope === 'shared-pages') {
      const page = await savedPages.resource(id);
      return { version: page.currentVersion, workspace: page.workspace };
    }
    if (scope === 'shared-templates') {
      await templates.read(id);
      return;
    }
    if (scope === 'shared-work-items') {
      const item = await runtime.workItems.get(id);
      return { workspace: item.workspace };
    }
    const meta = await runtime.metadata(id);
    if (meta.remotePolicy || (scope === 'shared-rooms' ? !meta.room : !!meta.room)) {
      throw new OrganizationError(400, 'Register an original local resource of the selected type.');
    }
    return { workspace: meta.workspace };
  });

  const devices = new RemoteDevices(config.dataDir, organizations);
  const imManager = new ImChannelManager(config, devices);
  const nativeMobile = new NativeMobile(config.dataDir, config.nativeMobile, config.remoteOrigin ?? origin, config.port, devices);
  const nativeComputerLinks = new NativeComputerLinks(config.dataDir, config.remoteComputers ?? [], () => nativeMobile.candidates(), {
    retireComputerIdentity: async (computerId, recoveryId) => {
      if (!runtime) throw new NativeComputerLinkError(503, 'The original work registry is not ready.', 'binding');
      return runtime.remoteComputerWork.retireComputerIdentity(computerId, recoveryId);
    },
  });
  const remoteTemplateCatalog = new RemoteTemplateCatalog(config.dataDir, config.remoteComputers ?? [], templates, {
    request: async (peer, path, value, signal) =>
      await nativeComputerLinks.request(peer, path, value, signal) ?? await options?.remoteComputerRequest?.(peer, path, value, signal),
    routeInfo: async peer =>
      await nativeComputerLinks.routeInfo(peer) ?? await options?.remoteComputerRouteInfo?.(peer),
  });

  const cloudComputers = new CloudComputers(config.dataDir, config.cloudComputers ?? [], {
    desktopChanged: (profile, bridge) => {
      if (bridge) {
        if (Object.hasOwn(config.browserProfiles ?? {}, profile) || (runtimeProfiles.has(profile) && runtimeProfiles.get(profile) !== browserProfiles.get(profile))) {
          throw new CloudComputerError(409, 'The original cloud desktop profile name is already owned by another driver.');
        }
        browserProfiles.set(profile, bridge);
        runtimeProfiles.set(profile, bridge);
      } else {
        const original = browserProfiles.get(profile);
        if (original && runtimeProfiles.get(profile) === original) runtimeProfiles.delete(profile);
        browserProfiles.delete(profile);
      }
    },
  });

  const cloudViewerControl = async (profile: string, driver: string, action: 'takeover' | 'return', controlOwner?: string) => {
    if (!runtime) throw new CloudComputerError(503, 'The original runtime is not ready.');
    return runtime.computerControl(action, profile, driver, controlOwner);
  };
  const cloudDesktopViewer = createCloudDesktopViewer(cloudComputers, origin, readJsonBody, cloudViewerControl);
  const pairedCloudViewer = config.remoteOrigin?.startsWith('https://')
    ? createCloudDesktopViewer(cloudComputers, config.remoteOrigin, readJsonBody, cloudViewerControl, '/remote/cloud-desktop/viewer')
    : undefined;
  const sharedCloudDesktops = pairedCloudViewer ? new SharedCloudDesktops(cloudComputers, pairedCloudViewer, devices, () => ready) : undefined;
  const sharedCloudManagement = new SharedCloudManagement(cloudComputers, devices, () => ready);
  const systemDesktopSource = (profile: string | null) => profile === null ? computer : browserProfiles.get(profile);
  const sharedSystemDesktops = new SharedSystemDesktops(
    config.dataDir,
    devices,
    systemDesktopSource,
    async (profile, driver, action, viewId) => {
      if (!runtime) throw new CloudComputerError(503, 'The original runtime is not ready.');
      return runtime.computerControl(action, profile ?? undefined, driver, viewId);
    },
    () => ready,
    proof => nativeMobile.signDesktopHostProof(proof),
  );
  const cloudComputerBrowser = createCloudComputerAccess(cloudComputers, origin, readJsonBody, cloudViewerControl, cloudDesktopViewer);

  const server = createServer(async (req, res) => {
    const send = (status: number, data: unknown): true => {
      sendJson(res, status, data);
      return true;
    };
    try {
      if (!ready || !services) return void send(503, { error: 'Runtime is starting' });
      const url = new URL(req.url ?? '/', origin);
      if (url.pathname === '/google-auth/callback' && req.method === 'GET' && googleSync) {
        if (req.headers.host !== new URL(origin).host || url.origin !== origin) {
          return void send(403, { error: 'Google 回调必须来自本机地址。' });
        }
        const result = await googleSync.handleCallback(url, origin);
        res.writeHead(result.status, {
          'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
          'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
        });
        res.end(result.html);
        return;
      }
      const ctx = { req, res, url, services, body: readJsonBody, send };

      if (await handlePublicRoutes(ctx)) return;

      // Authenticate local daemon API requests
      const supplied = Buffer.from(req.headers.authorization?.replace(/^Bearer /, '') ?? '');
      const expected = Buffer.from(token);
      if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return void send(401, { error: 'Unauthorized' });
      if (req.headers.origin && req.headers.origin !== origin) return void send(403, { error: 'Cross-origin requests are not allowed' });

      for (const route of AUTHENTICATED_ROUTES) {
        if (await route(ctx)) return;
      }
      send(404, { error: 'Not found' });
    } catch (error) {
      sendRouteError(res, error);
    }
  });

  try {
    const extensions = await connectComputerDrivers(config, computer, browserProfiles, runtimeProfiles, cloudComputers);
    const models = options?.models ?? await persistentCloudModels();
    const customProviders = new CustomModelProviders(
      config.dataDir,
      models,
      (id, remaining) => runtime!.providers.invalidateChecks(id, remaining),
    );
    await customProviders.restore();

    runtime = new LocalRuntime(config, {
      ...options,
      models,
      pages: savedPages,
      extensions: [...extensions, ...(options?.extensions ?? [])],
      nativeRoutineAdmission: (originScope, workspace, revision, messageId) =>
        devices.workflowScheduleAdmission(originScope, workspace, revision, messageId),
      remoteComputerRequest: async (peer, path, payload, signal) => {
        try {
          return await nativeComputerLinks.request(peer, path, payload, signal) ?? await options?.remoteComputerRequest?.(peer, path, payload, signal);
        } catch (error) {
          if (error instanceof NativeComputerLinkError) throw new RemoteComputerError(error.status, error.message, error.kind);
          throw error;
        }
      },
      remoteComputerRouteInfo: async peer =>
        await nativeComputerLinks.routeInfo(peer) ?? await options?.remoteComputerRouteInfo?.(peer),
      computer: config.computer ? computer : options?.computer,
      browserProfiles: runtimeProfiles,
    });
    googleSync = new GoogleSync(config, runtime.routines);

    const templateAccess: TemplateRequestAccess = async (peer, slug, expectedDigest, work) => {
      const admitted = await devices.withPairedDevice(peer.tokenHash, async device => {
        if (device.accountId !== peer.accountId || device.deviceId !== peer.deviceId) throw new ShareError('The original requesting device changed.', 403);
        if (!device.sharedTemplates?.some(grant => grant.slug === slug && grant.files === true)) {
          throw new ShareError('A current template files grant is required for installation requests.', 403);
        }
        const source = await templates.read(slug);
        if (expectedDigest !== undefined && source.digest !== expectedDigest) {
          throw new ShareError('The original requested template version changed or was withdrawn.', 409);
        }
        return { value: await work(source) };
      });
      if (!admitted) throw new ShareError('The original installation requester is no longer paired.', 401);
      return admitted.value;
    };

    const templateRequests = new TemplateInstallRequests(config.dataDir, templates, runtime, templateAccess);
    const templateVersions = new TemplateVersions(config.dataDir, templates, runtime);
    const browsers = createBrowserHandlers({
      workbenchSecret: token,
      config, origin, runtime, options, models, customProviders, devices, nativeMobile,
      nativeComputerLinks, cloudDesktopViewer, cloudComputerBrowser, organizations,
      templates, remoteTemplateCatalog, templateRequests, templateVersions, savedPages, pagePreviews, imManager, googleSync,
    });
    const remote = createRemoteHandler(runtime, {
      directory: join(config.dataDir, 'remote'),
      origin: config.remoteOrigin ?? origin,
      computers: config.remoteComputers,
      devices: () => devices.credentials(),
      sharedDevices: devices,
      nativeClients: nativeMobile,
      nativePushSettings: () => nativeMobile.pushSettings(),
      assistantSettings: browsers.projectAssistants.settings,
      organizations,
      templates,
      templateRequests,
      pages: savedPages,
      cloudDesktops: sharedCloudDesktops,
      cloudManagement: sharedCloudManagement,
      systemDesktops: sharedSystemDesktops,
      ...(config.nativeMobile?.pushRelayOrigin
        ? { nativePush: { relayOrigin: config.nativeMobile.pushRelayOrigin, computerId: String((await nativeMobile.status()).id) } }
        : {}),
      push: config.remotePush && Boolean(config.remoteOrigin),
    });

    services = {
      config, origin, runtime, isReady: () => ready, devices, nativeMobile, nativeComputerLinks,
      cloudComputers, cloudDesktopViewer, pairedCloudViewer, cloudComputerBrowser, desktopOwnershipRecovery,
      systemDesktopSource, organizations, templates, remoteTemplateCatalog, templateRequests, templateVersions,
      savedPages, sharedPageReads, chartPreviews, pagePreviews, remote, browsers,
    };

    cloudDesktopViewer.attach(server);
    pairedCloudViewer?.attach(server);
    await nativeMobile.attach(server);
    server.on('upgrade', (request, socket) => {
      const path = URL.parse(request.url ?? '/', origin)?.pathname;
      if (path !== cloudDesktopViewer.channel && (!pairedCloudViewer || path !== pairedCloudViewer.channel) && !(nativeMobile.isEnabled() && path === '/native/channel')) {
        socket.destroy();
      }
    });

    await new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(config.port, '127.0.0.1', resolve);
    });

    await quarantineLegacyRemoteTasks(runtime, join(config.dataDir, 'remote'));
    await runtime.recover();
    await runtime.localSetup();
    ready = true;
    void imManager.startConfigured().catch(error => console.error('IM channel startup failed. ' + errorText(error)));
    void googleSync.start().catch(error => console.error('Google sync startup failed. ' + errorText(error)));

    const webPushEnabled = config.remotePush && config.remoteOrigin;
    // The owner may enable native push after the server has started.
    pushTimer = setInterval(() => {
      if (pushRun || (!webPushEnabled && !nativeMobile.pushSettings())) return;
      pushRun = remote.pollPush()?.catch(() => console.error('Could not check remote push updates.'))
        .finally(() => { pushRun = undefined; });
    }, 5000);
    pushTimer.unref();
    if (config.githubIssuePolling?.length) {
      githubRun = watchGithubIssues(config.dataDir, config.githubIssuePolling, runtime.routines, githubAbort.signal, config.githubIssueTokenEnv)
        .catch(error => console.error('GitHub issue watcher stopped. ' + errorText(error)));
    }
  } catch (error) {
    server.close();
    await googleSync?.close();
    await nativeComputerLinks.close();
    await cloudDesktopViewer.close();
    sharedCloudDesktops?.close();
    sharedCloudManagement.close();
    sharedSystemDesktops.close();
    await pairedCloudViewer?.close();
    await cloudComputers.close();
    await runtime?.close();
    await nativeMobile.close();
    await imManager.close();
    await closeComputers();
    await release();
    throw error;
  }

  let closing = false;
  return {
    runtime,
    async close() {
      if (closing) return;
      closing = true;
      ready = false;
      clearInterval(pushTimer);
      services?.browsers.modelLogins.close();
      githubAbort.abort();
      await Promise.all([googleSync?.close(), imManager.close()]);
      await remoteTemplateCatalog.close();
      await nativeComputerLinks.close();
      await cloudDesktopViewer.close();
      sharedCloudDesktops?.close();
      sharedCloudManagement.close();
      sharedSystemDesktops.close();
      await pairedCloudViewer?.close();
      await cloudComputers.close();
      await nativeMobile.close();
      server.closeAllConnections();
      await new Promise<void>(resolve => server.close(() => resolve()));
      try {
        await Promise.all([pushRun, githubRun]);
        await runtime!.close();
        await closeComputers();
      } finally {
        await release();
      }
    },
  };
}
