// Adapted from OpenMausBot electron/system-tray.mjs, 3aec210054cdbafec0701100796335f0de1a5b8e (Apache-2.0).
// Kada changes: own Windows identity, project/config/reconnect actions, explicit external-daemon ownership.
function createSystemTray({ Tray, Menu, nativeImage, iconPath, getWindow, onOpen, onReconnect, onChooseWorkspace, onImportConfig, onQuit }) {
  const icon = nativeImage.createFromPath(iconPath);
  if (icon.isEmpty()) throw new Error('Kada 托盘图标缺失，请修复安装文件。');
  const tray = new Tray(icon.resize({ width: 20, height: 20 }), '2b9d90e7-8245-45b7-a202-f609aa1940ca');
  let hidden = false;
  let attached = false;
  const show = () => {
    const win = getWindow();
    if (!win || win.isDestroyed()) return false;
    hidden = false;
    win.setSkipTaskbar(false);
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
    return true;
  };
  function relabel() {
    if (tray.isDestroyed()) return;
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: '打开工作台', click: onOpen },
      { label: '重新连接', click: onReconnect },
      { type: 'separator' },
      { label: '选择项目目录…', click: onChooseWorkspace },
      { label: '导入已有配置…', click: onImportConfig },
      { type: 'separator' },
      { label: attached ? '退出窗口（保持外部服务运行）' : '退出并停止后台', click: onQuit },
    ]));
  }
  tray.setToolTip('Kada');
  relabel();
  tray.on('click', show);
  tray.on('double-click', show);
  return {
    show,
    hide(win) { hidden = true; win.setSkipTaskbar(true); win.hide(); },
    isHidden() { return hidden; },
    setMode(mode) { attached = mode === 'attached'; relabel(); },
    notice() { tray.displayBalloon({ title: 'Kada 仍在运行', content: '关闭窗口后，任务继续在托盘运行。点击托盘图标返回，或在菜单中退出。', iconType: 'info' }); },
    destroy() { if (!tray.isDestroyed()) tray.destroy(); },
  };
}
module.exports = { createSystemTray };
