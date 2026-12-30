// The menu bar icon, the small calculator window and the key that opens it.
import path from 'node:path';
import { app, BrowserWindow, globalShortcut, Menu, nativeImage, screen, Tray } from 'electron';
import type { QuickOptions } from '../../src/shared/quick';
import { popoverAt } from './bounds';

const SIZE = { width: 360, height: 210 };

export function createQuick(openMain: () => void, secure: (window: BrowserWindow) => void) {
  let tray: Tray | null = null;
  let registered = '';

  const popover = new BrowserWindow({
    ...SIZE,
    type: 'panel', // Takes typing without bringing the whole app forward.
    frame: false,
    resizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  secure(popover);
  popover.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
  popover.on('blur', () => popover.hide());
  void popover.loadFile(path.join(__dirname, '../desktop/index.html'), { hash: 'quick' });

  const show = () => {
    const icon = tray?.getBounds();
    const display = icon ? screen.getDisplayMatching(icon) : screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    popover.setBounds(popoverAt(SIZE, display.workArea, icon));
    popover.show();
    popover.focus();
  };
  const toggle = () => (popover.isVisible() ? popover.hide() : show());

  function showTray(wanted: boolean) {
    if (!wanted) {
      tray?.destroy();
      tray = null;
      return;
    }
    if (tray) return;
    const icon = nativeImage.createFromPath(path.join(__dirname, 'trayTemplate.png'));
    icon.setTemplateImage(true);
    tray = new Tray(icon);
    tray.setToolTip(app.name);
    tray.on('click', toggle);
    tray.on('right-click', () =>
      tray?.popUpContextMenu(
        Menu.buildFromTemplate([
          { label: 'Open Sum Thing', click: openMain },
          { type: 'separator' },
          { role: 'quit' },
        ]),
      ),
    );
  }

  return {
    hide: () => popover.hide(),
    /** False if another app already has the key. */
    apply({ menuBar, hotkey }: QuickOptions): boolean {
      showTray(menuBar);
      if (registered) globalShortcut.unregister(registered);
      registered = '';
      if (!hotkey) return true;
      if (!globalShortcut.register(hotkey, toggle)) return false;
      registered = hotkey;
      return true;
    },
  };
}
