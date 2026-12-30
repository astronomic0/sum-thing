import { contextBridge, ipcRenderer } from 'electron';
import type { DesktopBridge, UpdateState } from '../../src/shared/update';

const bridge: DesktopBridge = {
  getUpdateState: () => ipcRenderer.invoke('update:get'),
  onUpdateState: (listener) => {
    const handler = (_: unknown, state: UpdateState) => listener(state);
    ipcRenderer.on('update:state', handler);
    return () => void ipcRenderer.removeListener('update:state', handler);
  },
  checkForUpdates: () => ipcRenderer.invoke('update:check'),
  applyUpdate: () => ipcRenderer.invoke('update:apply'),
  setQuick: (options) => ipcRenderer.invoke('quick:set', options),
  hideQuick: () => ipcRenderer.send('quick:hide'),
  openMain: () => ipcRenderer.send('quick:open-main'),
};

contextBridge.exposeInMainWorld('desktop', bridge);
