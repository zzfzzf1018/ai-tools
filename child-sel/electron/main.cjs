const path = require('node:path');
const { app, BrowserWindow, session } = require('electron');

app.setAppUserModelId('com.hearttalktown.app');
let mainWindow;

function openWindow() {
  const window = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 900,
    minHeight: 640,
    title: '心语小镇 · HeartTalk Town',
    autoHideMenuBar: true,
    icon: path.join(__dirname, '../dist/icon-512.png'),
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      spellcheck: false,
    },
  });
  mainWindow = window;
  window.on('closed', () => {
    mainWindow = undefined;
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  window.webContents.on('will-attach-webview', (event) => event.preventDefault());
  return window.loadFile(path.join(__dirname, '../dist/index.html'));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
  app
    .whenReady()
    .then(() => {
      session.defaultSession.setPermissionRequestHandler((_contents, _permission, reply) =>
        reply(false),
      );
      session.defaultSession.setPermissionCheckHandler(() => false);
      return openWindow();
    })
    .catch((error) => {
      console.error('Unable to open HeartTalk Town.', error);
      app.exit(1);
    });
  app.on('window-all-closed', () => app.quit());
}
