'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// Preload de las ventanitas en vivo (mini DPS y solicitudes de Party Finder).
// Sólo pueden pedir que se ajuste su propia altura y leer/avisar del modo colocar.
const kind = window.location.pathname.includes('applicants') ? 'applicants' : 'dps';
const last = { h: 0, w: 0 };
contextBridge.exposeInMainWorld('liveWindow', {
  kind,
  resize(height, width) {
    const h = Math.ceil(Number(height) || 0);
    const w = Math.ceil(Number(width) || 0);
    // En modo colocar la altura cambia al mostrar/ocultar la barra: siempre hay que avisar.
    if (!h || (Math.abs(h - last.h) < 2 && Math.abs(w - last.w) < 2)) return;
    last.h = h; last.w = w;
    ipcRenderer.send('livewin:resize', kind, h, w);
  },
  doneEditing() { ipcRenderer.send('livewin:edit-done', kind); },
  // Arrastre propio de la ventanita: el renderer manda el desplazamiento del cursor y el proceso principal mueve la ventana.
  dragStart() { ipcRenderer.send('livewin:drag', kind, 'start'); },
  dragMove(dx, dy) { ipcRenderer.send('livewin:drag', kind, 'move', Number(dx) || 0, Number(dy) || 0); },
  dragEnd() { ipcRenderer.send('livewin:drag', kind, 'end'); },
  onDragEnd: (cb) => {
    const fn = (_ev, k) => { if (!k || k === kind) { try { cb(); } catch {} } };
    ipcRenderer.on('livewin:drag-end', fn);
    return () => ipcRenderer.removeListener('livewin:drag-end', fn);
  },
  getOptions: () => ipcRenderer.invoke('livewin:get-opts', kind),
  onOptions: (cb) => {
    const fn = (_ev, opts) => { try { cb(opts || {}); } catch {} };
    ipcRenderer.on('livewin:opts', fn);
    return () => ipcRenderer.removeListener('livewin:opts', fn);
  },
});
