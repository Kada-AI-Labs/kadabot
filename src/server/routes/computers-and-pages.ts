import { CloudComputerError } from '../../cloud-computers.js';
import type { DesktopOwnershipRecovery } from '../../desktop-ownership-recovery.js';
import { SavedPageError, ownerPageActor } from '../../saved-pages.js';
import { savedPagePreview } from '../../saved-page-preview.js';
import { startPageRevision, readPageRevision, publishPageRevision } from '../../page-revisions.js';
import type { RouteModule } from '../http.js';

export const handleComputersAndPagesRoutes: RouteModule = async ({ req, url, services, body, send }) => {
  const {
    origin, runtime, isReady, nativeMobile, nativeComputerLinks, cloudComputers,
    cloudDesktopViewer, cloudComputerBrowser, desktopOwnershipRecovery,
    savedPages, pagePreviews, browsers,
  } = services;

  // Native mobile pairing & roster
  if (url.pathname === '/v1/native-mobile' && req.method === 'GET') return send(200, await nativeMobile.status());
  if (url.pathname === '/v1/native-mobile/discovered' && req.method === 'GET') return send(200, nativeMobile.candidates());
  if (url.pathname === '/v1/native-mobile/offers' && req.method === 'POST') return send(200, await nativeMobile.offer(await body(req)));
  if (url.pathname === '/v1/native-mobile/clients' && req.method === 'GET') return send(200, await nativeMobile.roster());
  if (url.pathname === '/v1/native-mobile/clients/control' && req.method === 'POST') return send(200, await nativeMobile.clientControl(await body(req)));
  if (url.pathname === '/v1/native-mobile/clients/approve' && req.method === 'POST') return send(200, await nativeMobile.approveClient(await body(req)));
  if (url.pathname === '/v1/native-mobile/pairings/revoke' && req.method === 'POST') return send(200, await nativeMobile.revokePairing(await body(req)));
  if (url.pathname === '/v1/computers/roster' && req.method === 'GET') {
    return send(200, { routes: await nativeComputerLinks.roster(), local: await nativeMobile.roster(), discovery: nativeMobile.candidates() });
  }

  // Cloud computers
  if (url.pathname === '/v1/computers' && req.method === 'GET') return send(200, await runtime.remoteComputerWork.catalog());
  if (url.pathname === '/v1/cloud-computers/browser-link' && req.method === 'POST') return send(200, await cloudComputerBrowser.link((await body(req)).workspace));
  if (url.pathname === '/v1/cloud-computers' && req.method === 'GET') {
    const state = await cloudComputers.state(url.searchParams.get('workspace') ?? '');
    return send(200, { ...state, viewers: cloudDesktopViewer.state(state.workspace) });
  }
  const cloudAction = /^\/v1\/cloud-computers\/(preview|apply)$/.exec(url.pathname);
  if (cloudAction && req.method === 'POST') {
    const { workspace, ...input } = await body(req);
    if (typeof workspace !== 'string') throw new CloudComputerError(400, 'Choose the original project.');
    return send(200, cloudAction[1] === 'preview' ? await cloudComputers.preview(workspace, input) : await cloudComputers.apply(workspace, input));
  }
  const cloudResume = /^\/v1\/cloud-computers\/operations\/([a-f0-9]{64})\/resume$/.exec(url.pathname);
  if (cloudResume && req.method === 'POST') return send(200, await cloudComputers.resume(url.searchParams.get('workspace') ?? '', cloudResume[1]!));
  const cloudRefresh = /^\/v1\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/refresh$/.exec(url.pathname);
  if (cloudRefresh && req.method === 'POST') return send(200, await cloudComputers.refresh(url.searchParams.get('workspace') ?? '', cloudRefresh[1]!));
  const cloudDesktop = /^\/v1\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/desktop$/.exec(url.pathname);
  if (cloudDesktop && req.method === 'POST') return send(200, await cloudComputers.desktop(url.searchParams.get('workspace') ?? '', cloudDesktop[1]!, await body(req)));
  const cloudWork = /^\/v1\/cloud-computers\/work\/([a-f0-9]{64})\/status$/.exec(url.pathname);
  if (cloudWork && req.method === 'POST') return send(200, await cloudComputers.workStatus(url.searchParams.get('workspace') ?? '', cloudWork[1]!));
  const cloudViewer = /^\/v1\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/viewer-link$/.exec(url.pathname);
  if (cloudViewer && req.method === 'POST') return send(200, await cloudDesktopViewer.open(url.searchParams.get('workspace') ?? '', cloudViewer[1]!, await body(req), isReady));
  const cloudInventory = /^\/v1\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/inventory$/.exec(url.pathname);
  if (cloudInventory && req.method === 'GET') return send(200, await cloudComputers.inventory(url.searchParams.get('workspace') ?? '', cloudInventory[1]!));
  const cloudRecoveryRoute = /^\/v1\/cloud-computers\/recovery\/(preview|apply)$/.exec(url.pathname);
  if (cloudRecoveryRoute && req.method === 'POST') {
    const { workspace, ...input } = await body(req);
    if (typeof workspace !== 'string') throw new CloudComputerError(400, 'Choose the original recovery project.');
    return send(200, cloudRecoveryRoute[1] === 'preview' ? await cloudComputers.recoveryPreview(workspace, input) : await cloudComputers.recoveryApply(workspace, input));
  }
  const recoverCloud = /^\/v1\/cloud-computers\/recoveries\/([a-f0-9]{64})\/(resume|stop)$/.exec(url.pathname);
  if (recoverCloud && req.method === 'POST') {
    const workspace = url.searchParams.get('workspace') ?? '';
    return send(200, recoverCloud[2] === 'resume' ? await cloudComputers.recoveryResume(workspace, recoverCloud[1]!) : await cloudComputers.recoveryStop(workspace, recoverCloud[1]!));
  }

  // Native computer links & remote computer work
  if (url.pathname === '/v1/computers/native-links' && req.method === 'GET') return send(200, await nativeComputerLinks.list());
  if (url.pathname === '/v1/computer-recoveries' && req.method === 'GET') return send(200, await nativeComputerLinks.recoveries());
  const prepareNativeRecovery = /^\/v1\/computer-links\/([a-f0-9]{64})\/recoveries$/.exec(url.pathname);
  if (prepareNativeRecovery && req.method === 'POST') return send(200, await nativeComputerLinks.prepareRecovery(prepareNativeRecovery[1]!, await body(req)));
  const applyNativeRecovery = /^\/v1\/computer-recoveries\/([a-f0-9]{64})\/(apply|stop)$/.exec(url.pathname);
  if (applyNativeRecovery && req.method === 'POST') {
    return send(200, applyNativeRecovery[2] === 'apply' ? await nativeComputerLinks.applyRecovery(applyNativeRecovery[1]!) : await nativeComputerLinks.stopRecovery(applyNativeRecovery[1]!));
  }
  const prepareNativeKey = /^\/v1\/computer-links\/([a-f0-9]{64})\/key-changes$/.exec(url.pathname);
  if (prepareNativeKey && req.method === 'POST') return send(200, await nativeComputerLinks.prepareKeyChange(prepareNativeKey[1]!, await body(req)));
  const changeNativeKey = /^\/v1\/computer-key-changes\/([a-f0-9]{64})\/(apply|stop)$/.exec(url.pathname);
  if (changeNativeKey && req.method === 'POST') {
    return send(200, changeNativeKey[2] === 'apply' ? await nativeComputerLinks.applyKeyChange(changeNativeKey[1]!) : await nativeComputerLinks.stopKeyChange(changeNativeKey[1]!));
  }
  const nativeComputerEnroll = /^\/v1\/computers\/([a-f0-9]{64})\/native-enroll$/.exec(url.pathname);
  if (nativeComputerEnroll && req.method === 'POST') return send(200, await nativeComputerLinks.enroll(nativeComputerEnroll[1]!, await body(req)));
  const nativeComputerControl = /^\/v1\/computer-links\/([a-f0-9]{64})\/control$/.exec(url.pathname);
  if (nativeComputerControl && req.method === 'POST') return send(200, await nativeComputerLinks.control(nativeComputerControl[1]!, await body(req)));
  if (url.pathname === '/v1/computers/browser-link' && req.method === 'POST') return send(200, await browsers.computerWorkBrowser.link((await body(req)).workspace));
  const selectedComputer = /^\/v1\/computers\/([a-f0-9]{64})$/.exec(url.pathname);
  if (selectedComputer && req.method === 'GET') return send(200, await runtime.remoteComputerWork.describe(selectedComputer[1]!));
  if (url.pathname === '/v1/computer-work') {
    const workspace = url.searchParams.get('workspace') ?? '';
    if (req.method === 'GET') return send(200, await runtime.remoteComputerWork.list(workspace, undefined, true));
    if (req.method === 'POST') return send(200, await runtime.remoteComputerWork.dispatch(await body(req), { workspace }));
    return send(405, { error: 'Method not allowed' });
  }
  const computerWork = /^\/v1\/computer-work\/([a-f0-9]{64})(?:\/(collect|delivery))?$/.exec(url.pathname);
  if (computerWork) {
    const workspace = url.searchParams.get('workspace') ?? '';
    const scope = await runtime.remoteComputerWork.scopeForOwner(computerWork[1]!, workspace);
    if (req.method === 'GET' && !computerWork[2]) return send(200, await runtime.remoteComputerWork.refresh(computerWork[1]!, workspace, scope.sourceTaskId));
    if (req.method === 'POST' && computerWork[2] === 'delivery') return send(200, await runtime.remoteComputerWork.deliveryControl(computerWork[1]!, workspace, await body(req), scope.sourceTaskId));
    if (req.method === 'POST' && computerWork[2] === 'collect') return send(200, await runtime.remoteComputerWork.collect(computerWork[1]!, workspace, await body(req), scope.sourceTaskId));
    return send(405, { error: 'Method not allowed' });
  }

  // Local computer control & desktop ownership recovery
  if (url.pathname === '/v1/computer/profiles' && req.method === 'GET') return send(200, runtime.computerProfiles());
  if (url.pathname === '/v1/computer/ownership/preview' && req.method === 'POST') {
    const input = await body(req);
    if (Object.keys(input).some(key => key !== 'session') || typeof input.session !== 'string') {
      throw new CloudComputerError(400, 'Select the displayed original local desktop session.');
    }
    return send(200, await desktopOwnershipRecovery.preview(input.session));
  }
  if (url.pathname === '/v1/computer/ownership/apply' && req.method === 'POST') {
    return send(200, await desktopOwnershipRecovery.apply(await body(req) as Parameters<DesktopOwnershipRecovery['apply']>[0]));
  }
  const computerProfile = url.searchParams.get('profile') ?? undefined;
  if (url.pathname === '/v1/computer' && req.method === 'GET') return send(200, runtime.computerStatus(computerProfile));
  if (['/v1/computer/takeover', '/v1/computer/return'].includes(url.pathname) && req.method === 'POST') {
    return send(200, await runtime.computerControl(url.pathname.endsWith('/takeover') ? 'takeover' : 'return', computerProfile));
  }

  // Saved pages & revisions
  if (url.pathname === '/v1/pages/browser-link' && req.method === 'POST') return send(200, await browsers.pagesBrowser.link((await body(req)).workspace));
  if (url.pathname === '/v1/pages') {
    if (req.method === 'GET') return send(200, await savedPages.list(url.searchParams.get('workspace') ?? ''));
    if (req.method === 'POST') return send(200, await savedPages.save(await body(req)));
    return send(405, { error: 'Method not allowed' });
  }
  const pageRevision = /^\/v1\/pages\/([a-f0-9-]{36})\/revisions(?:\/([a-f0-9]{64})(?:\/(publish|preview))?)?$/.exec(url.pathname);
  if (pageRevision) {
    const [, id, revisionId, action] = pageRevision;
    const workspace = url.searchParams.get('workspace') ?? '';
    if (req.method === 'GET') return send(200, revisionId ? await readPageRevision(savedPages, runtime, workspace, id!, revisionId) : await savedPages.revisionRequests(workspace, id!));
    if (req.method === 'POST' && !revisionId) return send(200, await startPageRevision(savedPages, runtime, workspace, id!, await body(req)));
    if (req.method === 'POST' && revisionId && action === 'publish') return send(200, await publishPageRevision(savedPages, runtime, workspace, id!, revisionId, await body(req)));
    if (req.method === 'POST' && revisionId && action === 'preview') {
      const row = await readPageRevision(savedPages, runtime, workspace, id!, revisionId);
      if (row.status !== 'ready' || !row.output) throw new SavedPageError(409, 'The original verified draft is not ready.');
      return send(200, await pagePreviews.issue(await runtime.status(row.taskId), row.output.index, row.output.deliveryId));
    }
    return send(405, { error: 'Method not allowed.' });
  }
  const savedPage = /^\/v1\/pages\/([a-f0-9-]{36})(?:\/(source|preview|link|changes|comments|data|collaboration)(?:\/([a-f0-9]{64}))?)?$/.exec(url.pathname);
  if (savedPage) {
    const [, id, action] = savedPage;
    const workspace = url.searchParams.get('workspace') ?? '';
    if (req.method === 'GET' && !action) return send(200, await savedPages.inspect(workspace, id!));
    if (req.method === 'GET' && action === 'collaboration') return send(200, await savedPages.collaboration(id!, ownerPageActor, workspace));
    if (req.method === 'GET' && action === 'source') return send(200, await savedPages.read(workspace, id!, url.searchParams.has('version') ? Number(url.searchParams.get('version')) : undefined));
    if (req.method === 'POST' && action === 'changes') return send(200, await savedPages.change(workspace, id!, await body(req)));
    if (action === 'comments') {
      if (req.method === 'GET' && !savedPage[3]) return send(200, await savedPages.comments(id!, ownerPageActor, workspace));
      if (req.method === 'POST') {
        return send(200, savedPage[3]
          ? await savedPages.resolveComment(id!, savedPage[3], ownerPageActor, await body(req), workspace)
          : await savedPages.comment(id!, ownerPageActor, await body(req), workspace));
      }
    }
    if (action === 'data') {
      const page = await savedPages.view(id!, ownerPageActor, workspace);
      const binding = await savedPages.dataBinding(id!, ownerPageActor, page.currentVersion, workspace);
      if (!binding) throw new SavedPageError(409, 'Enable data for this page first.');
      if (req.method === 'GET') return send(200, { ...await savedPages.readData(id!, page.currentVersion, binding.generation, ownerPageActor, workspace), version: page.currentVersion, generation: binding.generation });
      if (req.method === 'POST') {
        const { version, generation, ...data } = await body(req, 820_000);
        if (version !== page.currentVersion || generation !== binding.generation) throw new SavedPageError(409, 'The page version or data scope changed.');
        return send(200, await savedPages.writeData(id!, page.currentVersion, binding.generation, ownerPageActor, data, workspace));
      }
    }
    if (req.method === 'POST' && action === 'link') {
      const input = await body(req);
      if (Object.keys(input).some(key => key !== 'revision') || !Number.isSafeInteger(input.revision)) throw new SavedPageError(400, 'Provide the displayed page revision.');
      return send(200, await savedPages.link(workspace, id!, Number(input.revision), origin));
    }
    if (req.method === 'POST' && action === 'preview') {
      const input = await body(req);
      if (Object.keys(input).some(key => key !== 'version') || (input.version !== undefined && !Number.isSafeInteger(input.version))) throw new SavedPageError(400, 'Choose an original saved version.');
      return send(200, await savedPagePreview(savedPages, pagePreviews, id!, ownerPageActor, workspace, input.version as number | undefined));
    }
    return send(405, { error: 'Method not allowed' });
  }

  return false;
};
