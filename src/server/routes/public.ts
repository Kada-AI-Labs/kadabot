import { VERSION } from '../../version.js';
import { serveWebAsset } from '../../web-spa.js';
import { savedPagePreview } from '../../saved-page-preview.js';
import { pageShareTokenFromSlug } from '../../ports/saved-page-contracts.js';
import { throttleKey } from '../../ports/page-share-window-counter.js';
import { composioWebhook } from '../../composio-webhook.js';
import { gmailWatchWebhook } from '../../gmail-watch-webhook.js';
import { calendarWatchWebhook } from '../../calendar-watch-webhook.js';
import { eventWebhook } from '../../event-webhook.js';
import { githubWebhook } from '../../github-webhook.js';
import type { SavedPages } from '../../saved-pages.js';
import { SERVER_CAPABILITIES, type RouteModule } from '../http.js';

export const handlePublicRoutes: RouteModule = async ({ req, res, url, services, body, send }) => {
  const { config, origin, runtime, nativeMobile, pairedCloudViewer, chartPreviews, pagePreviews, savedPages, sharedPageReads, remote, browsers } = services;

  // Compiled assets are public; honor only the already configured model-login origin.
  const assetOrigin = config.remoteOrigin && req.headers.host?.toLowerCase() === new URL(config.remoteOrigin).host
    ? config.remoteOrigin
    : url.origin;
  if (await serveWebAsset(req, res, new URL(req.url ?? '/', assetOrigin))) return true;
  if (await nativeMobile.handle(req, res, url, body)) return true;
  if (pairedCloudViewer && await pairedCloudViewer.handle(req, res, url)) return true;
  if (chartPreviews.handle(req, res, url)) return true;
  if (await pagePreviews.handle(req, res, url)) return true;

  const sharedPage = /^\/p\/([A-Za-z0-9_-]{43,104})$/.exec(url.pathname);
  if (sharedPage) {
    if (req.method !== 'GET' || req.headers.host !== new URL(origin).host) return send(404, { error: 'Shared page unavailable.' });
    if (sharedPageReads(throttleKey(req.socket.remoteAddress)) > 120) {
      res.setHeader('Retry-After', '60');
      return send(429, { error: 'Too many page requests.' });
    }
    const shareToken = pageShareTokenFromSlug(sharedPage[1]!);
    if (!shareToken) return send(404, { error: 'Shared page unavailable.' });
    let source: Awaited<ReturnType<SavedPages['shared']>>;
    try { source = await savedPages.shared(shareToken); } catch { return send(404, { error: 'Shared page unavailable.' }); }
    const preview = await savedPagePreview(savedPages, pagePreviews, source.id, { kind: 'link', token: shareToken }, undefined, source.version);
    res.writeHead(302, { Location: preview.url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' });
    res.end();
    return true;
  }

  if (url.pathname === '/health' && req.method === 'GET') {
    return send(200, { status: 'ok', version: VERSION, capabilities: SERVER_CAPABILITIES });
  }

  if (url.pathname === '/' && req.method === 'GET' && req.headers.host === new URL(origin).host) {
    if (req.headers.origin && req.headers.origin !== origin) return send(403, { error: '请从 Kada 打开本机工作台。' });
    res.writeHead(302, { Location: '/workbench', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' });
    res.end();
    return true;
  }

  const webhookResult =
    await composioWebhook(req, url.pathname, config.appEventComposio, runtime.appEventSubscriptions) ??
    await gmailWatchWebhook(req, url.pathname, config.gmailWatches ?? [], runtime.gmailWatches) ??
    await calendarWatchWebhook(req, url.pathname, config.calendarWatches ?? [], runtime.calendarWatches) ??
    await eventWebhook(req, url.pathname, config.eventWebhooks ?? [], runtime.routines) ??
    await githubWebhook(req, url.pathname, config.githubWebhooks ?? [], runtime.routines);
  if (webhookResult) return send(webhookResult.status, webhookResult.data);

  for (const handler of browsers.preRemoteHandlers) {
    if (await handler.handle(req, res, url)) return true;
  }
  if (await remote(req, res)) return true;
  for (const handler of browsers.postRemoteHandlers) {
    if (await handler.handle(req, res, url)) return true;
  }

  if (url.pathname === '/v1/settings/mcp/oauth/callback' && req.method === 'GET') {
    if (req.headers.host !== new URL(origin).host) return send(403, { error: 'Use the local OAuth callback address.' });
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    await runtime.mcp.finishLogin(url.searchParams.get('state') ?? '', url.searchParams.get('code') ?? '', url.searchParams.has('error'));
    return send(200, { message: 'MCP account authorized. Return to Kada, test this connection and enable its tools.' });
  }

  return false;
};
