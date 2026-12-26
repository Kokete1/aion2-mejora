'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlayAPI', {
  isElectron: true,
  getState: () => ipcRenderer.invoke('overlay:get-state'),
  saveSettings: (patch) => ipcRenderer.invoke('overlay:save-settings', patch || {}),
  hide: () => ipcRenderer.invoke('overlay:hide'),
  openMain: () => ipcRenderer.invoke('overlay:open-main'),
  resize: (height) => ipcRenderer.invoke('overlay:resize', height),
  setClickThrough: (value) => ipcRenderer.invoke('overlay:set-click-through', !!value),
  onState: (cb) => {
    const listener = (_ev, state) => { try { cb(state); } catch {} };
    ipcRenderer.on('overlay:state', listener);
    return () => ipcRenderer.removeListener('overlay:state', listener);
  },
});
