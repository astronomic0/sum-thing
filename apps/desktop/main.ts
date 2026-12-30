import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, ipcMain, Menu, screen, session, shell } from 'electron';
import { readQuickOptions } from '../../src/shared/quick';
import { usableBounds } from './bounds';
import { createQuick } from './quick';
import * as updater from './updater';

declare const __AUTO_INSTALL__: boolean;

const DAY = 24 * 60 * 60 * 1000;
let window: BrowserWindow | null = null;
let quitting = false;

function showWindow() {
  if (!window) return createWindow();
  window.show();
  app.focus({ steal: true });
  window.focus();
}

const boundsFile = () => path.join(app.getPath('userData'), 'window.json');

function savedBounds() {
  try {
    return usableBounds(JSON.parse(readFileSync(boundsFile(), 'utf8')), screen.getAllDisplays().map((d) => d.workArea));
  } catch {
    return null; // First launch.
  }
}

function saveBounds() {
  if (!window || window.isFullScreen() || window.isMinimized()) return;
  try {
    writeFileSync(boundsFile(), JSON.stringify(window.getBounds()));
  } catch {
    // Not worth interrupting anything over.
  }
}

/** A window never opens others or leaves the app's own page. */
function secure(target: BrowserWindow) {
  target.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  target.webContents.on('will-navigate', (event) => {
    if (event.url !== target.webContents.getURL()) event.preventDefault();
  });
}

function createWindow() {
  window = new BrowserWindow({
    width: 980,
    height: 640,
    minWidth: 420,
    minHeight: 480,
    ...savedBounds(),
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0d0d0f',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  window.once('ready-to-show', () => window?.show());
  // Closing only hides the window. Quit with ⌘Q.
  window.on('close', (event) => {
    saveBounds();
    if (quitting) return;
    event.preventDefault();
    const current = window!;
    if (current.isFullScreen()) {
      current.once('leave-full-screen', () => current.hide());
      current.setFullScreen(false);
    } else {
      current.hide();
    }
  });
  window.on('closed', () => (window = null));
  secure(window);
  void window.loadFile(path.join(__dirname, '../desktop/index.html'));
}

function createMenu() {
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: app.name,
        submenu: [
          { role: 'about' },
          { label: 'Check for Updates…', click: () => void updater.check() },
          { type: 'separator' },
          { role: 'hide' },
          { role: 'hideOthers' },
          { role: 'unhide' },
          { type: 'separator' },
          { role: 'quit' },
        ],
      },
      { role: 'editMenu' },
      { role: 'viewMenu' },
      { role: 'windowMenu' },
    ]),
  );
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', showWindow);
  app.on('activate', showWindow);
  app.on('before-quit', () => (quitting = true));
  app.on('window-all-closed', () => {});

  ipcMain.handle('update:get', () => updater.getState());
  ipcMain.handle('update:check', () => updater.check());
  ipcMain.handle('update:apply', () => updater.apply());
  updater.subscribe((state) => {
    window?.webContents.send('update:state', state);
    if (__AUTO_INSTALL__) {
      console.log('update', JSON.stringify(state));
      if (state.status === 'ready') void updater.apply();
    }
  });

  void app.whenReady().then(() => {
    createMenu();
    // The page may ask for nothing.
    session.defaultSession.setPermissionRequestHandler((_, __, allow) => allow(false));
    createWindow();
    const quick = createQuick(showWindow, secure);
    ipcMain.handle('quick:set', (_, raw: unknown) => {
      const options = readQuickOptions(raw);
      return options ? quick.apply(options) : false;
    });
    ipcMain.on('quick:hide', () => quick.hide());
    ipcMain.on('quick:open-main', () => {
      quick.hide();
      showWindow();
    });
    void updater.check();
    setInterval(() => void updater.check(), DAY);
  });
}
