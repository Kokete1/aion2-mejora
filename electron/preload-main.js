'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// Puente para la ventana principal: controlar las ventanitas en vivo desde el panel.
contextBridge.exposeInMainWorld('desktopLive', {
  getState: () => ipcRenderer.invoke('livewin:get-state'),
  set: (patch) => ipcRenderer.invoke('livewin:set', patch),
  onState: (cb) => {
    const fn = (_ev, st) => { try { cb(st); } catch {} };
    ipcRenderer.on('livewin:state', fn);
    return () => ipcRenderer.removeListener('livewin:state', fn);
  },
});
