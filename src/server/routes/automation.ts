import type { RoutineInput } from '../../routines.js';
import type { RouteModule } from '../http.js';

export const handleAutomationRoutes: RouteModule = async ({ req, url, services, body, send }) => {
  const { runtime, browsers } = services;

  // App event subscriptions
  if (url.pathname === '/v1/app-event-subscriptions') {
    if (req.method === 'GET') return send(200, await runtime.appEventSubscriptions.list());
    if (req.method === 'POST') return send(200, await runtime.appEventSubscriptions.save(await body(req).catch(() => { throw new Error('Invalid app-event subscription settings.'); })));
  }
  if (url.pathname === '/v1/app-event-subscriptions/browser-link' && req.method === 'POST') {
    return send(200, await browsers.subscriptionBrowser.link((await body(req)).workspace));
  }
  const subscriptionOperation = /^\/v1\/app-event-subscriptions\/operations\/([A-Za-z0-9_-]{1,120})$/.exec(url.pathname);
  if (subscriptionOperation && req.method === 'GET') return send(200, await runtime.appEventSubscriptions.operation(subscriptionOperation[1]!));
  if (url.pathname === '/v1/app-event-subscriptions/catalog' && req.method === 'GET') {
    return send(200, await runtime.appEventSubscriptions.catalog((url.searchParams.get('apps') ?? '').split(',')));
  }
  if (url.pathname === '/v1/app-event-subscriptions/inventory' && req.method === 'GET') return send(200, await runtime.appEventSubscriptions.inventory());
  if (url.pathname === '/v1/app-event-subscriptions/sync' && req.method === 'POST') {
    if (Object.keys(await body(req)).length) throw new Error('Subscription synchronization takes no replacement settings.');
    await runtime.appEventSubscriptions.synchronize();
    return send(200, await runtime.appEventSubscriptions.list());
  }
  const appSubscription = /^\/v1\/app-event-subscriptions\/([a-f0-9-]{36})(?:\/(adopt|enabled))?$/.exec(url.pathname);
  if (appSubscription) {
    if (req.method === 'GET' && !appSubscription[2]) return send(200, await runtime.appEventSubscriptions.inspect(appSubscription[1]!));
    if (req.method === 'DELETE' && !appSubscription[2]) return send(200, await runtime.appEventSubscriptions.remove(appSubscription[1]!, await body(req)));
    if (req.method === 'POST' && appSubscription[2] === 'adopt') return send(200, await runtime.appEventSubscriptions.adopt(appSubscription[1]!, await body(req)));
    if (req.method === 'POST' && appSubscription[2] === 'enabled') return send(200, await runtime.appEventSubscriptions.setEnabled(appSubscription[1]!, await body(req)));
    return send(405, { error: 'Method not allowed' });
  }

  // Gmail & Calendar watches
  if (url.pathname === '/v1/gmail-watches') {
    if (req.method === 'GET') {
      const workspace = url.searchParams.get('workspace');
      if (!workspace) throw new Error('Choose the original Gmail watch project.');
      return send(200, await runtime.gmailWatches.list(workspace));
    }
    if (req.method === 'POST') {
      const { workspace, ...input } = await body(req);
      if (typeof workspace !== 'string') throw new Error('Choose the original Gmail watch project.');
      return send(200, await runtime.gmailWatches.save(workspace, input));
    }
  }
  if (url.pathname === '/v1/gmail-watches/browser' && req.method === 'POST') return send(200, await browsers.gmailWatchBrowser.link((await body(req)).workspace));
  const gmailWatchOperation = /^\/v1\/gmail-watch-operations\/([A-Za-z0-9_-]{1,120})$/.exec(url.pathname);
  if (gmailWatchOperation && req.method === 'GET') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new Error('Choose the original Gmail watch project.');
    return send(200, await runtime.gmailWatches.operation(workspace, gmailWatchOperation[1]!));
  }
  const gmailWatch = /^\/v1\/gmail-watches\/([a-f0-9-]{36})\/(enabled|renew|stop)$/.exec(url.pathname);
  if (gmailWatch && req.method === 'POST') {
    const { workspace, ...input } = await body(req);
    if (typeof workspace !== 'string') throw new Error('Choose the original Gmail watch project.');
    const action = gmailWatch[2];
    return send(200, await (
      action === 'enabled' ? runtime.gmailWatches.setEnabled(workspace, gmailWatch[1]!, input)
        : action === 'renew' ? runtime.gmailWatches.renew(workspace, gmailWatch[1]!, input)
          : runtime.gmailWatches.stop(workspace, gmailWatch[1]!, input)
    ));
  }

  if (url.pathname === '/v1/calendar-watches') {
    if (req.method === 'GET') {
      const workspace = url.searchParams.get('workspace');
      if (!workspace) throw new Error('Choose the original calendar watch project.');
      return send(200, await runtime.calendarWatches.list(workspace));
    }
    if (req.method === 'POST') {
      const { workspace, ...input } = await body(req);
      if (typeof workspace !== 'string') throw new Error('Choose the original calendar watch project.');
      return send(200, await runtime.calendarWatches.save(workspace, input));
    }
  }
  if (url.pathname === '/v1/calendar-watches/browser' && req.method === 'POST') return send(200, await browsers.calendarWatchBrowser.link((await body(req)).workspace));
  const calendarWatchOperation = /^\/v1\/calendar-watch-operations\/([A-Za-z0-9_-]{1,120})$/.exec(url.pathname);
  if (calendarWatchOperation && req.method === 'GET') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new Error('Choose the original calendar watch project.');
    return send(200, await runtime.calendarWatches.operation(workspace, calendarWatchOperation[1]!));
  }
  const calendarWatch = /^\/v1\/calendar-watches\/([a-f0-9-]{36})\/(enabled|renew|stop)$/.exec(url.pathname);
  if (calendarWatch && req.method === 'POST') {
    const { workspace, ...input } = await body(req);
    if (typeof workspace !== 'string') throw new Error('Choose the original calendar watch project.');
    const action = calendarWatch[2];
    return send(200, await (
      action === 'enabled' ? runtime.calendarWatches.setEnabled(workspace, calendarWatch[1]!, input)
        : action === 'renew' ? runtime.calendarWatches.renew(workspace, calendarWatch[1]!, input)
          : runtime.calendarWatches.stop(workspace, calendarWatch[1]!, input)
    ));
  }

  // Routines
  if (url.pathname === '/v1/routines') {
    if (req.method === 'GET') return send(200, await runtime.routines.list());
    if (req.method === 'POST') return send(201, await runtime.routines.create(await body(req) as RoutineInput));
  }
  const occurrenceHistory = /^\/v1\/routines\/([^/]+)\/occurrences$/.exec(url.pathname);
  if (occurrenceHistory && req.method === 'GET') {
    return send(200, await runtime.routines.history(decodeURIComponent(occurrenceHistory[1]!), url.searchParams.get('includeTaskStatus') === 'true'));
  }
  const routineControl = /^\/v1\/routines\/([^/]+)\/(pause|resume)$/.exec(url.pathname);
  if (routineControl && req.method === 'POST') {
    const id = decodeURIComponent(routineControl[1]!);
    return send(200, routineControl[2] === 'pause' ? await runtime.routines.pause(id) : await runtime.routines.resume(id));
  }
  const manualRoutine = /^\/v1\/routines\/([^/]+)\/run$/.exec(url.pathname);
  if (manualRoutine && req.method === 'POST') {
    const { requestId } = await body(req);
    if (typeof requestId !== 'string') throw new Error('Provide a routine request ID.');
    return send(202, await runtime.routines.runNow(decodeURIComponent(manualRoutine[1]!), requestId));
  }
  const routineEvent = /^\/v1\/routines\/([^/]+)\/events$/.exec(url.pathname);
  if (routineEvent && req.method === 'POST') {
    const revision = url.searchParams.get('revision');
    const result = await runtime.routines.receiveEvent(decodeURIComponent(routineEvent[1]!), await body(req), revision === null ? undefined : Number(revision));
    return send(result.outcome === 'accepted' ? 202 : 200, result);
  }
  const routine = /^\/v1\/routines\/([^/]+)$/.exec(url.pathname);
  if (routine) {
    if (req.method === 'PATCH') return send(200, await runtime.routines.update(decodeURIComponent(routine[1]!), await body(req) as RoutineInput));
    if (req.method === 'DELETE') return send(200, await runtime.routines.cancel(decodeURIComponent(routine[1]!)));
  }

  // Gmail mailbox tool routes
  const mailbox = /^\/v1\/gmail\/(source|search|message|attachments|attachment)$/.exec(url.pathname)?.[1];
  if (mailbox) {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) return send(400, { error: 'Provide the project workspace.' });
    if (mailbox === 'source') {
      if (req.method === 'GET') return send(200, await runtime.gmail.source(workspace));
      if (req.method === 'PUT') return send(200, await runtime.gmail.setSource(workspace, await body(req)));
      if (req.method === 'DELETE') return send(200, await runtime.gmail.clearSource(workspace));
    } else if (req.method === 'POST') {
      const input = await body(req);
      if (mailbox === 'search') return send(200, await runtime.gmail.search(workspace, input));
      if (mailbox === 'attachments') return send(200, await runtime.gmail.attachments(workspace, input));
      if (mailbox === 'attachment') return send(200, await runtime.gmail.download(workspace, input));
      return send(200, await runtime.gmail.message(workspace, input));
    }
    return send(405, { error: 'Method not allowed' });
  }

  // Daily brief & notifications
  if (url.pathname === '/v1/brief') {
    const workspace = url.searchParams.get('workspace');
    if (!workspace) throw new Error('Choose the original project briefing.');
    const { Workspace } = await import('../../workspace.js');
    const project = (await Workspace.open(workspace, { create: false })).root;
    if (req.method === 'GET') return send(200, await runtime.dailyBrief.refresh(project, true));
    if (req.method === 'PUT') return send(200, await runtime.dailyBrief.settings(project, await body(req)));
  }
  if (url.pathname === '/v1/notifications' && req.method === 'GET') return send(200, await runtime.notifications());
  const notification = /^\/v1\/notifications\/([a-f0-9]{64})\/read$/.exec(url.pathname);
  if (notification && req.method === 'POST') return send(200, await runtime.readNotification(notification[1]!));
  const taskNotification = /^\/v1\/tasks\/([a-f0-9-]{36})\/notifications\/read$/.exec(url.pathname);
  if (taskNotification && req.method === 'POST') return send(200, await runtime.readTaskNotifications(taskNotification[1]!));

  return false;
};
