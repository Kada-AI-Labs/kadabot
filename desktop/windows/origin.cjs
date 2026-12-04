// Adapted from Suparagent desktop/src/origin.js, f2ae9d0f5cc40e9acca9133be1b7abe9cb9af4fc (Apache-2.0).
// Kada changes: exact loopback/splash allowlist, guarded child windows; no token/header injection.
const { pathToFileURL } = require('node:url');

function sameOrigin(value, origin) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' && url.hostname === '127.0.0.1' && !url.username && !url.password && url.origin === origin;
  } catch { return false; }
}

function isSplash(value, splashPath) {
  return value === pathToFileURL(splashPath).href;
}

function externalUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

function lockDown(webContents, { getOrigin, splashPath, allowSplash = false, openExternal, openChild }) {
  const allowed = value => sameOrigin(value, getOrigin()) || allowSplash && isSplash(value, splashPath);
  const navigate = (event, value) => {
    if (allowed(value)) return;
    event.preventDefault();
    const external = externalUrl(value);
    if (external) openExternal(external);
  };
  webContents.on('will-navigate', navigate);
  webContents.on('will-redirect', (event, value) => { if (!allowed(value)) event.preventDefault(); });
  webContents.on('will-frame-navigate', event => {
    if (event.isMainFrame) return;
    if (!sameOrigin(event.url, getOrigin()) && !['about:blank', 'about:srcdoc'].includes(event.url)) event.preventDefault();
  });
  webContents.setWindowOpenHandler(details => {
    if (sameOrigin(details.url, getOrigin())) return { action: 'allow', createWindow: options => openChild(options) };
    const external = externalUrl(details.url);
    if (external) openExternal(external);
    return { action: 'deny' };
  });
  webContents.on('will-attach-webview', event => event.preventDefault());
}

module.exports = { sameOrigin, isSplash, externalUrl, lockDown };
