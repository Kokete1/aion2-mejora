'use strict';
/**
 * Aion 2 Planner — aplicación de escritorio con overlay siempre visible.
 * Arranca el servidor local embebido, abre el panel principal y el overlay,
 * y queda en la bandeja del sistema.
 */
const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, nativeImage, screen, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { createUpdater } = require('./updater');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

// ---------- endurecimiento de la capa web (Electron) ----------
// Todas las ventanas cargan sólo contenido local del servidor embebido (http://127.0.0.1:<puerto>).
// - Preferencias seguras por defecto: sandbox, aislamiento de contexto, sin Node en el renderer,
//   sin webviews, sin contenido mixto y DevTools sólo en desarrollo (no en la app empaquetada).
// - Enlaces externos: únicamente https y siempre en el navegador del sistema, nunca dentro de la app.
// - Navegación: sólo se permite el origen local de la app.
function safeWebPrefs(preload, extra = {}) {
  return {
    preload,
    sandbox: true,
    contextIsolation: true,
    nodeIntegration: false,
    nodeIntegrationInWorker: false,
    nodeIntegrationInSubFrames: false,
    webviewTag: false,
    webSecurity: true,
    allowRunningInsecureContent: false,
    devTools: !app.isPackaged,
    spellcheck: false,
    ...extra,
  };
}
function isLocalAppUrl(raw) {
  try {
    const u = new URL(String(raw || ''));
    if (u.protocol !== 'http:') return false;
    if (u.hostname !== '127.0.0.1' && u.hostname !== 'localhost') return false;
    return !serverInfo || u.port === String(serverInfo.port);
  } catch { return false; }
}
async function openExternalSafe(raw) {
  try {
    const u = new URL(String(raw || ''));
    if (u.protocol !== 'https:') return false;
    await shell.openExternal(u.toString());
    return true;
  } catch { return false; }
}

app.on('web-contents-created', (_ev, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    openExternalSafe(url);
    return { action: 'deny' };
  });
  const guardNav = (ev, url) => {
    if (isLocalAppUrl(url)) return;
    ev.preventDefault();
    openExternalSafe(url);
  };
  contents.on('will-navigate', guardNav);
  contents.on('will-redirect', guardNav);
  contents.on('will-attach-webview', (ev) => { ev.preventDefault(); });
  if (app.isPackaged) {
    // En la app instalada no se abren las herramientas de desarrollo con teclado.
    contents.on('before-input-event', (ev, input) => {
      if (!input || input.type !== 'keyDown') return;
      const key = String(input.key || '').toLowerCase();
      const mod = !!(input.control || input.meta);
      if (key === 'f12' || (mod && input.shift && (key === 'i' || key === 'j' || key === 'c'))) ev.preventDefault();
    });
  }
});

// ---------- datos de usuario en la app instalada ----------
// La carpeta de instalación (resources/app.asar) es de sólo lectura: personajes, registro, caché
// en vivo y cachés de red van a %APPDATA% (<userData>/data y <userData>/cache). La plantilla
// limpia empaquetada (catálogos y seed SIN personajes ni datos de nadie) se copia ahí la primera
// vez y se actualiza con cada versión nueva, sin tocar los datos del usuario.
function preparePackagedData(bundledDir, dataDir, cacheDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });
  let bundledMtime = 0;
  try { bundledMtime = Math.round(fs.statSync(path.join(bundledDir, 'seed.json')).mtimeMs); } catch {}
  const stampFile = path.join(dataDir, '.bundled-data');
  const stamp = `${app.getVersion()}:${bundledMtime}`;
  try { if (fs.readFileSync(stampFile, 'utf8').trim() === stamp) return; } catch {}
  const copyTree = (src, dst) => {
    let st; try { st = fs.statSync(src); } catch { return; }
    if (st.isDirectory()) {
      fs.mkdirSync(dst, { recursive: true });
      for (const name of fs.readdirSync(src)) copyTree(path.join(src, name), path.join(dst, name));
    } else {
      fs.copyFileSync(src, dst);
    }
  };
  copyTree(bundledDir, dataDir);
  fs.writeFileSync(stampFile, stamp);
}
if (app.isPackaged) {
  try {
    const userData = app.getPath('userData');
    const dataDir = path.join(userData, 'data');
    const cacheDir = path.join(userData, 'cache');
    const bundledDir = path.join(process.resourcesPath, 'data');
    process.env.AION2_DATA_DIR = dataDir;
    process.env.AION2_CACHE_DIR = cacheDir;
    process.env.AION2_BUNDLED_DATA_DIR = bundledDir;
    preparePackagedData(bundledDir, dataDir, cacheDir);
  } catch (e) { console.warn('[datos] No se pudo preparar la carpeta de datos:', e.message); }
}

const { startServer, APP_VERSION, liveSnapshot } = require('../server');

let mainWindow = null;
let overlayWindow = null;
let dpsWindow = null;
let applicantsWindow = null;
let tray = null;
let serverInfo = null;
let updater = null;
let isQuitting = false;

const DEFAULT_SETTINGS = {
  overlay: { x: null, y: null, width: 400, height: 520, opacity: 0.95, compact: false, autoRefreshMin: 5, clickThrough: false, alwaysOnTop: true, visible: true },
  dps: { visible: true, position: 'left', x: null, y: null, width: 640, verticalWidth: 340, opacity: 0.96, alwaysOnTop: true, layout: 'horizontal', editing: false },
  applicants: { visible: true, position: 'top-left', x: null, y: null, width: 380, opacity: 0.96, alwaysOnTop: true, editing: false },
  window: { width: 1440, height: 900 },
  openAtLogin: false,
};
const LIVE_POSITIONS = ['top-left', 'left', 'bottom-left', 'top-right', 'right', 'bottom-right', 'top-center', 'center'];
let settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
// Alturas medidas por las propias ventanitas (se autoajustan al contenido).
let dpsHeight = 110;
let dpsFitWidth = 0; // ancho automático medido por el mini DPS horizontal (según nº de jugadores)
let applicantsHeight = 140;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function settingsPath() { return path.join(app.getPath('userData'), 'aion2-mejora-settings.json'); }
function loadSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(settingsPath(), 'utf8'));
    settings = {
      ...settings, ...raw,
      overlay: { ...settings.overlay, ...(raw.overlay || {}) },
      dps: { ...settings.dps, ...(raw.dps || {}) },
      applicants: { ...settings.applicants, ...(raw.applicants || {}) },
      window: { ...settings.window, ...(raw.window || {}) },
    };
    // Migración v1.5.0 → v1.5.1: el mini DPS pasa a formato horizontal y ancho por defecto.
    if (!raw.dps || raw.dps.layout === undefined) {
      settings.dps.layout = 'horizontal'; settings.dps.width = 640; settings.dps.x = null; settings.dps.y = null;
    }
  } catch {}
  // compatibilidad: overlay.visible no se guarda como cerrado al salir
  if (settings.overlay.visible === false) settings.overlay.visible = true;
  if (!['horizontal', 'vertical'].includes(settings.dps.layout)) settings.dps.layout = 'horizontal';
  // El modo colocar nunca se queda activo al arrancar: siempre se inicia bloqueado (no clicable).
  settings.dps.editing = false;
  settings.applicants.editing = false;
}
let saveTimer = null;
function saveSettings() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.writeFileSync(settingsPath(), JSON.stringify(settings, null, 2)); } catch (e) { console.warn('[settings]', e.message); }
  }, 150);
}

function overlayState() {
  return { ...settings.overlay, version: APP_VERSION, port: serverInfo?.port || 3210 };
}

function broadcastState() {
  if (overlayWindow && !overlayWindow.isDestroyed()) overlayWindow.webContents.send('overlay:state', overlayState());
  rebuildTrayMenu();
}

async function ensureServer() {
  for (let port = 3210; port < 3230; port++) {
    try {
      const r = await startServer({ port, host: '127.0.0.1' });
      if (!r.existing) { serverInfo = r; return r; }
      // Puerto ocupado: comprobar si ya es una instancia compatible de Aion 2 Planner
      try {
        const res = await fetch(`http://127.0.0.1:${port}/api/health`, { signal: AbortSignal.timeout(1500) });
        const h = await res.json();
        if (h && h.app === 'aion2-mejora' && Array.isArray(h.features) && h.features.includes('overlay') && h.features.includes('local-token')) {
          serverInfo = { existing: true, port, url: `http://127.0.0.1:${port}` };
          console.log(`Reutilizando servidor existente en el puerto ${port} (v${h.version})`);
          return serverInfo;
        }
      } catch {}
      console.warn(`Puerto ${port} ocupado por otro programa; probando ${port + 1}…`);
    } catch (e) {
      console.warn(`No se pudo usar el puerto ${port}: ${e.message}`);
    }
  }
  throw new Error('No se pudo iniciar el servidor local en ningún puerto (3210-3229).');
}

function applyOverlaySettings() {
  if (!overlayWindow || overlayWindow.isDestroyed()) return;
  const o = settings.overlay;
  // Sólo aplicar lo que cambia de verdad: setOpacity/setAlwaysOnTop/setIgnoreMouseEvents sobre una
  // ventana transparente siempre encima fuerza repintados de toda la superficie (parpadeo).
  const done = overlayWindow._appliedOv || (overlayWindow._appliedOv = {});
  const opacity = Math.min(1, Math.max(0.35, Number(o.opacity) || 0.95));
  const onTop = !!o.alwaysOnTop;
  const clickThrough = !!o.clickThrough;
  if (done.opacity !== opacity) { done.opacity = opacity; try { overlayWindow.setOpacity(opacity); } catch {} }
  if (done.alwaysOnTop !== onTop) { done.alwaysOnTop = onTop; try { overlayWindow.setAlwaysOnTop(onTop, 'screen-saver'); } catch {} }
  if (done.clickThrough !== clickThrough) { done.clickThrough = clickThrough; try { overlayWindow.setIgnoreMouseEvents(clickThrough, { forward: true }); } catch {} }
}

function createOverlayWindow() {
  const o = settings.overlay;
  const area = screen.getPrimaryDisplay().workArea;
  const width = Math.max(340, Math.min(560, Number(o.width) || 400));
  let x = Number.isFinite(o.x) ? o.x : area.x + area.width - width - 22;
  let y = Number.isFinite(o.y) ? o.y : area.y + 22;
  x = Math.min(Math.max(area.x - width + 120, x), area.x + area.width - 120);
  y = Math.min(Math.max(area.y - 60, y), area.y + area.height - 140);
  overlayWindow = new BrowserWindow({
    width, height: Math.max(140, Number(o.height) || 520), x, y,
    frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false,
    resizable: false, movable: true, minimizable: false, maximizable: false, fullscreenable: false,
    skipTaskbar: true, alwaysOnTop: !!o.alwaysOnTop, focusable: true, show: false, roundedCorners: false,
    icon: path.join(ASSETS, 'icon.png'),
    webPreferences: safeWebPrefs(path.join(__dirname, 'preload.js'), { backgroundThrottling: false }),
  });
  overlayWindow.setAlwaysOnTop(!!o.alwaysOnTop, 'screen-saver');
  try { overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); } catch {}
  overlayWindow.loadURL(`${serverInfo.url}/overlay.html`);
  overlayWindow.once('ready-to-show', () => {
    applyOverlaySettings();
    if (o.visible !== false) overlayWindow.showInactive();
    rebuildTrayMenu();
  });
  overlayWindow.on('move', () => {
    if (!overlayWindow || overlayWindow.isDestroyed()) return;
    const [nx, ny] = overlayWindow.getPosition();
    settings.overlay.x = nx; settings.overlay.y = ny; saveSettings();
  });
  overlayWindow.on('close', (ev) => {
    if (!isQuitting) { ev.preventDefault(); overlayWindow.hide(); settings.overlay.visible = false; saveSettings(); broadcastState(); }
  });
  overlayWindow.on('closed', () => { overlayWindow = null; });
}

function liveArea() { return screen.getPrimaryDisplay().workArea; }

/** Calcula la esquina/posición de una ventanita según el ajuste guardado. */
function liveWinRect(position, width, height) {
  const area = liveArea();
  const m = 14;
  const left = area.x + m;
  const right = area.x + area.width - width - m;
  const center = area.x + Math.round((area.width - width) / 2);
  const top = area.y + m;
  const bottom = area.y + area.height - height - m;
  const midY = () => Math.max(top, Math.min(area.y + Math.round(area.height * 0.28), Math.max(top, bottom)));
  switch (position) {
    case 'left': return { x: left, y: midY() };
    case 'bottom-left': return { x: left, y: bottom };
    case 'top-right': return { x: right, y: top };
    case 'right': return { x: right, y: midY() };
    case 'bottom-right': return { x: right, y: bottom };
    case 'top-center': return { x: center, y: top };
    case 'center': return { x: center, y: area.y + Math.round((area.height - height) / 2) };
    case 'top-left':
    default: return { x: left, y: top };
  }
}

// La ventanita «Mini solicitudes» (Party Finder) solo tiene sentido cuando hay un Party Finder activo:
// estás buscando gente (eres líder con el grupo publicado) o has recibido solicitudes. Si no, se oculta.
function partyFinderWindowNeeded() {
  try {
    const snap = liveSnapshot();
    const p = snap && snap.party;
    if (!p || !p.active) return false;
    return !!(p.isLeader || (Array.isArray(p.applicants) && p.applicants.length > 0));
  } catch { return false; }
}

function liveWinState() {
  return {
    dps: { ...settings.dps },
    applicants: { ...settings.applicants, active: partyFinderWindowNeeded() },
    positions: [
      { id: 'top-left', label: 'Arriba izquierda' }, { id: 'left', label: 'Izquierda centro' }, { id: 'bottom-left', label: 'Abajo izquierda' },
      { id: 'top-right', label: 'Arriba derecha' }, { id: 'right', label: 'Derecha centro' }, { id: 'bottom-right', label: 'Abajo derecha' },
      { id: 'top-center', label: 'Arriba centro' }, { id: 'center', label: 'Centro' },
    ],
    widths: [320, 340, 360, 380, 440, 560, 640, 720, 800],
    layouts: [{ id: 'horizontal', label: 'Horizontal (ancho y bajito)' }, { id: 'vertical', label: 'Vertical (lista)' }],
    version: APP_VERSION, port: serverInfo?.port || 3210,
  };
}

function broadcastLiveWinState() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('livewin:state', liveWinState());
}

function liveWinOpts(kind) {
  const s = settings[kind] || {};
  return { editing: !!s.editing, layout: kind === 'dps' ? (s.layout || 'horizontal') : 'vertical' };
}
function sendLiveOpts(kind) {
  const win = kind === 'dps' ? dpsWindow : applicantsWindow;
  if (!win || win.isDestroyed()) return;
  try { win.webContents.send('livewin:opts', liveWinOpts(kind)); } catch {}
}

function hasCustomPos(s) { return s && s.x !== null && s.x !== undefined && s.y !== null && s.y !== undefined && Number.isFinite(Number(s.x)) && Number.isFinite(Number(s.y)); }
function liveWinBounds(kind, width, height) {
  const s = settings[kind];
  if (hasCustomPos(s)) {
    const area = liveArea();
    return {
      x: clamp(Math.round(Number(s.x)), area.x - width + 90, area.x + area.width - 90),
      y: clamp(Math.round(Number(s.y)), area.y, area.y + area.height - 36),
    };
  }
  return liveWinRect(s.position, width, height);
}

// ---------- arrastre propio de las ventanitas en modo colocar ----------
// No depende de -webkit-app-region: el renderer avisa al pulsar la barra y envía el desplazamiento
// del cursor (pointermove con captura); aquí se mueve la ventana (aunque el contenido se refresque).
let liveDrag = null;
function stopLiveDrag(save = true) {
  const drag = liveDrag;
  if (!drag) return;
  liveDrag = null;
  const { win, kind } = drag;
  if (win && !win.isDestroyed()) {
    if (save) {
      try {
        const [nx, ny] = win.getPosition();
        const s = settings[kind];
        if (s) { s.x = nx; s.y = ny; s.position = 'custom'; }
        saveSettings(); broadcastLiveWinState();
      } catch {}
    }
    try { win.webContents.send('livewin:drag-end', kind); } catch {}
  }
}
function startLiveDrag(kind) {
  const win = kind === 'dps' ? dpsWindow : applicantsWindow;
  if (!win || win.isDestroyed()) return;
  const s = settings[kind];
  if (!s || !s.editing) return;
  stopLiveDrag(false);
  const [winX, winY] = win.getPosition();
  liveDrag = { kind, win, startWinX: winX, startWinY: winY, lastX: winX, lastY: winY };
  try { win.focus(); } catch {}
}
function moveLiveDrag(kind) {
  const drag = liveDrag;
  if (!drag || drag.kind !== kind) return null;
  const win = drag.win;
  if (!win || win.isDestroyed() || !settings[kind] || !settings[kind].editing) return null;
  return drag;
}
function dragLiveWindow(kind, dx, dy) {
  const drag = moveLiveDrag(kind);
  if (!drag) return;
  const area = liveArea();
  const [w] = drag.win.getSize();
  const nx = clamp(Math.round(drag.startWinX + dx), area.x - w + 90, area.x + area.width - 90);
  const ny = clamp(Math.round(drag.startWinY + dy), area.y, area.y + area.height - 36);
  if (nx === drag.lastX && ny === drag.lastY) return;
  drag.lastX = nx; drag.lastY = ny;
  try { drag.win.setPosition(nx, ny, false); } catch {}
}

/**
 * Aplica ajustes de una ventanita en vivo.
 * - editing = true  → "modo colocar": se puede clicar y arrastrar (barra superior de la propia ventanita).
 * - editing = false → bloqueada: focusable=false + setIgnoreMouseEvents(true, {forward:true}); los clics pasan al juego.
 */
function applyLiveWindow(kind) {
  const win = kind === 'dps' ? dpsWindow : applicantsWindow;
  if (!win || win.isDestroyed()) return;
  const s = settings[kind];
  const editing = !!s.editing;
  const maxW = kind === 'dps' ? 920 : 560;
  const horizontal = kind === 'dps' && (s.layout || 'horizontal') === 'horizontal';
  let width;
  if (horizontal) {
    // Tira fina estilo Loa Logs: el ancho lo marca el contenido (nº de jugadores), no el ajuste manual.
    width = clamp(dpsFitWidth || 300, 270, maxW);
  } else {
    width = clamp(Number(s.width) || (kind === 'dps' ? 340 : 380), 300, maxW);
  }
  const area = liveArea();
  const height = clamp(kind === 'dps' ? dpsHeight : applicantsHeight, 40, Math.max(60, area.height - 20));
  const dragging = !!(liveDrag && liveDrag.win === win);
  if (!editing && dragging) stopLiveDrag(true);
  const rect = liveWinBounds(kind, width, height);
  // Mientras se arrastra, un cambio de tamaño (p. ej. empieza un combate) no debe devolver la ventana a su posición guardada.
  if (liveDrag && liveDrag.win === win) {
    try { const [cx, cy] = win.getPosition(); rect.x = cx; rect.y = cy; } catch {}
  }
  // Caché de lo ya aplicado: las llamadas repetidas con los mismos valores no deben tocar la ventana
  // nativa; cada setBounds/setOpacity/setAlwaysOnTop/setIgnoreMouseEvents repinta la ventana transparente.
  const applied = win._applied || (win._applied = {});
  const opacity = clamp(Number(s.opacity) || 0.96, 0.4, 1);
  const onTop = !!s.alwaysOnTop;
  if (applied.opacity !== opacity) { applied.opacity = opacity; try { win.setOpacity(opacity); } catch {} }
  if (applied.alwaysOnTop !== onTop) { applied.alwaysOnTop = onTop; try { win.setAlwaysOnTop(onTop, 'screen-saver'); } catch {} }
  const b = applied.bounds;
  if (!b || b.x !== rect.x || b.y !== rect.y || b.width !== width || b.height !== height) {
    applied.bounds = { x: rect.x, y: rect.y, width, height };
    try { win.setBounds({ x: rect.x, y: rect.y, width, height }); } catch {}
  }
  const wasEditing = !!win._liveEditing;
  win._liveEditing = editing;
  if (applied.focusable !== editing) { applied.focusable = editing; try { win.setFocusable(editing); } catch {} }
  if (applied.ignoreMouse !== !editing) {
    applied.ignoreMouse = !editing;
    try {
      if (editing) win.setIgnoreMouseEvents(false);
      else win.setIgnoreMouseEvents(true, { forward: true });
    } catch {}
  }
  // La ventanita de solicitudes solo se muestra con Party Finder activo (o en modo colocar para ajustarla).
  const show = kind === 'applicants'
    ? (editing || (s.visible !== false && partyFinderWindowNeeded()))
    : s.visible !== false;
  if (show) {
    if (!win.isVisible()) { if (editing) win.show(); else win.showInactive(); }
    if (editing && !wasEditing) { try { win.focus(); } catch {} }
  } else if (win.isVisible()) win.hide();
  const opts = liveWinOpts(kind);
  const optsKey = `${opts.editing ? 1 : 0}:${opts.layout}`;
  if (applied.optsKey !== optsKey) { applied.optsKey = optsKey; sendLiveOpts(kind); }
}

// Vigila el estado del Party Finder para mostrar u ocultar la ventanita de solicitudes automáticamente.
let partyWatchTimer = null;
let lastPartyWinNeeded = null;
function startPartyWatch() {
  const tick = () => {
    const need = partyFinderWindowNeeded();
    if (need !== lastPartyWinNeeded) {
      lastPartyWinNeeded = need;
      applyLiveWindow('applicants');
      broadcastLiveWinState();
    }
  };
  try { tick(); } catch {}
  partyWatchTimer = setInterval(tick, 700);
  if (partyWatchTimer.unref) partyWatchTimer.unref();
}

function createLiveWindows() {
  const make = (kind, page, baseW, baseH, title) => {
    const s = settings[kind];
    const maxW = kind === 'dps' ? 920 : 560;
    const width = clamp(Number(s.width) || baseW, 300, maxW);
    const rect = liveWinBounds(kind, width, baseH);
    const win = new BrowserWindow({
      width, height: baseH, x: rect.x, y: rect.y,
      frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, roundedCorners: false,
      resizable: false, movable: true, minimizable: false, maximizable: false, fullscreenable: false,
      skipTaskbar: true, alwaysOnTop: !!s.alwaysOnTop, focusable: false, acceptFirstMouse: false, show: false,
      title, icon: path.join(ASSETS, 'icon.png'),
      webPreferences: safeWebPrefs(path.join(__dirname, 'preload-live.js'), { backgroundThrottling: false }),
    });
    try { win.setAlwaysOnTop(!!s.alwaysOnTop, 'screen-saver'); } catch {}
    try { win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); } catch {}
    // Arranca siempre bloqueada: sin foco y con los clics atravesando la ventanita.
    win.setIgnoreMouseEvents(true, { forward: true });
    win.loadURL(`${serverInfo.url}/${page}`);
    win.once('ready-to-show', () => applyLiveWindow(kind));
    win.webContents.on('did-finish-load', () => sendLiveOpts(kind));
    // Guardar la posición cuando el usuario la arrastra en modo colocar.
    let moveTimer = null;
    win.on('move', () => {
      const cur = settings[kind];
      if (!cur.editing || win.isDestroyed()) return;
      if (liveDrag && liveDrag.win === win) return; // el arrastre propio guarda la posición al soltar
      const [nx, ny] = win.getPosition();
      if (cur.x === nx && cur.y === ny) return;
      cur.x = nx; cur.y = ny; cur.position = 'custom';
      clearTimeout(moveTimer);
      moveTimer = setTimeout(() => { saveSettings(); broadcastLiveWinState(); }, 180);
    });
    win.on('closed', () => {
      if (liveDrag && liveDrag.win === win) stopLiveDrag(false);
      if (kind === 'dps') dpsWindow = null; else applicantsWindow = null;
    });
    return win;
  };
  dpsWindow = make('dps', 'dps.html', 640, dpsHeight, 'Aion 2 Planner — Mini DPS');
  applicantsWindow = make('applicants', 'applicants.html', 380, applicantsHeight, 'Aion 2 Planner — Solicitudes');
}

function toggleLiveWin(kind) {
  if (!settings[kind]) return;
  const sm = settings[kind];
  sm.visible = !(sm.visible !== false);
  if (!sm.visible) sm.editing = false; // ocultar también desactiva el modo colocar
  applyLiveWindow(kind);
  saveSettings(); broadcastLiveWinState(); rebuildTrayMenu();
}

/** Alterna el modo colocar (clicable y arrastrable) de una ventanita; las demás quedan bloqueadas. */
function setLiveEditing(kind, on) {
  if (!settings[kind]) return;
  on = !!on;
  if (!on && liveDrag && liveDrag.kind === kind) stopLiveDrag(true);
  if (on) {
    const other = kind === 'dps' ? 'applicants' : 'dps';
    if (settings[other].editing) { settings[other].editing = false; applyLiveWindow(other); }
    settings[kind].visible = true;
  }
  settings[kind].editing = on;
  applyLiveWindow(kind);
  saveSettings(); rebuildTrayMenu(); broadcastLiveWinState();
}
function toggleLiveEdit(kind) { setLiveEditing(kind, !settings[kind].editing); }
function finishLiveEdit(kind) { if (settings[kind] && settings[kind].editing) setLiveEditing(kind, false); }

function createMainWindow() {
  const w = settings.window;
  mainWindow = new BrowserWindow({
    width: Math.max(980, Number(w.width) || 1440), height: Math.max(640, Number(w.height) || 900),
    minWidth: 980, minHeight: 640, show: false, autoHideMenuBar: true,
    backgroundColor: '#0a0d14', title: 'Aion 2 Planner', icon: path.join(ASSETS, 'icon.png'),
    webPreferences: safeWebPrefs(path.join(__dirname, 'preload-main.js')),
  });
  mainWindow.loadURL(`${serverInfo.url}/`);
  mainWindow.once('ready-to-show', () => { mainWindow.show(); });
  mainWindow.on('resize', () => {
    if (!mainWindow || mainWindow.isDestroyed() || mainWindow.isMaximized()) return;
    const [nw, nh] = mainWindow.getSize();
    settings.window.width = nw; settings.window.height = nh; saveSettings();
  });
  mainWindow.on('close', (ev) => {
    if (!isQuitting) { ev.preventDefault(); mainWindow.hide(); }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

function showMain() {
  if (!mainWindow || mainWindow.isDestroyed()) createMainWindow();
  else { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.show(); mainWindow.focus(); }
}

function toggleOverlay() {
  if (!overlayWindow || overlayWindow.isDestroyed()) return;
  const visible = overlayWindow.isVisible();
  if (visible) { overlayWindow.hide(); settings.overlay.visible = false; }
  else { overlayWindow.showInactive(); settings.overlay.visible = true; }
  saveSettings(); broadcastState();
}

function setOverlaySetting(patch) {
  Object.assign(settings.overlay, patch || {});
  applyOverlaySettings();
  saveSettings();
  if (patch && patch.visible === true && overlayWindow) overlayWindow.showInactive();
  broadcastState();
}

function toggleClickThrough() { setOverlaySetting({ clickThrough: !settings.overlay.clickThrough }); }
function toggleAlwaysOnTop() { setOverlaySetting({ alwaysOnTop: !settings.overlay.alwaysOnTop }); }
function toggleOpenAtLogin() {
  settings.openAtLogin = !settings.openAtLogin;
  try {
    app.setLoginItemSettings({
      openAtLogin: settings.openAtLogin,
      path: process.execPath,
      args: app.isPackaged ? [] : [app.getAppPath()],
    });
  } catch (e) { console.warn('[login]', e.message); }
  saveSettings(); rebuildTrayMenu();
}

// Menú de bandeja en el idioma elegido en la interfaz (el renderer avisa por IPC «ui:lang»).
const TRAY_T = {
  es: { open: 'Abrir panel principal', showOverlay: 'Mostrar overlay', compact: 'Overlay compacto', dps: 'Mini DPS (no clicable)  (Ctrl+Mayús+D)', apps: 'Mini solicitudes Party Finder (no clicable)  (Ctrl+Mayús+A)', moveDps: 'Mover mini DPS…  (Ctrl+Mayús+E)', placingDps: 'Colocando mini DPS… (arrástralo y pulsa Bloquear)', moveApps: 'Mover mini solicitudes…', placingApps: 'Colocando mini solicitudes… (arrástralo y pulsa Bloquear)', lockClick: 'Bloquear clic en overlay  (Ctrl+Mayús+L)', onTop: 'Siempre encima', startWin: 'Iniciar con Windows', version: 'Versión', checkUpdate: 'Buscar actualización', quit: 'Salir' },
  en: { open: 'Open main panel', showOverlay: 'Show overlay', compact: 'Compact overlay', dps: 'Mini DPS (click-through)  (Ctrl+Shift+D)', apps: 'Mini Party Finder applicants (click-through)  (Ctrl+Shift+A)', moveDps: 'Move mini DPS…  (Ctrl+Shift+E)', placingDps: 'Placing mini DPS… (drag it and press Lock)', moveApps: 'Move mini applicants…', placingApps: 'Placing mini applicants… (drag it and press Lock)', lockClick: 'Lock overlay clicks  (Ctrl+Shift+L)', onTop: 'Always on top', startWin: 'Start with Windows', version: 'Version', checkUpdate: 'Check for updates', quit: 'Quit' },
  pt: { open: 'Abrir painel principal', showOverlay: 'Mostrar overlay', compact: 'Overlay compacto', dps: 'Mini DPS (não clicável)  (Ctrl+Shift+D)', apps: 'Mini solicitações Party Finder (não clicável)  (Ctrl+Shift+A)', moveDps: 'Mover mini DPS…  (Ctrl+Shift+E)', placingDps: 'Posicionando mini DPS… (arraste e pressione Bloquear)', moveApps: 'Mover mini solicitações…', placingApps: 'Posicionando mini solicitações… (arraste e pressione Bloquear)', lockClick: 'Bloquear cliques no overlay  (Ctrl+Shift+L)', onTop: 'Sempre no topo', startWin: 'Iniciar com o Windows', version: 'Versão', checkUpdate: 'Verificar atualizações', quit: 'Sair' },
  de: { open: 'Hauptfenster öffnen', showOverlay: 'Overlay anzeigen', compact: 'Kompaktes Overlay', dps: 'Mini-DPS (klickdurchlässig)  (Strg+Umschalt+D)', apps: 'Mini-Party-Finder-Bewerber (klickdurchlässig)  (Strg+Umschalt+A)', moveDps: 'Mini-DPS verschieben…  (Strg+Umschalt+E)', placingDps: 'Mini-DPS wird platziert… (ziehen und Sperren drücken)', moveApps: 'Mini-Bewerber verschieben…', placingApps: 'Mini-Bewerber werden platziert… (ziehen und Sperren drücken)', lockClick: 'Overlay-Klicks sperren  (Strg+Umschalt+L)', onTop: 'Immer im Vordergrund', startWin: 'Mit Windows starten', version: 'Version', checkUpdate: 'Nach Updates suchen', quit: 'Beenden' },
  fr: { open: 'Ouvrir le panneau principal', showOverlay: 'Afficher l\'overlay', compact: 'Overlay compact', dps: 'Mini DPS (non cliquable)  (Ctrl+Maj+D)', apps: 'Mini candidatures Party Finder (non cliquable)  (Ctrl+Maj+A)', moveDps: 'Déplacer le mini DPS…  (Ctrl+Maj+E)', placingDps: 'Placement du mini DPS… (faites-le glisser et appuyez sur Verrouiller)', moveApps: 'Déplacer les mini candidatures…', placingApps: 'Placement des mini candidatures… (faites-les glisser et appuyez sur Verrouiller)', lockClick: 'Bloquer les clics sur l\'overlay  (Ctrl+Maj+L)', onTop: 'Toujours au premier plan', startWin: 'Lancer avec Windows', version: 'Version', checkUpdate: 'Rechercher une mise à jour', quit: 'Quitter' },
  ru: { open: 'Открыть главную панель', showOverlay: 'Показать оверлей', compact: 'Компактный оверлей', dps: 'Мини-DPS (некликабельный)  (Ctrl+Shift+D)', apps: 'Мини-заявки Party Finder (некликабельные)  (Ctrl+Shift+A)', moveDps: 'Переместить мини-DPS…  (Ctrl+Shift+E)', placingDps: 'Размещение мини-DPS… (перетащите и нажмите «Заблокировать»)', moveApps: 'Переместить мини-заявки…', placingApps: 'Размещение мини-заявок… (перетащите и нажмите «Заблокировать»)', lockClick: 'Заблокировать клики по оверлею  (Ctrl+Shift+L)', onTop: 'Поверх всех окон', startWin: 'Запускать с Windows', version: 'Версия', checkUpdate: 'Проверить обновления', quit: 'Выход' },
};
let uiLang = 'es';
function trayT() { return TRAY_T[uiLang] || TRAY_T.es; }
function rebuildTrayMenu() {
  if (!tray) return;
  const t = trayT();
  const o = settings.overlay;
  const visible = !!(overlayWindow && !overlayWindow.isDestroyed() && overlayWindow.isVisible());
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: t.open, click: showMain },
    { label: t.showOverlay, type: 'checkbox', checked: visible, click: toggleOverlay },
    { label: t.compact, type: 'checkbox', checked: !!o.compact, click: () => setOverlaySetting({ compact: !o.compact }) },
    { type: 'separator' },
    { label: t.dps, type: 'checkbox', checked: settings.dps.visible !== false, click: () => toggleLiveWin('dps') },
    { label: t.apps, type: 'checkbox', checked: settings.applicants.visible !== false, click: () => toggleLiveWin('applicants') },
    { label: settings.dps.editing ? t.placingDps : t.moveDps, type: 'checkbox', checked: !!settings.dps.editing, click: () => toggleLiveEdit('dps') },
    { label: settings.applicants.editing ? t.placingApps : t.moveApps, type: 'checkbox', checked: !!settings.applicants.editing, click: () => toggleLiveEdit('applicants') },
    { type: 'separator' },
    { label: t.lockClick, type: 'checkbox', checked: !!o.clickThrough, click: toggleClickThrough },
    { label: t.onTop, type: 'checkbox', checked: !!o.alwaysOnTop, click: toggleAlwaysOnTop },
    { label: t.startWin, type: 'checkbox', checked: !!settings.openAtLogin, click: toggleOpenAtLogin },
    { type: 'separator' },
    { label: `${t.version} ${APP_VERSION}`, enabled: false },
    { label: t.checkUpdate, click: () => { showMain(); if (updater) updater.check({ manual: true }).catch(() => {}); } },
    { label: t.quit, click: () => { isQuitting = true; app.quit(); } },
  ]));
}
ipcMain.on('ui:lang', (_ev, lang) => {
  if (typeof lang !== 'string' || !TRAY_T[lang] || lang === uiLang) return;
  uiLang = lang; rebuildTrayMenu();
});

function createTray() {
  try {
    const img = nativeImage.createFromPath(path.join(ASSETS, 'icon.png')).resize({ width: 16, height: 16 });
    tray = new Tray(img);
    tray.setToolTip('Aion 2 Planner — overlay');
    tray.on('click', toggleOverlay);
    tray.on('double-click', showMain);
    rebuildTrayMenu();
  } catch (e) { console.warn('[tray]', e.message); }
}

// ---------- IPC del overlay ----------
ipcMain.handle('overlay:get-state', () => overlayState());
ipcMain.handle('overlay:save-settings', (_ev, patch) => {
  if (patch && typeof patch === 'object') {
    const clean = {};
    for (const k of ['compact', 'autoRefreshMin', 'opacity', 'alwaysOnTop', 'clickThrough', 'width']) {
      if (k in patch) clean[k] = patch[k];
    }
    if ('width' in clean) clean.width = Math.max(340, Math.min(560, Number(clean.width) || 400));
    if ('autoRefreshMin' in clean) clean.autoRefreshMin = Math.max(1, Math.min(60, Number(clean.autoRefreshMin) || 5));
    if ('opacity' in clean) clean.opacity = Math.max(0.35, Math.min(1, Number(clean.opacity) || 0.95));
    setOverlaySetting(clean);
  }
  return overlayState();
});
ipcMain.handle('overlay:hide', () => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.hide(); settings.overlay.visible = false; saveSettings(); broadcastState();
  }
});
ipcMain.handle('overlay:open-main', () => { showMain(); });
ipcMain.handle('overlay:resize', (_ev, height) => {
  if (!overlayWindow || overlayWindow.isDestroyed()) return;
  const width = Math.max(340, Math.min(560, Number(settings.overlay.width) || 400));
  const h = Math.max(120, Math.min(920, Math.round(Number(height) || 400)));
  const b = overlayWindow.getBounds();
  if (b.height !== h || b.width !== width) overlayWindow.setBounds({ x: b.x, y: b.y, width, height: h });
  settings.overlay.height = h; saveSettings();
});
ipcMain.handle('overlay:set-click-through', (_ev, v) => { setOverlaySetting({ clickThrough: !!v }); });

// ---------- IPC de las ventanitas en vivo (DPS y solicitudes) ----------
ipcMain.handle('livewin:get-state', () => liveWinState());
// ---------- autoactualización ----------
ipcMain.handle('update:get-state', () => (updater ? updater.getState() : null));
ipcMain.handle('update:check', () => (updater ? updater.check({ manual: true }) : null));
ipcMain.handle('update:download', () => (updater ? updater.download() : null));
ipcMain.handle('update:install', () => (updater ? updater.install() : null));
ipcMain.handle('update:open-release', () => {
  const st = updater ? updater.getState() : null;
  const url = st && st.latest && st.latest.pageUrl;
  if (url && /^https:\/\/github\.com\//i.test(url)) { try { shell.openExternal(url); } catch {} return true; }
  return false;
});
ipcMain.handle('livewin:get-opts', (_ev, kind) => ((kind === 'dps' || kind === 'applicants') ? liveWinOpts(kind) : { editing: false, layout: 'vertical' }));
ipcMain.on('livewin:edit-done', (ev, kind) => {
  const win = kind === 'dps' ? dpsWindow : applicantsWindow;
  if (win && !win.isDestroyed() && ev.sender === win.webContents) finishLiveEdit(kind);
});
ipcMain.on('livewin:drag', (ev, kind, phase, dx, dy) => {
  if (kind !== 'dps' && kind !== 'applicants') return;
  const win = kind === 'dps' ? dpsWindow : applicantsWindow;
  if (!win || win.isDestroyed() || ev.sender !== win.webContents) return;
  if (phase === 'start') startLiveDrag(kind);
  else if (phase === 'move') dragLiveWindow(kind, Number(dx) || 0, Number(dy) || 0);
  else if (phase === 'end') stopLiveDrag(true);
});
ipcMain.handle('livewin:set', (_ev, patch) => {
  if (patch && typeof patch === 'object') {
    for (const kind of ['dps', 'applicants']) {
      const p = patch[kind];
      if (!p || typeof p !== 'object') continue;
      const s = settings[kind];
      const prevLayout = s.layout || 'horizontal';
      const clean = {};
      for (const k of ['visible', 'alwaysOnTop']) if (k in p) clean[k] = !!p[k];
      if ('editing' in p) {
        if (p.editing) {
          const other = kind === 'dps' ? 'applicants' : 'dps';
          if (settings[other].editing) { settings[other].editing = false; applyLiveWindow(other); }
          clean.visible = true;
        }
        clean.editing = !!p.editing;
      }
      // Ocultar la ventanita (eliminar el DPS meter de la pantalla) desactiva también el modo colocar.
      if ('visible' in p && !p.visible) clean.editing = false;
      if ('position' in p) { if (LIVE_POSITIONS.includes(p.position)) clean.position = p.position; }
      if ('width' in p) clean.width = clamp(Math.round(Number(p.width) || s.width), 300, kind === 'dps' ? 920 : 560);
      if ('opacity' in p) clean.opacity = clamp(Number(p.opacity) || 0.96, 0.4, 1);
      if (kind === 'dps' && 'layout' in p && ['horizontal', 'vertical'].includes(p.layout)) clean.layout = p.layout;
      Object.assign(s, clean);
      if (kind === 'dps' && 'width' in p && (s.layout || 'horizontal') === 'vertical') s.verticalWidth = s.width;
      if (clean.position) { s.x = null; s.y = null; }
      if (kind === 'dps' && clean.layout && clean.layout !== prevLayout) {
        // Cambio de orientación: se conserva la posición (personalizada incluida) y sólo cambia el formato.
        s.width = clean.layout === 'vertical' ? clamp(Number(s.verticalWidth) || 340, 300, 920) : 640;
        if (s.position !== 'custom') { s.x = null; s.y = null; }
        dpsFitWidth = 0;
      }
      applyLiveWindow(kind);
    }
    saveSettings();
    rebuildTrayMenu();
    broadcastLiveWinState();
  }
  return liveWinState();
});
ipcMain.on('livewin:resize', (ev, kind, height, width) => {
  const win = kind === 'dps' ? dpsWindow : applicantsWindow;
  if (!win || win.isDestroyed() || ev.sender !== win.webContents) return;
  const h = clamp(Math.ceil(Number(height) || 0), 40, Math.max(60, liveArea().height - 20));
  const s = settings[kind];
  if (kind === 'dps') {
    const fitW = (s.layout || 'horizontal') === 'horizontal' ? clamp(Math.ceil(Number(width) || 0), 0, 920) : 0;
    if (Math.abs(h - dpsHeight) < 1 && fitW === dpsFitWidth) return;
    dpsHeight = h; dpsFitWidth = fitW;
  } else {
    if (Math.abs(h - applicantsHeight) < 1) return;
    applicantsHeight = h;
  }
  if (s.visible === false) return;
  applyLiveWindow(kind);
});

// ---------- ciclo de vida ----------
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showMain();
    if (overlayWindow) overlayWindow.showInactive();
    applyLiveWindow('dps'); applyLiveWindow('applicants');
  });
  app.whenReady().then(async () => {
    try {
      app.setAppUserModelId('com.aion2mejora.app');
      // Permisos y descargas: la app no necesita cámara, micrófono, ubicación, notificaciones ni
      // descargar archivos; se deniegan todos para reducir la superficie de ataque.
      try {
        const ses = session.defaultSession;
        ses.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
        ses.setPermissionCheckHandler(() => false);
        ses.setDevicePermissionHandler(() => false);
        ses.on('will-download', (ev) => { try { ev.preventDefault(); } catch {} });
      } catch (e) { console.warn('[seguridad] permisos:', e.message); }
      loadSettings();
      await ensureServer();
      createOverlayWindow();
      createLiveWindows();
      startPartyWatch();
      updater = createUpdater({
        app, isDev: !app.isPackaged, force: process.env.AION2_FORCE_UPDATE === '1',
        currentVersion: process.env.AION2_UPDATE_CURRENT_VERSION || undefined,
        onBeforeQuit: () => {
          isQuitting = true;
          setTimeout(() => { try { app.quit(); } catch {} }, 900);
        },
      });
      updater.on('state', (st) => { try { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('update:state', st); } catch {} });
      createMainWindow();
      updater.startAuto();
      createTray();
      globalShortcut.register('CommandOrControl+Shift+O', toggleOverlay);
      globalShortcut.register('CommandOrControl+Shift+L', toggleClickThrough);
      globalShortcut.register('CommandOrControl+Shift+M', showMain);
      globalShortcut.register('CommandOrControl+Shift+D', () => toggleLiveWin('dps'));
      globalShortcut.register('CommandOrControl+Shift+A', () => toggleLiveWin('applicants'));
      globalShortcut.register('CommandOrControl+Shift+E', () => toggleLiveEdit('dps'));
      try { screen.on('display-metrics-changed', () => { applyLiveWindow('dps'); applyLiveWindow('applicants'); }); } catch {}
      try {
        if (settings.openAtLogin) app.setLoginItemSettings({ openAtLogin: true, path: process.execPath, args: app.isPackaged ? [] : [app.getAppPath()] });
      } catch {}
    } catch (e) {
      console.error('[startup]', e);
      app.quit();
    }
  });
}
app.on('window-all-closed', () => { /* la app sigue viva en la bandeja */ });
app.on('activate', () => showMain());
app.on('before-quit', () => { isQuitting = true; if (liveDrag) stopLiveDrag(false); });
app.on('will-quit', () => {
  try { globalShortcut.unregisterAll(); } catch {}
  try { if (serverInfo && serverInfo.server) serverInfo.server.close(); } catch {}
});
