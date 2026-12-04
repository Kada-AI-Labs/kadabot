// Adapted from OpenMausBot electron/single-instance.mjs, 3aec210054cdbafec0701100796335f0de1a5b8e (Apache-2.0).
// Kada change: wire the existing focus/restore helper to Electron's single-instance lock.
function activateExistingWindow(windows) {
  const alive = windows.filter(win => win && !win.isDestroyed());
  if (!alive.length) return false;
  const target = alive.findLast(win => win.isFocused()) ?? alive[0];
  target.setSkipTaskbar(false);
  if (target.isMinimized()) target.restore();
  target.show();
  target.focus();
  return true;
}
function acquireSingleInstance(app, getWindows) {
  if (!app.requestSingleInstanceLock()) { app.quit(); return false; }
  app.on('second-instance', () => activateExistingWindow(getWindows()));
  return true;
}
module.exports = { activateExistingWindow, acquireSingleInstance };
