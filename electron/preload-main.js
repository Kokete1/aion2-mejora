'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// Puente para la ventana principal: controlar las ventanitas en vivo desde el panel.
contextBridge.exposeInMainWorld('desktopLive', {
  getState: () => ipcRenderer.invoke('livewin:get-state'),
  set: (patch) => ipcRenderer.invoke('livewin:set', patch),
  setUiLang: (lang) => ipcRenderer.send('ui:lang', String(lang || 'es')),
  onState: (cb) => {
    const fn = (_ev, st) => { try { cb(st); } catch {} };
    ipcRenderer.on('livewin:state', fn);
    return () => ipcRenderer.removeListener('livewin:state', fn);
  },
});

// Autoactualización: estado, comprobación manual, descarga e instalación.
contextBridge.exposeInMainWorld('desktopUpdate', {
  getState: () => ipcRenderer.invoke('update:get-state'),
  check: () => ipcRenderer.invoke('update:check'),
  download: () => ipcRenderer.invoke('update:download'),
  install: () => ipcRenderer.invoke('update:install'),
  openRelease: () => ipcRenderer.invoke('update:open-release'),
  onState: (cb) => {
    const fn = (_ev, st) => { try { cb(st); } catch {} };
    ipcRenderer.on('update:state', fn);
    return () => ipcRenderer.removeListener('update:state', fn);
  },
});
