/* Aion 2 Planner — frontend sin dependencias */
(() => {
  'use strict';

  // ------------------------------------------------------------------ icons
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/>',
    trend: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/>',
    store: '<path d="M4 9h16l-1-4H5L4 9Z"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><polyline points="21 3 21 9 15 9"/>',
    coins: '<circle cx="12" cy="12" r="8"/><path d="M12 7v10"/><path d="M9 9.5h4.5a2 2 0 0 1 0 4H9"/>',
    gem: '<path d="m12 3 7 6-7 12L5 9l7-6Z"/><path d="M5 9h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    bolt: '<polygon points="13 2 4 14 11 14 9 22 20 10 13 10 13 2"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    star: '<polygon points="12 2.5 15 8.8 21.8 9.7 16.8 14.5 18 21.3 12 18 6 21.3 7.2 14.5 2.2 9.7 9 8.8 12 2.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3"/>',
    chevron: '<polyline points="6 9 12 15 18 9"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/>',
    swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="m5 14 5 5"/><path d="m7 12-4 4"/>',
    chart: '<line x1="4" y1="20" x2="20" y2="20"/><rect x="6" y="11" width="3" height="6"/><rect x="11" y="6" width="3" height="11"/><rect x="16" y="13" width="3" height="4"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5"/><path d="M12 17.5h.01"/>',
    shieldCheck: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><polyline points="8.5 12 11 14.5 15.5 9.5"/>',
    bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r=".8"/><circle cx="4" cy="12" r=".8"/><circle cx="4" cy="18" r=".8"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    x: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
    userPlus: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3.2-6.5 7-6.5s7 2.5 7 6.5"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="20"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>',
    material: '<path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="m3 7 9 5 9-5"/><line x1="12" y1="12" x2="12" y2="22"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    move: '<polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17.7 17.7 0 0 1-3.3 4.3"/><path d="M6.5 6.7C3.6 8.7 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.4 3.8 5.6 3.8 9s-1.4 6.6-3.8 9c-2.4-2.4-3.8-5.6-3.8-9S9.6 5.4 12 3Z"/>',
  };
  const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  // ------------------------------------------------------------------ helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Actualiza un contenedor sólo si su HTML fuente cambió y, cuando cambia, parchea en sitio
  // (morph) para conservar nodos, foco, imágenes y animaciones (evita parpadeos en refrescos).
  function setHtml(el, html) {
    if (!el) return;
    const src = html == null ? '' : String(html);
    if (el._srcHtml === src) return;
    el._srcHtml = src;
    if (typeof window.a2Morph === 'function') {
      try { window.a2Morph(el, src); return; } catch {}
    }
    el.innerHTML = src;
  }
  const nf = new Intl.NumberFormat('es-ES');
  const fmt = (n, dec = 0) => (n === null || n === undefined || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('es-ES', { maximumFractionDigits: dec, minimumFractionDigits: 0 }));
  const fmtK = (n) => {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
    const a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' B';
    if (a >= 1e6) return (n / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' M';
    if (a >= 1e4) return (n / 1e3).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' K';
    return fmt(Math.round(n));
  };
  const fmtSign = (n, dec = 1) => (n === null || n === undefined ? '—' : (n > 0 ? '+' : '') + Number(n).toLocaleString('es-ES', { maximumFractionDigits: dec }) + '%');
  const fmtChance = (v) => (v === null || v === undefined || Number.isNaN(Number(v)) ? '—' : (Math.round(Number(v) * 10) / 10).toLocaleString('es-ES') + ' %');
  const fmtDate = (ts) => { if (!ts) return '—'; const d = new Date(ts); return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); };
  const fmtAgo = (ts) => { if (!ts) return '—'; const s = Math.max(0, Math.round((Date.now() - ts) / 1000)); if (s < 60) return 'hace ' + s + ' s'; if (s < 3600) return 'hace ' + Math.round(s / 60) + ' min'; if (s < 86400) return 'hace ' + Math.round(s / 3600) + ' h'; return 'hace ' + Math.round(s / 86400) + ' días'; };
  const fmtTime = (sec) => { const s = Math.max(0, Math.floor(Number(sec) || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; const p = (n) => String(n).padStart(2, '0'); return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`; };

  const CLASS_ES = { gladiator: 'Gladiador', templar: 'Templario', assassin: 'Asesino', ranger: 'Explorador', sorcerer: 'Hechicero', spiritmaster: 'Elementalista', elementalist: 'Elementalista', cleric: 'Clérigo', chanter: 'Cantor', fighter: 'Luchador' };
  const classEs = (id, fallback) => CLASS_ES[String(id || '').toLowerCase()] || fallback || id || '—';
  const CLASS_HEX = { gladiator: '#3fc7eb', templar: '#4b8df8', assassin: '#aad372', ranger: '#43b39a', sorcerer: '#c06be8', spiritmaster: '#f48cba', elementalist: '#f48cba', cleric: '#f2e36b', chanter: '#ff8c2e', fighter: '#e0564f' };
  const GRADE_HEX = { Common: '#aab2c0', Rare: '#4cd07d', Hero: '#ff9f43', Heroic: '#ff9f43', Unique: '#f5c451', Epic: '#b48bff', Legend: '#4da3ff', Special: '#e879f9' };
  const GRADE_ES = { Common: 'Común', Rare: 'Raro', Hero: 'Heroico', Heroic: 'Heroico', Unique: 'Único', Epic: 'Épico', Legend: 'Legendario', Special: 'Especial' };
  const classHex = (id) => CLASS_HEX[String(id || '').toLowerCase()] || '#8fa1bd';
  const gradeHex = (g) => GRADE_HEX[g] || '#8fa1bd';
  const CLASS_ICON = {
    gladiator: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/>',
    templar: '<path d="M12 2 4 5v6c0 5 3.6 8.5 8 11 4.4-2.5 8-6 8-11V5l-8-3Z"/><path d="M12 8v8M8 12h8"/>',
    assassin: '<path d="M19 5 8 16"/><path d="M16 3l5 5-2 2-5-5 2-2Z"/><path d="m5 13 6 6"/><path d="m4 20 2.5-2.5"/>',
    ranger: '<path d="M5 4c7 3 11 8 14 15"/><path d="M5 4l1.5 5.5L11 8"/><path d="M3 21 19 5"/><path d="M13 5h6v6"/>',
    sorcerer: '<path d="M12 2c2.5 4 6 6.2 6 11a6 6 0 0 1-12 0c0-2.2 1.2-4 2.8-5.4.4 1.9 1.3 3 2.7 3.4-.4-3 .1-5.8.5-9Z"/>',
    spiritmaster: '<path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/>',
    elementalist: '<path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/>',
    cleric: '<path fill="currentColor" stroke="none" d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z"/>',
    chanter: '<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    fighter: '<path d="M7 11V8a2 2 0 0 1 4 0v3V5a2 2 0 0 1 4 0v6V6a2 2 0 0 1 4 0v9a6 6 0 0 1-6 6h-1a5 5 0 0 1-5-5v-3Z"/>',
  };
  const classIcon = (id) => {
    const key = String(id || '').toLowerCase();
    const svg = CLASS_ICON[key] || '<path d="M12 2l10 10-10 10L2 12 12 2Z"/>';
    return `<span class="cls-ico" style="--cc:${classHex(id)}" title="${esc(classEs(id))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg></span>`;
  };
  const hexRgba = (hex, a) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return `rgba(143,161,189,${a})`;
    const n = parseInt(m[1], 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const VIEWS = {
    ahora: { title: 'Qué hacer ahora', icon: 'bolt', sub: 'Lo próximo que más te conviene: mejoras, contenido para CP y para Kinah' },
    resumen: { title: 'Resumen', icon: 'home', sub: 'Asesor de progresión' },
    equipo: { title: 'Mi equipo', icon: 'shield', sub: 'Equipo y siguiente mejora' },
    mejoras: { title: 'Mejoras por CP / Kinah', icon: 'trend', sub: 'Ranking y planificador' },
    sistemas: { title: 'Sistemas de progresión', icon: 'layers', sub: 'Todos los sistemas, materiales y potencial' },
    panteon: { title: 'Panteón · estatuas y cuadros', icon: 'trophy', sub: 'Ideal OdyleLab por clase, precio por CP y comparativa de cuadros' },
    contenido: { title: 'Contenido eficiente', icon: 'compass', sub: 'Qué hacer para avanzar más rápido' },
    vivo: { title: 'En vivo', icon: 'activity', sub: 'Party Finder, solicitudes con CP y equipo, y DPS en tiempo real' },
    mercado: { title: 'Mercado · Kaisinel', icon: 'store', sub: 'Precios y tipo de cambio' },
    compras: { title: 'Cosas a comprar', icon: 'bag', sub: 'Mercado: alas, cuadros y materiales que te suben el CP' },
    fuentes: { title: 'Fuentes y método', icon: 'database', sub: 'De dónde salen los números' },
  };
  const NAV = [
    { id: 'ahora', label: 'Qué hacer ahora', icon: 'bolt' },
    { id: 'resumen', label: 'Resumen', icon: 'home' },
    { id: 'equipo', label: 'Mi equipo', icon: 'shield' },
    { id: 'mejoras', label: 'Mejoras CP/Kinah', icon: 'trend' },
    { id: 'sistemas', label: 'Sistemas', icon: 'layers' },
    { id: 'panteon', label: 'Panteón', icon: 'trophy' },
    { id: 'contenido', label: 'Contenido eficiente', icon: 'compass' },
    { id: 'vivo', label: 'En vivo', icon: 'activity' },
    { id: 'mercado', label: 'Mercado', icon: 'store' },
    { id: 'compras', label: 'Compras', icon: 'bag' },
    { id: 'fuentes', label: 'Fuentes y método', icon: 'database' },
  ];
  const GEAR_CATS = [
    { id: 'all', label: 'Todo' },
    { id: 'weapons', label: 'Armas', slots: [1, 2] },
    { id: 'armor', label: 'Armadura', slots: [3, 4, 5, 6, 7, 8, 19] },
    { id: 'accessories', label: 'Accesorios', slots: [10, 11, 12, 13, 14, 15, 16, 17, 22, 23, 24] },
    { id: 'arcana', label: 'Arcanas', slots: [41, 42, 43, 44, 45] },
  ];
  function gearCat(slot) {
    const n = Number(slot);
    if ([1, 2].includes(n)) return 'weapons';
    if ([3, 4, 5, 6, 7, 8, 19].includes(n)) return 'armor';
    if ([10, 11, 12, 13, 14, 15, 16, 17, 22, 23, 24].includes(n)) return 'accessories';
    if ([41, 42, 43, 44, 45].includes(n)) return 'arcana';
    return 'other';
  }
  const optCat = (o) => { const c = gearCat(o.slot); return c === 'other' ? 'arcana' : c; };

  const CHAR_STORE_KEY = 'aion2mejora.charKey';
  const REGIONS = [
    { id: 'eu', label: 'Europa' }, { id: 'nae', label: 'NA Este' }, { id: 'naw', label: 'NA Oeste' },
    { id: 'as', label: 'Asia' }, { id: 'la', label: 'Latinoamérica' },
  ];
  const state = {
    chars: [], hiddenChars: [], charKey: null, data: null, view: 'ahora', loading: true, refreshing: false, error: null,
    budget: 10000000, useInventory: true, plan: null, planLoading: false, planErr: null,
    whatNow: { sort: 'mejora', showAll: false, filter: 'all' },
    pantheon: { type: 'all', sort: 'cp', pricedOnly: false },
    pantheonOdy: null, pantheonOdyUi: { sort: 'value', scope: 'buy' },
    upgrades: { mode: 'next', sort: 'kinahPerCP', cat: 'all', runes: false },
    gearFilter: 'all', gearOpen: new Set(), sysFilter: 'all', sysSoulSplit: false,
    live: null, liveSettings: null, liveStreamOk: false, _liveCtlSig: '', _liveBodyAt: 0,
    update: { status: 'idle', currentVersion: null, latest: null, progress: null, error: null, dismissed: null, manual: false, hidden: false, downloadTried: false },
    job: null, modal: null, _autoTimer: null, _planReq: 0, lastSyncAt: null,
  };
  try { const u = localStorage.getItem('aion2mejora.useInventory'); if (u === '0') state.useInventory = false; } catch {}
  try { if (localStorage.getItem('aion2mejora.sysSoulSplit') === '1') state.sysSoulSplit = true; } catch {}
  try { if (localStorage.getItem('aion2mejora.includeRunes') === '1') state.upgrades.runes = true; } catch {}

  function storedCharKey() { try { return localStorage.getItem(CHAR_STORE_KEY); } catch { return null; } }
  function persistCharKey(key) { try { localStorage.setItem(CHAR_STORE_KEY, key); } catch {} }

  // ------------------------------------------------------------------ API
  // Token de sesión local que el servidor entrega en /a2-session.js: la API (salvo /api/health)
  // lo exige en la cabecera X-A2-Token (y en ?token= para EventSource, que no admite cabeceras).
  const A2_TOKEN = (typeof window !== 'undefined' && window.__A2_TOKEN__) ? String(window.__A2_TOKEN__) : '';
  function authHeaders(extra) {
    const h = Object.assign({}, extra || {});
    if (A2_TOKEN) h['X-A2-Token'] = A2_TOKEN;
    return h;
  }
  function withToken(path) {
    if (!A2_TOKEN) return path;
    return path + (path.indexOf('?') >= 0 ? '&' : '?') + 'token=' + encodeURIComponent(A2_TOKEN);
  }
  async function api(path, opts) {
    const o = Object.assign({}, opts || {});
    o.headers = authHeaders(o.headers);
    const res = await fetch(path, o);
    const j = await res.json().catch(() => null);
    if (!res.ok) throw new Error((j && j.error) || ('Error ' + res.status));
    return j;
  }
  // Si una imagen externa falla al cargar (CDN caído o bloqueada), se quita y queda el icono de respaldo.
  window.addEventListener('error', (ev) => {
    const t = ev && ev.target;
    if (t && t.tagName === 'IMG') { try { t.remove(); } catch {} }
  }, true);
  function toast(msg, kind = 'good') {
    const root = $('#toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.innerHTML = `${icon(kind === 'good' ? 'check' : 'alert')}<span>${esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(6px)'; el.style.transition = 'all .25s'; setTimeout(() => el.remove(), 280); }, 3400);
  }

  // ------------------------------------------------------------------ autoactualización (app instalada / GitHub Releases)
  const UPDATE_DISMISS_KEY = 'aion2mejora.updateDismissed';
  function updDismissedGet() { try { return localStorage.getItem(UPDATE_DISMISS_KEY) || null; } catch { return null; } }
  function updDismissedSet(v) { try { if (v) localStorage.setItem(UPDATE_DISMISS_KEY, v); else localStorage.removeItem(UPDATE_DISMISS_KEY); } catch {} }
  function fmtBytes(n) {
    const v = Number(n) || 0;
    if (v >= 1048576) return (v / 1048576).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' MB';
    if (v >= 1024) return (v / 1024).toLocaleString('es-ES', { maximumFractionDigits: 0 }) + ' KB';
    return Math.round(v) + ' B';
  }
  function appVersionNow() {
    const u = state.update || {};
    return u.currentVersion || (state.data && state.data.appVersion) || '—';
  }
  function updateApply(st, opts = {}) {
    if (!st || typeof st !== 'object') return;
    const prev = state.update || {};
    const wasStatus = prev.status;
    const manual = !!(opts.manual || prev.manual);
    state.update = { ...prev, ...st, dismissed: updDismissedGet(), manual };
    const u = state.update;
    if (u.status !== prev.status) {
      if (u.status === 'available' && prev.status !== 'available') u.hidden = false;
      if (u.status === 'downloading') { u.downloadTried = true; u.hidden = false; }
      if (u.status === 'ready') { u.hidden = false; }
    }
    if (manual) {
      if (u.status === 'up-to-date') { toast(`Estás al día · v${appVersionNow()}`, 'good'); u.manual = false; }
      else if (u.status === 'available') { u.manual = false; u.hidden = false; updDismissedSet(null); u.dismissed = null; }
      else if (u.status === 'error') { toast('No se pudo buscar actualización: ' + (u.error || 'error de red'), 'bad'); u.manual = false; }
      else if (u.status === 'dev') { toast(`Modo desarrollo · v${appVersionNow()}. La autoactualización funciona en la app instalada.`, 'good'); u.manual = false; }
      else if (u.status === 'ready') { u.manual = false; u.hidden = false; }
    }
    renderUpdateBar();
    updateSidebarUpdateBtn();
  }
  function sideUpdInnerHtml() {
    const u = state.update || {};
    const ver = appVersionNow();
    if (u.status === 'checking') return `${icon('refresh', 'spin')} <span>Buscando actualización…</span>`;
    if (u.status === 'downloading') return `${icon('refresh', 'spin')} <span>Descargando v${esc(u.latest ? u.latest.version : '')} · ${u.progress && u.progress.pct != null ? fmt(u.progress.pct, 0) + ' %' : '…'}</span>`;
    if (u.status === 'ready') return `${icon('bolt')} <span class="gold">Instalar v${esc(u.latest ? u.latest.version : '')} y reiniciar</span>`;
    if (u.status === 'available' && u.latest) return `${icon('bolt')} <span class="gold">Actualización v${esc(u.latest.version)} disponible</span>`;
    if (u.status === 'installing') return `${icon('refresh', 'spin')} <span>Instalando actualización…</span>`;
    return `${icon('refresh')} <span>Buscar actualización · v${esc(ver)}</span>`;
  }
  function updateSidebarUpdateBtn() {
    const btn = $('#side-upd-btn');
    if (btn) btn.innerHTML = sideUpdInnerHtml();
  }
  function renderUpdateBar() {
    const root = $('#update-root');
    if (!root) return;
    const u = state.update || {};
    const lat = u.latest || null;
    const hidden = !!u.hidden;
    const dismissed = u.dismissed && lat && u.dismissed === lat.version;
    const show = !hidden && lat && (
      (u.status === 'available' && !dismissed) ||
      u.status === 'downloading' || u.status === 'ready' || u.status === 'installing' ||
      (u.status === 'error' && u.downloadTried)
    );
    if (!show) { root.innerHTML = ''; return; }
    const ver = esc(lat.version);
    const iconArt = `<span class="upd-art">${sysArt('skills')}</span>`;
    let body = '';
    if (u.status === 'available') {
      const notes = (u.latest.notes || '').split('\n').filter(Boolean).slice(0, 3).join(' · ');
      body = `${iconArt}
        <div class="upd-main">
          <div class="upd-kicker">${icon('bolt')} Actualización disponible</div>
          <div class="upd-title">Nueva versión <b>v${ver}</b></div>
          <div class="upd-sub">Tienes la v${esc(appVersionNow())}. Se descarga el instalador oficial y se instala solo; tus personajes y datos se conservan.</div>
          ${notes ? `<div class="upd-notes" title="${esc(u.latest.notes || '')}">${esc(notes)}</div>` : ''}
          <div class="upd-actions">
            <button class="btn primary small" data-action="update-download">${icon('refresh')} Actualizar ahora</button>
            <button class="btn ghost small" data-action="update-open-release">Novedades</button>
            <button class="btn ghost small" data-action="update-dismiss">Luego</button>
          </div>
        </div>
        <button class="upd-x" data-action="update-dismiss" title="Ocultar hasta la próxima versión">${icon('x')}</button>`;
    } else if (u.status === 'downloading') {
      const p = u.progress || { received: 0, total: 0, pct: 0, bps: 0 };
      const pct = p.pct != null ? Math.max(0, Math.min(100, Number(p.pct))) : null;
      const detail = pct != null
        ? `${fmt(pct, 1)} % · ${fmtBytes(p.received)}${p.total ? ' / ' + fmtBytes(p.total) : ''}${p.bps ? ' · ' + fmtBytes(p.bps) + '/s' : ''}`
        : `${fmtBytes(p.received)} descargados${p.bps ? ' · ' + fmtBytes(p.bps) + '/s' : ''}`;
      body = `${iconArt}
        <div class="upd-main">
          <div class="upd-kicker">${icon('refresh', 'spin')} Descargando actualización</div>
          <div class="upd-title">v${ver}</div>
          <div class="upd-progress"><span style="width:${pct != null ? pct.toFixed(1) : 35}%"></span></div>
          <div class="upd-sub num">${esc(detail)}</div>
        </div>`;
    } else if (u.status === 'ready') {
      body = `${iconArt}
        <div class="upd-main">
          <div class="upd-kicker">${icon('check')} Descarga completada</div>
          <div class="upd-title">v${ver} lista para instalar</div>
          <div class="upd-sub">Se cerrará la app, se instalará la nueva versión y se volverá a abrir automáticamente. Tus personajes y datos se conservan.</div>
          <div class="upd-actions">
            <button class="btn primary small" data-action="update-install">${icon('refresh')} Reiniciar e instalar</button>
            <button class="btn ghost small" data-action="update-dismiss">Más tarde</button>
          </div>
        </div>`;
    } else if (u.status === 'installing') {
      body = `${iconArt}
        <div class="upd-main">
          <div class="upd-kicker">${icon('refresh', 'spin')} Instalando</div>
          <div class="upd-title">Instalando v${ver}…</div>
          <div class="upd-sub">La aplicación se cerrará y se abrirá de nuevo con la nueva versión.</div>
        </div>`;
    } else {
      body = `${iconArt}
        <div class="upd-main">
          <div class="upd-kicker">${icon('alert')} Error al actualizar</div>
          <div class="upd-title">No se pudo descargar la v${ver}</div>
          <div class="upd-sub">${esc(u.error || 'Error de red')}</div>
          <div class="upd-actions">
            <button class="btn primary small" data-action="update-download">${icon('refresh')} Reintentar</button>
            <button class="btn ghost small" data-action="update-dismiss">Cerrar</button>
          </div>
        </div>`;
    }
    root.innerHTML = `<div class="upd-card ${esc(u.status)}">${body}</div>`;
  }
  function initUpdate() {
    state.update.dismissed = updDismissedGet();
    const du = window.desktopUpdate;
    if (du) {
      try { du.getState().then(st => updateApply(st)).catch(() => {}); } catch {}
      try { du.onState((st) => updateApply(st)); } catch {}
    } else {
      state.update.status = window.overlayAPI ? 'hidden' : 'web';
    }
    // Permite previsualizar estados en pruebas (evento propio; inofensivo en producción).
    window.addEventListener('aion2-update-preview', (ev) => { try { updateApply(ev.detail); } catch {} });
    renderUpdateBar();
  }
  function updateCheckAction() {
    const u = state.update;
    if (!window.desktopUpdate) { toast('La autoactualización solo está disponible en la app instalada de escritorio.', 'good'); return; }
    if (u.status === 'ready') { u.hidden = false; renderUpdateBar(); return; }
    if (u.status === 'available' && u.latest) { u.hidden = false; updDismissedSet(null); u.dismissed = null; renderUpdateBar(); return; }
    if (u.status === 'downloading' || u.status === 'installing' || u.status === 'checking') { u.hidden = false; renderUpdateBar(); return; }
    u.manual = true; u.hidden = false;
    updateSidebarUpdateBtn();
    try { window.desktopUpdate.check().then(st => updateApply(st, { manual: true })).catch(() => {}); } catch {}
  }
  function updateDownloadAction() {
    if (!window.desktopUpdate) return;
    const u = state.update; u.downloadTried = true; u.hidden = false;
    try { window.desktopUpdate.download().then(st => updateApply(st)).catch(() => {}); } catch {}
  }
  function updateInstallAction() {
    if (!window.desktopUpdate) return;
    try { window.desktopUpdate.install().then(st => updateApply(st)).catch(() => {}); } catch {}
  }
  function updateDismissAction() {
    const u = state.update;
    if (u.status === 'ready') { u.hidden = true; }
    else if (u.latest) { updDismissedSet(u.latest.version); u.dismissed = u.latest.version; }
    else u.hidden = true;
    renderUpdateBar(); updateSidebarUpdateBtn();
  }

  // ------------------------------------------------------------------ boot / data
  async function reloadCharacters() {
    const list = await api('/api/characters');
    state.chars = list.characters || [];
    state.hiddenChars = list.hidden || [];
    return list;
  }
  function makeJobProxy(initial, onTick) {
    state.job = initial || { status: 'running', stage: 'init', message: 'Iniciando…', done: 0, total: 0 };
    if (onTick) onTick(state.job);
  }
  async function waitForJob(jobId, onTick) {
    for (let i = 0; i < 900; i++) {
      const j = await api('/api/jobs?id=' + encodeURIComponent(jobId));
      state.job = j;
      if (onTick) onTick(j);
      if (j.status === 'done' || j.status === 'error') return j;
      await new Promise(r => setTimeout(r, 750));
    }
    throw new Error('El análisis está tardando demasiado. Inténtalo de nuevo en un momento.');
  }
  function updateJobUI() {
    if (state.loading && !state.data) { renderBoot(); return; }
    updateSidebarOnly();
    if (state.modal) renderModal();
  }
  function updateSidebarOnly() {
    const sidebar = $('#sidebar'); if (sidebar) setHtml(sidebar, renderSidebar());
    updateTopbar();
  }

  async function init() {
    initLive();
    initUpdate();
    const hashView = (location.hash || '').replace('#', '');
    if (VIEWS[hashView]) state.view = hashView;
    try {
      const list = await api('/api/characters');
      state.chars = list.characters || [];
      state.hiddenChars = list.hidden || [];
      const stored = storedCharKey();
      let chosen = (stored && state.chars.find(c => c.key === stored)) || state.chars.find(c => c.key === list.active) || state.chars[0];
      if (!chosen) {
        // Instalación nueva o lista vacía: pantalla de bienvenida para añadir el primer personaje
        // (o dejar que la captura lo detecte automáticamente al entrar en el juego).
        state.charKey = null; state.loading = false; state.error = null; state._bootDone = true;
        setupAutoRefresh();
        render();
        if (state.live && state.live.self) liveReconcileSelf(state.live.self);
        return;
      }
      state.charKey = chosen.key;
      persistCharKey(chosen.key);
      if (!chosen.built) {
        await startBuildForCharacter(chosen.key, chosen, { silentStart: true });
      } else {
        await loadOverview(false, true);
      }
      setupAutoRefresh();
      // comprobación silenciosa de cambios de equipo al arrancar (tras 3 s)
      setTimeout(() => { if (!document.hidden && !state.job && !state.modal && !state.refreshing) autoSync(); }, 3000);
      state._bootDone = true;
      if (state.live && state.live.self) liveReconcileSelf(state.live.self);
    } catch (e) {
      state.error = e.message;
      state.loading = false;
      render();
    }
  }

  async function loadOverview(refresh = false, initial = false) {
    const key = state.charKey;
    if (!key) return;
    // Sin reconstruir la interfaz: si ya hay datos en pantalla se quedan hasta recibir los nuevos
    // (antes se pintaba la pantalla de carga y luego todo de nuevo: doble parpadeo).
    if (!initial) { state.loading = true; if (!state.data) renderBoot(); }
    try {
      const data = await api(`/api/overview?character=${encodeURIComponent(key)}${refresh ? '&refresh=1' : ''}`);
      if (key !== state.charKey) return;
      state.data = data;
      state.error = null;
      state.gearOpen = new Set();
      state.pantheonOdy = null; // el CP/panteón puede haber cambiado: recargar OdyleLab al pintar
      // sincronizar resumen lateral
      const ch = state.chars.find(c => c.key === key);
      if (ch) { ch.combatPower = data.character.combatPower; ch.itemLevel = data.character.itemLevel; ch.gearScore = data.character.gearScore; ch.built = true; }
      await fetchPlan(true);
    } catch (e) {
      state.error = e.message;
      state.data = null;
    } finally {
      state.loading = false;
      render();
    }
  }

  async function fetchPlan(silent = false) {
    if (!state.charKey) return;
    if (!silent) { state.planLoading = true; state.planErr = null; if (state.view === 'mejoras') renderView(); }
    const key = state.charKey;
    const reqId = (state._planReq = (state._planReq || 0) + 1);
    try {
      const budget = Math.max(0, Math.floor(Number(state.budget) || 0));
      const inv = state.useInventory ? 1 : 0;
      const runes = state.upgrades.runes ? 1 : 0;
      const p = await api(`/api/plan?character=${encodeURIComponent(key)}&budget=${budget}&useInventory=${inv}&runes=${runes}`);
      if (reqId !== state._planReq || key !== state.charKey) return;
      state.plan = p;
      state.planErr = null;
    } catch (e) {
      if (reqId === state._planReq) { state.planErr = e.message; state.plan = null; }
    } finally {
      if (reqId === state._planReq) {
        state.planLoading = false;
        if (state.view === 'mejoras' && !silent) renderView();
      }
    }
  }

  async function switchCharacter(key, opts = {}) {
    const ch = state.chars.find(c => c.key === key);
    if (!ch) { if (!opts.fromStorage) toast('Personaje no encontrado en la lista', 'warn'); return; }
    if (key === state.charKey && state.data && !opts.force) return;
    state.charKey = key;
    if (!opts.fromStorage) persistCharKey(key);
    state.plan = null; state.planErr = null; state.gearOpen = new Set();
    state.pantheonOdy = null;
    if (!ch.built) { await startBuildForCharacter(key, ch); setupAutoRefresh(); return; }
    await loadOverview(false);
    setupAutoRefresh();
  }

  async function startBuildForCharacter(key, ch, opts = {}) {
    if (state.job && state.job.status === 'running') { toast('Ya hay un análisis en curso. Espera a que termine.', 'warn'); return; }
    state.charKey = key; persistCharKey(key);
    state.loading = true; state.data = null; state.error = null; state.gearOpen = new Set();
    state.job = { status: 'running', stage: 'init', message: 'Iniciando análisis de ' + (ch?.name || key) + '…', done: 0, total: 0 };
    render();
    try {
      const r = await api('/api/characters/build', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
      let final = null;
      if (r.job) {
        state.job = r.job; renderBoot();
        final = await waitForJob(r.job.id, () => updateJobUI());
        if (final.status === 'error') throw new Error(final.error || 'Error al analizar el personaje');
      }
      state.job = null;
      await reloadCharacters();
      await loadOverview(false, true);
      setupAutoRefresh();
      const done = state.chars.find(c => c.key === key);
      toast(`Análisis completado: ${done?.name || key}`, 'good');
    } catch (e) {
      state.job = null; state.loading = false; state.error = e.message; render();
      toast('No se pudo analizar el personaje: ' + e.message, 'warn');
    }
  }

  async function refresh(force = true) {
    if (state.refreshing) return;
    state.refreshing = true;
    updateSidebarOnly();
    try {
      const key = state.charKey;
      // `force`: al pulsar «Actualizar» se rehace el análisis aunque el equipo no haya cambiado de
      // nivel, para releer piedras de maná, líneas de alma y vinculación de cada pieza.
      const resp = await api('/api/update/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, force: !!force }) });
      if (resp.job) {
        toast(resp.forced ? 'Revisando equipo, piedras de maná y líneas de alma: reconstruyendo el análisis…' : 'Equipo cambiado: reconstruyendo el análisis…', 'good');
        state.job = resp.job;
        const final = await waitForJob(resp.job.id, () => updateSidebarOnly());
        if (final.status === 'error') throw new Error(final.error || 'Error al reconstruir el equipo');
        state.job = null;
        await reloadCharacters();
        await loadOverview(true);
        const c = state.data?.character;
        toast(`Equipo actualizado: ${c?.name || key} · ${fmt(c?.combatPower)} CP · IL ${fmt(c?.itemLevel)}`, 'good');
      } else {
        await loadOverview(true);
        toast(resp.needsBuild ? 'Personaje actualizado' : 'Al día: perfil y precios actualizados', 'good');
      }
      state.lastSyncAt = Date.now();
    } catch (e) {
      toast('No se pudo actualizar: ' + e.message, 'warn');
    } finally {
      state.job = null; state.refreshing = false;
      updateSidebarOnly();
    }
  }

  function setupAutoRefresh() {
    if (state._autoTimer) clearInterval(state._autoTimer);
    state._autoTimer = setInterval(() => {
      if (document.hidden || state.refreshing || state.loading || state.job || state.modal) return;
      autoSync();
    }, 5 * 60 * 1000);
  }

  async function autoSync() {
    const key = state.charKey; if (!key) return;
    try {
      const resp = await api('/api/update/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
      if (resp.job) {
        const final = await waitForJob(resp.job.id, () => { updateSidebarOnly(); if (state.modal) renderModal(); });
        state.job = null;
        if (final.status === 'error') return;
        await reloadCharacters();
        if (key === state.charKey) await loadOverview(true);
        const c = state.data?.character;
        if (c) toast(`Equipo actualizado automáticamente: ${c.name} · ${fmt(c.combatPower)} CP`, 'good');
      } else if (key === state.charKey && state.data) {
        const fresh = await api(`/api/overview?character=${encodeURIComponent(key)}`);
        if (key !== state.charKey) return;
        state.data = fresh;
        if (!(state.view === 'equipo' && state.gearOpen.size) && !state.modal) renderView(); else updateSidebarOnly();
      }
      state.lastSyncAt = Date.now();
    } catch (e) { /* silencioso: se reintenta en el siguiente ciclo */ }
  }

  // ------------------------------------------------------------------ shared render bits
  function itemIcon(item, size = '') {
    const initial = esc((item.name || '?').trim().slice(0, 1).toUpperCase());
    return `<span class="item-icon ${size} g-${esc(item.grade || 'Common')}"><span class="fallback">${initial}</span>${item.icon ? `<img src="${esc(item.icon)}" alt="" loading="lazy">` : ''}</span>`;
  }
  // ------------------------------------------------------------------ visual: iconos de juego + arte de sistemas
  const PLAYNC_BASE = 'https://assets.playnccdn.com/static-aion2-gamedata/resources/';
  function playncUrl(p) {
    const s = String(p || ''); if (!s) return null;
    if (/^https?:/i.test(s)) return s;
    const tail = s.split('/').pop().split('.')[0];
    return tail ? PLAYNC_BASE + tail + '.png' : null;
  }
  // Icono de juego cuadrado con marco de rareza (estilo kisk / daevaos).
  function gicon(src, name, grade = '', cls = '') {
    const initial = esc(String(name || '?').trim().slice(0, 1).toUpperCase());
    return `<span class="gicon ${cls}${grade ? ' g-' + esc(grade) : ''}"><span class="gicon-fb">${initial}</span>${src ? `<img src="${esc(src)}" alt="">` : ''}</span>`;
  }
  const SYS_META = {
    skills: { hue: '#f2b84b', hue2: '#ff7a3d', label: 'Habilidades', sub: 'Activas, pasivas y estigmas', tag: 'Progresión' },
    souladd: { hue: '#3fd392', hue2: '#10a3a3', label: 'Soul Add', sub: 'Añadir línea de alma', tag: 'Equipo' },
    soulroll: { hue: '#5aa9ff', hue2: '#7c6bff', label: 'Rolear alma', sub: 'Sync / Reset de líneas', tag: 'Equipo' },
    soul: { hue: '#2fd6a8', hue2: '#5aa9ff', label: 'Líneas de alma', sub: 'Soul Add · Qué rolear', tag: 'Equipo' },
    manastones: { hue: '#b48bff', hue2: '#ff6bd6', label: 'Piedras de maná', sub: 'Maná y piedras sagradas', tag: 'Equipo' },
    genus: { hue: '#8ee06a', hue2: '#1fa97a', label: 'Genus Insight', sub: 'Análisis de mascotas', tag: 'Progresión' },
    mascotas: { hue: '#ff9f43', hue2: '#ff5d73', label: 'Mascotas', sub: 'Colección y niveles', tag: 'Progresión' },
    arcanas: { hue: '#e879f9', hue2: '#8b5cf6', label: 'Arcanas', sub: 'Cartas y conjuntos', tag: 'Progresión' },
    daevanion: { hue: '#5aa9ff', hue2: '#38bdf8', label: 'Daevanion', sub: 'Tableros y nodos', tag: 'Progresión' },
    titulos: { hue: '#ffd67d', hue2: '#e08a2e', label: 'Títulos', sub: 'Equipados y colección', tag: 'Progresión' },
    alas: { hue: '#7dd3fc', hue2: '#818cf8', label: 'Alas', sub: 'Equipadas y colección', tag: 'Progresión' },
    panteon: { hue: '#f6c453', hue2: '#c2703a', label: 'Panteón', sub: 'Estatuas, colosos y cuadros', tag: 'Progresión' },
    pvp: { hue: '#ff6b6b', hue2: '#a21caf', label: 'PvP Abismo', sub: 'Potencial PvP', tag: 'PvP' },
    monolitos: { hue: '#5eead4', hue2: '#3b82f6', label: 'Monolitos', sub: 'Tokens y trazas', tag: 'Progresión' },
    skins: { hue: '#f9a8d4', hue2: '#c084fc', label: 'Apariencias', sub: 'Colección del Closet', tag: 'Colección' },
  };
  // Ilustraciones vectoriales propias para cada sistema (sin depender de red; se ven siempre).
  let _artSeq = 0;
  function sysArt(id, cls = '') {
    const u = 'sa' + (++_artSeq);
    const f = SYS_ART[id] || SYS_ART.generic;
    return `<svg class="sys-art ${cls}" viewBox="0 0 96 96" aria-hidden="true">${f(u)}</svg>`;
  }
  const SYS_ART = {
    skills: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#f2b84b" stop-opacity=".5"/><stop offset="1" stop-color="#f2b84b" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#f2a23a"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(255,214,125,.28)" stroke-dasharray="2 7"/>
      <g fill="none" stroke="#ffd67d" stroke-linecap="round" opacity=".65"><path d="M48 8v8M85 30l-7 4M85 66l-7-4M48 80v8M17 66l7-4M17 30l7 4" stroke-width="2.2"/></g>
      <g stroke-linejoin="round"><path d="M24 68 62 26l10-9 2 2-5 12-37 42-8 4Z" fill="url(#${u}a)" stroke="#ffe9b0" stroke-width="1.4"/><path d="M24 28 62 70l10 9 2-2-5-12-37-42-8-4Z" fill="#2b1c05" stroke="#ffd67d" stroke-width="1.6"/><path d="M31 62 56 35" stroke="#fff3c4" stroke-width="1.4" opacity=".8"/><path d="M31 34 56 61" stroke="#ffd67d" stroke-width="1.2" opacity=".55"/></g>
      <path d="M48 37l3.2 6.5 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1Z" fill="#ffd67d" stroke="#1c1403" stroke-width="1.4"/>`,
    soul: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#2fd6a8" stop-opacity=".48"/><stop offset="1" stop-color="#2fd6a8" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8fff0"/><stop offset="1" stop-color="#10b981"/></linearGradient><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset="1" stop-color="#6b6bff"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(47,214,168,.3)" stroke-dasharray="2 7"/>
      <path d="M20 48a28 28 0 0 1 47-20" fill="none" stroke="url(#${u}b)" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M76 48a28 28 0 0 1-47 20" fill="none" stroke="url(#${u}b)" stroke-width="4.2" stroke-linecap="round" opacity=".9"/>
      <path d="M65 17l3 13-12-5Z" fill="#bfe0ff"/><path d="M31 79l-3-13 12 5Z" fill="#a5b4ff"/>
      <path d="M48 28 62 36v22L48 68 34 56V36Z" fill="#0b1b22" stroke="url(#${u}a)" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M48 39v20M38 49h20" stroke="url(#${u}a)" stroke-width="5.2" stroke-linecap="round"/>
      <g fill="#fff"><circle cx="72" cy="72" r="1.8" opacity=".7"/><circle cx="22" cy="26" r="1.6" opacity=".65"/></g>`,
    souladd: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#3fd392" stop-opacity=".45"/><stop offset="1" stop-color="#3fd392" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8ffe0"/><stop offset="1" stop-color="#0e9f7a"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(63,211,146,.3)" stroke-dasharray="2 7"/>
      <path d="M48 14 74 29v34L48 82 22 63V29Z" fill="#0c1f1b" stroke="url(#${u}a)" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M48 22 67 33v26L48 73 29 59V33Z" fill="none" stroke="rgba(63,211,146,.35)" stroke-width="1.2"/>
      <path d="M48 33v30M33 48h30" stroke="url(#${u}a)" stroke-width="7" stroke-linecap="round"/>
      <circle cx="48" cy="48" r="4" fill="#eafff6"/>
      <g fill="#b8ffe0"><path d="M70 18l1.8 4.2L76 24l-4.2 1.8L70 30l-1.8-4.2L64 24l4.2-1.8Z"/><circle cx="23" cy="66" r="2.2" opacity=".8"/><circle cx="75" cy="67" r="1.6" opacity=".7"/></g>`,
    soulroll: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#5aa9ff" stop-opacity=".45"/><stop offset="1" stop-color="#5aa9ff" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset="1" stop-color="#6b6bff"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/>
      <path d="M18 48a30 30 0 0 1 51-21" fill="none" stroke="url(#${u}a)" stroke-width="5" stroke-linecap="round"/>
      <path d="M78 48a30 30 0 0 1-51 21" fill="none" stroke="#7c6bff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
      <path d="M70 17l2 14-13-5Z" fill="#bfe0ff"/><path d="M26 79l-2-14 13 5Z" fill="#a5b4ff"/>
      <rect x="33" y="33" width="30" height="30" rx="7" fill="#0e1629" stroke="#5aa9ff" stroke-width="2.4"/>
      <g fill="#bfe0ff"><circle cx="41" cy="41" r="2.4"/><circle cx="55" cy="55" r="2.4"/><circle cx="48" cy="48" r="2.4"/><circle cx="55" cy="41" r="1.6" opacity=".65"/><circle cx="41" cy="55" r="1.6" opacity=".65"/></g>`,
    manastones: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#b48bff" stop-opacity=".5"/><stop offset="1" stop-color="#b48bff" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5d0fe"/><stop offset="1" stop-color="#a855f7"/></linearGradient><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(232,121,249,.28)" stroke-dasharray="2 7"/>
      <path d="M48 12 68 30 62 62 48 84 34 62 28 30Z" fill="#160d2b" stroke="#b48bff" stroke-width="1.6" opacity=".9"/>
      <g stroke-linejoin="round"><path d="M30 44 38 30l10 10-6 14Z" fill="url(#${u}a)" stroke="#fbe8ff" stroke-width="1.2"/><path d="M52 28 68 36l-2 16-14 4-6-12Z" fill="url(#${u}b)" stroke="#ffe4f5" stroke-width="1.2"/><path d="M38 56l12 2 8-4 2 14-10 8-12-6Z" fill="#7dd3fc" stroke="#e0f7ff" stroke-width="1.2"/></g>
      <g stroke="rgba(255,255,255,.75)" stroke-width="1.2" stroke-linecap="round"><path d="M33 42l5-8M56 32l8 4M44 62l6 1"/></g>
      <g fill="#fff"><path d="M74 20l1.4 3.2L79 24.5l-3.6 1.4L74 29l-1.4-3.1L69 24.5l3.6-1.3Z" opacity=".9"/><circle cx="22" cy="58" r="1.8" opacity=".7"/><circle cx="72" cy="72" r="1.6" opacity=".6"/></g>`,
    genus: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#8ee06a" stop-opacity=".42"/><stop offset="1" stop-color="#8ee06a" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecfccb"/><stop offset="1" stop-color="#22c55e"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(142,224,106,.3)" stroke-dasharray="2 7"/>
      <g stroke="#8ee06a" stroke-width="1.4" opacity=".6"><path d="M31 63 20 44M31 63 40 78M31 63 48 55M48 55 64 68M48 55 68 42M48 55 50 34M50 34 33 26M50 34 68 24"/></g>
      <g fill="url(#${u}a)"><ellipse cx="31" cy="63" rx="11" ry="9.5"/><ellipse cx="43" cy="45" rx="5.6" ry="6.4"/><ellipse cx="51" cy="37" rx="5.8" ry="6.8"/><ellipse cx="59" cy="44" rx="5.8" ry="6.6"/><ellipse cx="65" cy="55" rx="5.4" ry="6"/><ellipse cx="58" cy="63" rx="5.6" ry="6.2"/></g>
      <circle cx="20" cy="44" r="2.6" fill="#ecfccb"/><circle cx="40" cy="78" r="2.6" fill="#ecfccb"/><circle cx="64" cy="68" r="2.6" fill="#ecfccb"/><circle cx="68" cy="42" r="2.6" fill="#ecfccb"/><circle cx="33" cy="26" r="2.6" fill="#ecfccb"/><circle cx="68" cy="24" r="2.6" fill="#ecfccb"/>`,
    mascotas: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#ff9f43" stop-opacity=".45"/><stop offset="1" stop-color="#ff9f43" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe8c2"/><stop offset="1" stop-color="#ff7a59"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(255,159,67,.3)" stroke-dasharray="2 7"/>
      <path d="M27 48a21 21 0 1 1 42 0 21 21 0 0 1-42 0Z" fill="none" stroke="url(#${u}a)" stroke-width="4"/>
      <g fill="url(#${u}a)"><ellipse cx="48" cy="55" rx="12" ry="10"/><ellipse cx="33" cy="43" rx="5" ry="6.4" transform="rotate(-20 33 43)"/><ellipse cx="42" cy="35" rx="5" ry="6.6"/><ellipse cx="54" cy="35" rx="5" ry="6.6"/><ellipse cx="63" cy="43" rx="5" ry="6.4" transform="rotate(20 63 43)"/></g>
      <circle cx="48" cy="80" r="6" fill="#1c0f05" stroke="#ffe8c2" stroke-width="2"/><path d="M48 77.2c-1.6-2.6-5.2-1.2-4.2 1.4.8 2 4.2 4.4 4.2 4.4s3.4-2.4 4.2-4.4c1-2.6-2.6-4-4.2-1.4Z" fill="#ff9f43"/>`,
    arcanas: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#e879f9" stop-opacity=".48"/><stop offset="1" stop-color="#e879f9" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe8ff"/><stop offset="1" stop-color="#a855f7"/></linearGradient><linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8"/><stop offset="1" stop-color="#c084fc"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(232,121,249,.3)" stroke-dasharray="2 7"/>
      <g stroke-width="1.6" stroke-linejoin="round"><g transform="rotate(-18 48 52)"><rect x="22" y="24" width="26" height="42" rx="4" fill="#1b0f2e" stroke="#a855f7"/><path d="M35 34l3 6 6.6.8-4.8 4.6 1.2 6.6L35 49l-6 3 1.2-6.6L25.4 41 32 40Z" fill="url(#${u}a)" stroke="none"/></g>
      <g transform="rotate(18 48 52)"><rect x="48" y="24" width="26" height="42" rx="4" fill="#1b0f2e" stroke="#c084fc"/><path d="M61 42c6-4 9 3 4 6-3 2-8 1-8 1s1-4 4-7Z" fill="url(#${u}b)" stroke="none"/></g>
      <rect x="35" y="22" width="26" height="46" rx="4" fill="#241238" stroke="url(#${u}a)" stroke-width="2.2"/><circle cx="48" cy="37" r="5.5" fill="none" stroke="#ffd67d" stroke-width="2"/><path d="M48 46v12M43 52h10" stroke="#ffd67d" stroke-width="2.2" stroke-linecap="round"/></g>
      <g fill="#fff"><circle cx="76" cy="18" r="1.8" opacity=".8"/><circle cx="20" cy="28" r="1.4" opacity=".7"/><path d="M74 68l1.5 3.4 3.5 1.4-3.5 1.4L74 78l-1.5-3.4L69 73.2l3.5-1.4Z" opacity=".85"/></g>`,
    daevanion: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#5aa9ff" stop-opacity=".45"/><stop offset="1" stop-color="#5aa9ff" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(90,169,255,.3)" stroke-dasharray="2 7"/>
      <g stroke="#5aa9ff" stroke-width="2" opacity=".75" stroke-linecap="round"><path d="M48 52 26 34M48 52 70 32M48 52 30 70M48 52 68 68M48 52 48 20M26 34 14 22M70 32 82 20M30 70 18 82M68 68 80 80"/></g>
      <g fill="#0e1930" stroke="url(#${u}a)" stroke-width="2.2"><circle cx="48" cy="52" r="9"/><circle cx="26" cy="34" r="6"/><circle cx="70" cy="32" r="6"/><circle cx="30" cy="70" r="6"/><circle cx="68" cy="68" r="6"/><circle cx="48" cy="20" r="5"/></g>
      <circle cx="48" cy="52" r="3.4" fill="#dbeafe"/><circle cx="26" cy="34" r="2" fill="#38bdf8"/><circle cx="70" cy="32" r="2" fill="#38bdf8"/><circle cx="30" cy="70" r="2" fill="#38bdf8"/><circle cx="68" cy="68" r="2" fill="#38bdf8"/>
      <g fill="#bfdbfe"><circle cx="14" cy="22" r="2.4"/><circle cx="82" cy="20" r="2.4"/><circle cx="18" cy="82" r="2.4"/><circle cx="80" cy="80" r="2.4"/></g>`,
    titulos: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#ffd67d" stop-opacity=".5"/><stop offset="1" stop-color="#ffd67d" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#e0902a"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(255,214,125,.32)" stroke-dasharray="2 7"/>
      <path d="M24 36 30 60l12-10 6 12 6-12 12 10 6-24-16 8-8-16-8 16Z" fill="url(#${u}a)" stroke="#fff3c4" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="27" y="60" width="42" height="6" rx="3" fill="#1c1403" stroke="#ffd67d" stroke-width="1.6"/>
      <g fill="#fff3c4"><circle cx="24" cy="36" r="3"/><circle cx="48" cy="26" r="3.4"/><circle cx="72" cy="36" r="3"/><circle cx="48" cy="54" r="2.2"/></g>
      <path d="M36 72l-6 14 12-5 6 7 6-7 12 5-6-14Z" fill="#7c2d12" stroke="#ffd67d" stroke-width="1.4" stroke-linejoin="round" opacity=".95"/>`,
    alas: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".45"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#818cf8"/></linearGradient><linearGradient id="${u}b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(125,211,252,.32)" stroke-dasharray="2 7"/>
      <path d="M46 54C36 32 22 24 10 26c4 12 10 22 22 30-8 0-15 2-19 6 8 5 20 7 33 2Z" fill="url(#${u}a)" stroke="#e0f2fe" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M50 54c10-22 24-30 36-28-4 12-10 22-22 30 8 0 15 2 19 6-8 5-20 7-33 2Z" fill="url(#${u}b)" stroke="#e0f2fe" stroke-width="1.4" stroke-linejoin="round"/>
      <g stroke="rgba(255,255,255,.55)" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M19 33c8 5 14 12 20 21M16 41c7 4 13 10 18 16M77 33c-8 5-14 12-20 21M80 41c-7 4-13 10-18 16"/></g>
      <path d="M48 42l5 9-5 9-5-9Z" fill="#fff" stroke="#93c5fd" stroke-width="1.4"/><circle cx="48" cy="51" r="2.4" fill="#38bdf8"/>`,
    panteon: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#f6c453" stop-opacity=".5"/><stop offset="1" stop-color="#f6c453" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset="1" stop-color="#d98a3d"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(246,196,83,.32)" stroke-dasharray="2 7"/>
      <path d="M16 38 48 16l32 22Z" fill="url(#${u}a)" stroke="#fff0c2" stroke-width="1.5" stroke-linejoin="round"/><path d="M26 36 48 22l22 14" fill="none" stroke="#8a4b16" stroke-width="1.2" opacity=".55"/>
      <g fill="url(#${u}a)" stroke="#fff0c2" stroke-width="1.1"><rect x="23" y="40" width="8" height="30" rx="2"/><rect x="37" y="40" width="8" height="30" rx="2"/><rect x="51" y="40" width="8" height="30" rx="2"/><rect x="65" y="40" width="8" height="30" rx="2"/></g>
      <rect x="16" y="70" width="64" height="7" rx="2.5" fill="#2a1607" stroke="#f6c453" stroke-width="1.5"/><rect x="11" y="79" width="74" height="6" rx="2.5" fill="#1c0f05" stroke="#b97832" stroke-width="1.2"/>
      <path d="M48 8l2.4 5 5.4.8-4 3.8.9 5.4-4.7-2.6-4.7 2.6.9-5.4-4-3.8 5.4-.8Z" fill="#fff3c4" stroke="#e0902a" stroke-width="1"/>`,
    pvp: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#ff6b6b" stop-opacity=".5"/><stop offset="1" stop-color="#ff6b6b" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd7d7"/><stop offset="1" stop-color="#ef4444"/></linearGradient><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d5ff"/><stop offset="1" stop-color="#9333ea"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/>
      <path d="M48 14 74 24v20c0 16-11 27-26 34-15-7-26-18-26-34V24Z" fill="#1f0b14" stroke="url(#${u}a)" stroke-width="2.6"/>
      <path d="M25 33 60 70l9 8 2-2-6-11-35-37-7-3Z" fill="url(#${u}a)" stroke="#ffe4e4" stroke-width="1.3" stroke-linejoin="round"/><path d="M71 33 36 70l-9 8-2-2 6-11 35-37 7-3Z" fill="url(#${u}b)" stroke="#f3e8ff" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="48" cy="50" r="5" fill="#fff1f2" stroke="#be123c" stroke-width="1.6"/>`,
    monolitos: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#5eead4" stop-opacity=".45"/><stop offset="1" stop-color="#5eead4" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ccfbf1"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(94,234,212,.3)" stroke-dasharray="2 7"/>
      <path d="M48 10 64 32v42H32V32Z" fill="#0d1b24" stroke="url(#${u}a)" stroke-width="2.4" stroke-linejoin="round"/>
      <g stroke="#5eead4" stroke-width="2" stroke-linecap="round" opacity=".9"><path d="M48 24v6M40 40l4-2M52 46l4-2M41 56l4 2M52 64l3 2"/></g>
      <ellipse cx="48" cy="78" rx="26" ry="6" fill="none" stroke="rgba(94,234,212,.5)" stroke-width="1.6"/><ellipse cx="48" cy="78" rx="36" ry="10" fill="none" stroke="rgba(94,234,212,.2)" stroke-width="1.2"/>
      <circle cx="48" cy="30" r="2.6" fill="#ccfbf1"/>`,
    skins: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#f9a8d4" stop-opacity=".45"/><stop offset="1" stop-color="#f9a8d4" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fce7f3"/><stop offset="1" stop-color="#c084fc"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="39" fill="none" stroke="rgba(249,168,212,.32)" stroke-dasharray="2 7"/>
      <ellipse cx="48" cy="48" rx="19" ry="28" fill="#1b1026" stroke="url(#${u}a)" stroke-width="3"/>
      <ellipse cx="48" cy="48" rx="13" ry="22" fill="#2a1838" stroke="rgba(249,168,212,.4)" stroke-width="1.2"/>
      <path d="M33 76l15 6 15-6" fill="none" stroke="#f9a8d4" stroke-width="2.4" stroke-linecap="round"/>
      <g fill="#fff"><path d="M68 18l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2Z"/><path d="M24 26l1.4 3.2 3.2 1.4-3.2 1.4L24 35l-1.4-3-3.2-1.4 3.2-1.4Z" opacity=".85"/><circle cx="72" cy="62" r="2" opacity=".8"/></g>
      <path d="M43 50c2-8 8-12 10-12s6 4 4 10c-1.6 4-6 8-10 10Z" fill="url(#${u}a)" opacity=".9"/>`,
    generic: (u) => `<circle cx="48" cy="48" r="44" fill="rgba(255,255,255,.05)"/><path d="M48 16l26 15v34L48 80 22 65V31Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M48 36l3.4 7 7.6 1-5.6 5.4 1.4 7.6L48 53.4 41.2 57l1.4-7.6L37 44l7.6-1Z" fill="currentColor"/>`,
    farmcp: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#3fd392" stop-opacity=".5"/><stop offset="1" stop-color="#3fd392" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d1fae5"/><stop offset="1" stop-color="#10b981"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/><circle cx="48" cy="48" r="36" fill="none" stroke="url(#${u}a)" stroke-width="4" stroke-dasharray="42 14" stroke-linecap="round"/>
      <circle cx="48" cy="48" r="24" fill="#07130f" stroke="rgba(63,211,146,.45)" stroke-width="1.5"/><path d="M48 58V38M38 47l10-10 10 10" fill="none" stroke="url(#${u}a)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="#d1fae5"><circle cx="48" cy="12" r="2.4"/><circle cx="84" cy="48" r="2.4"/><circle cx="48" cy="84" r="2.4"/><circle cx="12" cy="48" r="2.4"/></g>`,
    farmkinah: (u) => `<defs><radialGradient id="${u}g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#f2b84b" stop-opacity=".5"/><stop offset="1" stop-color="#f2b84b" stop-opacity="0"/></radialGradient><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#d98a1e"/></linearGradient></defs>
      <circle cx="48" cy="48" r="44" fill="url(#${u}g)"/>
      <g stroke="url(#${u}a)" stroke-width="3" fill="#1d1304"><ellipse cx="48" cy="64" rx="24" ry="9"/><ellipse cx="48" cy="52" rx="24" ry="9"/><ellipse cx="48" cy="40" rx="24" ry="9"/></g>
      <ellipse cx="48" cy="40" rx="24" ry="9" fill="#2a1c06" stroke="url(#${u}a)" stroke-width="3"/><path d="M48 34v12M43 38h8a3 3 0 0 1 0 6h-6" fill="none" stroke="url(#${u}a)" stroke-width="2.6" stroke-linecap="round"/>
      <g fill="#fff3c4"><path d="M70 16l1.8 4.2L76 22l-4.2 1.8L70 28l-1.8-4.2L64 22l4.2-1.8Z"/><circle cx="24" cy="22" r="2" opacity=".8"/></g>`,
  };
  function sysMetaOf(s) { return SYS_META[s.id] || { hue: '#8fa1bd', hue2: '#5b6b85', label: s.short || s.name, sub: s.category || '', tag: 'Sistema' }; }
  function vbar(pct, cls = '') {
    const w = Math.max(0, Math.min(100, Number(pct) || 0));
    return `<span class="vbar ${cls}"><i style="width:${w.toFixed(1)}%"></i></span>`;
  }
  function diffText(label, text) { return `<div class="diff-line"><span>${esc(label)}</span><span>${esc(text)}</span></div>`; }
  // Icono visual para una acción de "Qué hacer ahora": foto de la pieza/habilidad del juego o arte del sistema.
  function actionVisualHtml(x, d) {
    const t = String(x.title || ''); const tl = t.toLowerCase();
    const gear = d.gear || [];
    // Acciones de líneas de alma: la pieza va en itemName/slot (no hace falta adivinar por el título).
    if (x.kind === 'soul-reroll' || x.kind === 'soul-add') {
      const g = (x.itemName && gear.find(g => g && String(g.name || '').toLowerCase() === String(x.itemName).toLowerCase())) || (x.slot != null && gear.find(g => g && Number(g.slot) === Number(x.slot)));
      if (g && g.icon) return gicon(g.icon, g.name, g.grade, 'md');
      if (x.icon) return gicon(x.icon, x.itemName || x.slotLabel || 'Alma', x.grade || '', 'md');
    }
    const paren = /\(([^)]+)\)/.exec(t);
    for (const nm of [paren && paren[1], t]) {
      const n = String(nm || '').toLowerCase(); if (!n) continue;
      const g = gear.find(g => g && g.name && (n.includes(String(g.name).toLowerCase()) || String(g.name).toLowerCase().includes(n)));
      if (g && g.icon) return gicon(g.icon, g.name, g.grade, 'md');
    }
    const skillsS = ((d.systems && d.systems.systems) || []).find(s => s.id === 'skills');
    const srow = (((skillsS || {}).meta || {}).rows || []).find(r => r.icon && r.name && tl.includes(String(r.name).toLowerCase()));
    if (srow) return gicon(playncUrl(srow.icon), srow.name, srow.type === 'stigma' ? 'Unique' : (srow.type === 'passive' ? 'Rare' : 'Legend'), 'md');
    const board = ((d.character && d.character.daevanionBoards) || []).find(b => b.name && tl.startsWith(String(b.name).toLowerCase() + ' '));
    if (board && board.icon) return gicon(playncUrl(board.icon), board.name, 'Legend', 'md');
    if (x.kind === 'genus-bis') {
      const gen = ((d.systems && d.systems.systems) || []).find(s => s.id === 'genus');
      const famMap = { 'naturaleza': 'nature', 'intelecto': 'intellect', 'feral': 'feral', 'transformación': 'trans', 'especial': 'special' };
      for (const [es, key] of Object.entries(famMap)) if (tl.includes(es) && gen && gen.meta && gen.meta.familyIcons && gen.meta.familyIcons[key]) return gicon(gen.meta.familyIcons[key], es, 'Legend', 'md');
      return `<span class="wn-imp-art">${sysArt('genus')}</span>`;
    }
    if (x.kind === 'pantheon') return `<span class="wn-imp-art">${sysArt('panteon')}</span>`;
    const sid = x.systemId || (x.kind === 'soul-reroll' ? 'soulroll' : x.kind === 'soul-add' ? 'souladd' : x.kind === 'arcana-set' || x.kind === 'arcana-level' ? 'arcanas' : x.kind === 'daevanion' ? 'daevanion' : '');
    return `<span class="wn-imp-art">${sysArt(SYS_META[sid] ? sid : 'skills')}</span>`;
  }
  function statusChip() {
    const src = state.data?.character?.sources?.profile || '';
    const live = src.startsWith('live');
    return `<span class="chip ${live ? 'green' : 'gold'}" title="Origen del perfil: ${esc(src)}">${live ? 'Perfil en vivo' : 'Datos guardados'}</span>`;
  }
  function jobProgressPct(job) {
    if (!job) return 0;
    if (job.total) return Math.min(100, Math.round((job.done / job.total) * 100));
    return job.stage === 'equipment' ? 15 : job.stage === 'profile' ? 5 : 3;
  }
  function jobBoxHtml(job) {
    if (!job || job.status !== 'running') return '';
    const pct = jobProgressPct(job);
    return `<div class="job-box">
      <div class="job-top">${icon('refresh', 'spin')}<span>${esc(job.message || 'Analizando…')}</span></div>
      <div class="job-bar"><span style="width:${pct}%"></span></div>
      <div class="job-sub">${job.total ? `${fmt(job.done)} / ${fmt(job.total)} piezas` : 'Consultando API oficial…'}</div>
    </div>`;
  }
  function renderSidebar() {
    const d = state.data;
    const chars = state.chars.map(c => {
      const active = c.key === state.charKey;
      const badge = c.isMain ? '<span class="char-main-badge">MAIN</span>' : (c.custom ? '<span class="char-src-badge nc">NC</span>' : (!c.built ? '<span class="char-src-badge pending">NUEVO</span>' : ''));
      const meta = `${esc(classEs(c.classId, c.className))} · Nv. ${esc(c.level)}${!c.built ? ' · clic para analizar' : ''}`;
      const cp = !c.built
        ? `<span class="char-cp num muted">—<small>${c.custom ? 'Importado' : 'Sin analizar'}</small></span>`
        : `<span class="char-cp num">${fmtK(c.combatPower)}<small>IL ${fmt(c.itemLevel)}</small></span>`;
      return `<button class="char-item ${active ? 'active' : ''}" data-action="char" data-key="${esc(c.key)}" title="Cambiar a ${esc(c.name)}">
        <span class="char-avatar">${c.profileImage ? `<img src="${esc(c.profileImage)}" alt="">` : esc(c.name.slice(0, 1))}</span>
        <span class="char-main">
          <span class="char-name">${esc(c.name)} ${badge}</span>
          <span class="char-meta">${meta}</span>
        </span>
        ${cp}
      </button>`;
    }).join('');
    const nav = NAV.map(n => {
      const active = n.id === state.view;
      let badge = '';
      if (n.id === 'mejoras' && d) badge = `<span class="nav-badge">${d.upgrades.next.length}</span>`;
      if (n.id === 'contenido' && d) { const p = d.content.checklist.pending.filter(t => t.guided).length; if (p) badge = `<span class="nav-badge">${p}</span>`; }
      if (n.id === 'vivo') { const a = state.live?.party?.applicants?.length || 0; badge = `<span class="nav-badge live" id="nav-live-badge" style="${a ? '' : 'display:none'}">${a || ''}</span>`; }
      return `<button class="nav-item ${active ? 'active' : ''}" data-action="nav" data-view="${n.id}">${icon(n.icon)}<span>${n.label}</span>${badge}</button>`;
    }).join('');
    const live = (d?.character?.sources?.profile || '').startsWith('live');
    const customName = d?.character?.custom ? 'API oficial NC' : 'API oficial NC + captura';
    return `
      <div class="brand">
        <div class="brand-logo">A2</div>
        <div data-i18n-skip><div class="brand-name">Aion 2 <span>Planner</span></div><div class="brand-sub">Overlay · Global</div></div>
      </div>
      <div class="side-head">
        <div class="side-section-title">Personajes</div>
        <button class="side-add" data-action="open-add" title="Buscar, añadir o quitar personajes">${icon('plus')} Añadir / quitar</button>
      </div>
      <div class="char-list">${chars}</div>
      <div class="side-section-title">Navegación</div>
      <nav class="nav">${nav}</nav>
      <div class="sidebar-foot">
        ${jobBoxHtml(state.job)}
        <button class="btn primary" data-action="refresh" ${(state.refreshing || !state.charKey) ? 'disabled' : ''}>${icon('refresh', state.refreshing ? 'spin' : '')} ${state.refreshing ? 'Actualizando…' : 'Actualizar equipo y datos'}</button>
        <div class="side-lang" data-i18n-skip title="Idioma / Language">
          <span class="side-lang-ico">${icon('globe')}</span>
          <select id="lang-select" class="side-lang-sel" aria-label="Idioma / Language">
            ${(window.A2I18n ? window.A2I18n.languages : [{ code: 'es', label: 'Español' }]).map(l => `<option value="${esc(l.code)}" ${l.code === (window.A2I18n ? window.A2I18n.lang : 'es') ? 'selected' : ''}>${esc(l.label)}</option>`).join('')}
          </select>
        </div>
        <div class="side-status"><span class="dot ${live ? '' : 'seed'}"></span><span>${live ? 'Perfil NC en vivo · captura propia (sin Questlog). Auto-actualización cada 5 min.' : 'Datos guardados · pulsa actualizar.'} ${state.lastSyncAt ? 'Última comprobación: ' + fmtAgo(state.lastSyncAt) + '.' : ''}</span></div>
        <button class="side-upd" id="side-upd-btn" data-action="update-check" title="Buscar una versión nueva de Aion 2 Planner en GitHub Releases">${sideUpdInnerHtml()}</button>
      </div>`;
  }
  function updateTopbar() {
    const meta = VIEWS[state.view] || VIEWS.resumen;
    const el = $('#page-kicker'); if (el) setHtml(el, `${icon('star')} ${esc(meta.sub)}`);
    const ti = $('#page-title'); if (ti) setHtml(ti, esc(meta.title));
    const st = $('#topbar-status'); if (st) setHtml(st, statusChip());
    const btn = $('#topbar-refresh'); if (btn) {
      const dis = !!(state.refreshing || !state.charKey);
      if (btn.disabled !== dis) btn.disabled = dis;
      setHtml(btn, `${icon('refresh', state.refreshing ? 'spin' : '')} <span>${state.refreshing ? 'Actualizando…' : 'Actualizar'}</span>`);
    }
    document.querySelectorAll('.nav-item').forEach(n => {
      const act = n.dataset.view === state.view;
      if (n.classList.contains('active') !== act) n.classList.toggle('active', act);
    });
    updateHudQuick(true);
  }
  function renderBoot() {
    const app = $('#app'); const job = state.job;
    const prog = job ? jobProgressPct(job) : 0;
    const html = `<div class="boot-screen"><div class="boot-logo">A2</div><div class="boot-title">Aion 2 Planner</div>
      <div class="boot-sub">${job ? esc(job.message || 'Analizando personaje…') : 'Leyendo tu personaje y calculando mejoras…'}</div>
      ${job ? `<div class="boot-progress"><span style="width:${prog}%"></span></div><div class="boot-sub">${job.total ? esc(fmt(job.done) + ' / ' + fmt(job.total) + ' piezas') : 'Consultando la API oficial de NC…'}</div><div class="boot-hint">El primer análisis de un personaje nuevo puede tardar 1–2 minutos. Después queda guardado y se actualiza solo.</div>` : ''}
    </div>`;
    setHtml(app, html);
  }
  function welcomeEmptyHtml() {
    const connected = !!(state.live && state.live.bridge && state.live.bridge.connected);
    const liveNote = connected
      ? 'La captura en vivo ya está conectada: en cuanto tu personaje aparezca en Aion 2 se detectará y añadirá solo.'
      : 'Si abres Aion 2 con la app en marcha, la captura detectará tu personaje automáticamente al entrar en el mundo (necesita Npcap instalado).';
    return `<section class="card welcome-card">
      <div class="welcome-logo">A2</div>
      <h2 class="welcome-title">Bienvenido a Aion 2 Planner</h2>
      <p class="welcome-text">Esta instalación empieza <b>sin personajes ni datos guardados</b>. Añade tu personaje de Aion 2 Global para ver su equipo, su CP real y las mejores formas de subirlo.</p>
      <div class="welcome-actions"><button class="btn primary" data-action="open-add">${icon('userPlus')} Añadir personaje</button></div>
      <div class="welcome-grid">
        <div class="welcome-item"><b>${icon('search')} Búsqueda manual</b><span>Escribe el nombre de tu personaje, elige región y servidor, y la app analiza su equipo con la API oficial de NC.</span></div>
        <div class="welcome-item"><b>${icon('activity')} Detección automática</b><span>${esc(liveNote)}</span></div>
        <div class="welcome-item"><b>${icon('monitor')} Captura en vivo</b><span>Party Finder, solicitudes y Mini DPS se leen directamente del tráfico del juego con Npcap (gratuito en npcap.com).</span></div>
      </div>
      <p class="welcome-foot">Tus personajes y ajustes se guardan sólo en este equipo, dentro de tu carpeta de usuario.</p>
    </section>`;
  }
  function render() {
    const app = $('#app');
    if (state.loading && !state.data) { renderBoot(); return; }
    if (state.error && !state.data) {
      setHtml(app, `<div class="boot-screen"><div class="boot-logo">A2</div><div class="boot-title">No se pudo cargar</div><div class="boot-sub">${esc(state.error)}</div><br><button class="btn primary" data-action="reload-page">Reintentar</button><button class="btn ghost" data-action="open-add" style="margin-left:8px">Añadir personaje</button></div>`);
      return;
    }
    // Si el armazón ya está montado, refrescamos en sitio (morph) en vez de reconstruir toda la interfaz.
    if (state.data && $('#sidebar', app) && $('#view-root', app)) { renderView(); return; }
    const sideHtml = renderSidebar();
    setHtml(app, `<aside class="sidebar" id="sidebar">${sideHtml}</aside>
      <main class="main">
        <div class="topbar">
          <div class="topbar-left"><div class="topbar-kicker" id="page-kicker"></div><div class="topbar-title" id="page-title"></div></div>
          <div class="topbar-actions"><div class="hud-quick" id="hud-quick-slot"></div><span id="topbar-status">${statusChip()}</span><button class="btn ghost" id="topbar-refresh" data-action="refresh"></button></div>
        </div>
        <div id="view-root" class="view"></div>
      </main>`);
    const sb = $('#sidebar'); if (sb) sb._srcHtml = sideHtml;
    // El nodo nuevo de la vista ya reproduce su animación al insertarse: no hace falta forzarla otra vez.
    state._renderedView = state.view;
    updateTopbar();
    renderView();
  }
  function renderView() {
    const root = $('#view-root');
    if (!root) return;
    if (!state.data) {
      if (!state.chars.length && !state.charKey) setHtml(root, welcomeEmptyHtml());
      return;
    }
    const meta = VIEWS[state.view] || VIEWS.resumen;
    // update sidebar/topbar if view or data changed
    const sidebar = $('#sidebar'); if (sidebar) setHtml(sidebar, renderSidebar());
    updateTopbar();
    // La animación de entrada sólo se reproduce al cambiar de vista de verdad, no en cada refresco.
    if (state._renderedView !== state.view) {
      state._renderedView = state.view;
      root.classList.remove('view'); void root.offsetWidth; root.classList.add('view');
    }
    setHtml(root, VIEW_RENDER[state.view] ? VIEW_RENDER[state.view](state.data) : '');
    if (state.view === 'panteon') ensurePantheonOdyLoad();
  }
  // Modelo de Panteón de OdyleLab: se pide solo al abrir la pestaña Panteón y se cachea por personaje.
  function ensurePantheonOdyLoad() {
    const key = state.charKey;
    if (!key || state.view !== 'panteon') return;
    const cur = state.pantheonOdy;
    if (cur && cur.key === key) return; // ya cargado, cargando o con error (se reintenta con «Actualizar»)
    loadPantheonOdy(false);
  }
  async function loadPantheonOdy(force = false) {
    const key = state.charKey; if (!key) return;
    const prev = state.pantheonOdy && state.pantheonOdy.key === key ? state.pantheonOdy.data : null;
    state.pantheonOdy = { key, loading: true, data: prev, error: null };
    if (state.view === 'panteon') renderView();
    try {
      const data = await api(`/api/pantheon/odyle?character=${encodeURIComponent(key)}${force ? '&refresh=1' : ''}`);
      if (state.charKey !== key) return;
      state.pantheonOdy = { key, loading: false, data, error: null };
    } catch (e) {
      if (state.charKey !== key) return;
      state.pantheonOdy = { key, loading: false, data: prev, error: e.message || 'No se pudo cargar OdyleLab' };
    }
    if (state.view === 'panteon') renderView();
  }
  function go(view) {
    if (!VIEWS[view]) view = 'resumen';
    state.view = view;
    if (location.hash !== '#' + view) history.replaceState(null, '', '#' + view);
    renderView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ------------------------------------------------------------------ añadir / gestionar personajes
  const serverCache = {};
  async function loadAddServers(region) {
    try {
      const r = await api(`/api/characters/servers?region=${encodeURIComponent(region)}`);
      serverCache[region] = Array.isArray(r.servers) ? r.servers : [];
    } catch (e) {
      serverCache[region] = [];
    }
    if (state.modal && state.modal.region === region) {
      state.modal.servers = serverCache[region];
      state.modal.serversLoading = false;
      if (!serverCache[region].length) state.modal.serversError = true;
      renderModal();
    }
  }
  function openAddModal() {
    state.modal = {
      query: '', region: 'eu', serverId: '', servers: serverCache.eu || [], serversLoading: !serverCache.eu, serversError: false,
      results: null, loading: false, error: null, importing: false, job: null, key: null, name: null,
    };
    renderModal();
    if (!serverCache.eu) loadAddServers('eu');
    setTimeout(() => { const inp = $('#add-query'); if (inp) inp.focus(); }, 60);
  }
  function closeModal() {
    if (state.modal && state.modal.importing && state.modal.job && state.modal.job.status === 'running') {
      toast('Espera a que termine el análisis para cerrar.', 'warn');
      return;
    }
    state.modal = null; renderModal();
  }
  async function runAddSearch() {
    if (!state.modal) return;
    const inp = $('#add-query'); const reg = $('#add-region'); const srv = $('#add-server');
    state.modal.query = inp ? inp.value.trim() : state.modal.query;
    state.modal.region = reg ? reg.value : state.modal.region;
    if (srv && !srv.disabled) state.modal.serverId = srv.value || '';
    if (state.modal.query.length < 2) { state.modal.error = 'Escribe al menos 2 letras del nombre.'; renderModal(); return; }
    state.modal.loading = true; state.modal.error = null; state.modal.results = null; renderModal();
    try {
      const sidQ = state.modal.serverId ? `&serverId=${encodeURIComponent(state.modal.serverId)}` : '';
      const r = await api(`/api/characters/search?q=${encodeURIComponent(state.modal.query)}&region=${encodeURIComponent(state.modal.region)}${sidQ}`);
      if (!state.modal) return;
      state.modal.results = r.results || [];
      state.modal.total = r.total || 0;
      state.modal.resultServerId = state.modal.serverId || '';
    } catch (e) {
      if (state.modal) state.modal.error = e.message;
    } finally {
      if (state.modal) { state.modal.loading = false; renderModal(); }
    }
  }
  async function startImport(result) {
    if (!state.modal || state.modal.importing) return;
    state.modal.importing = true; state.modal.error = null; state.modal.name = result.name;
    state.modal.job = { status: 'running', stage: 'init', message: 'Preparando análisis de ' + result.name + '…', done: 0, total: 0 };
    renderModal();
    try {
      const r = await api('/api/characters/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(result) });
      const key = r.key || state.modal.key;
      if (r.existing) {
        await reloadCharacters();
        state.modal = null; renderModal();
        await switchCharacter(key, { force: true });
        toast(r.restored ? 'Personaje restaurado en tu lista' : 'Ese personaje ya estaba en tu lista', 'good');
        return;
      }
      if (state.modal) state.modal.key = key;
      if (r.job) {
        state.modal.job = r.job; state.job = r.job; renderModal();
        const final = await waitForJob(r.job.id, (j) => { if (state.modal) { state.modal.job = j; renderModal(); } });
        if (final.status === 'error') throw new Error(final.error || 'Error al analizar el personaje');
      }
      state.job = null;
      await reloadCharacters();
      state.modal = null; renderModal();
      await switchCharacter(key, { force: true });
      toast('Personaje añadido y analizado', 'good');
    } catch (e) {
      state.job = null;
      if (state.modal) { state.modal.importing = false; state.modal.error = e.message; state.modal.job = null; renderModal(); }
      toast('No se pudo añadir el personaje: ' + e.message, 'warn');
    }
  }
  async function removeCharacter(key) {
    const ch = state.chars.find(c => c.key === key);
    if (!ch) return;
    if (state.job && state.job.status === 'running' && state.charKey === key) { toast('Espera a que termine el análisis antes de quitar este personaje.', 'warn'); return; }
    const msg = ch.custom
      ? `¿Eliminar a ${ch.name} de la lista? Se borrarán sus datos guardados; podrás volver a añadirlo cuando quieras (y no se volverá a detectar solo).`
      : `¿Quitar a ${ch.name} de la lista? Podrás restaurarlo desde «Personajes ocultos».`;
    if (!window.confirm(msg)) return;
    try {
      const r = await api('/api/characters/remove', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
      await reloadCharacters();
      // refrescar también los resultados de búsqueda si están abiertos (Ya en tu lista / Añadir)
      if (state.modal && Array.isArray(state.modal.results)) {
        const still = new Set(state.chars.map(c => c.key));
        state.modal.results = state.modal.results.map(x => ({ ...x, existing: still.has(x.existingKey), existingKey: still.has(x.existingKey) ? x.existingKey : null }));
      }
      if (state.charKey === key) {
        const next = state.chars.find(c => c.built) || state.chars[0];
        state.data = null; state.error = null; state.plan = null; state.planErr = null;
        if (next) {
          state.charKey = next.key; persistCharKey(next.key);
          if (state.modal) renderModal();
          if (!next.built) await startBuildForCharacter(next.key, next);
          else await loadOverview(false);
        } else {
          state.charKey = null;
          try { localStorage.removeItem(CHAR_STORE_KEY); } catch {}
          state.loading = false; state.error = null;
          render();
          if (state.modal) renderModal();
        }
      } else {
        if (state.modal) renderModal();
        if (state.data) renderView(); else updateSidebarOnly();
      }
      toast(r.type === 'local' ? 'Personaje quitado de la lista (puedes restaurarlo en Personajes ocultos)' : 'Personaje eliminado de la lista', 'good');
    } catch (e) { toast('No se pudo eliminar: ' + e.message, 'warn'); }
  }
  async function restoreCharacter(key) {
    try {
      const r = await api('/api/characters/restore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
      await reloadCharacters();
      if (!state.charKey) {
        const ch = state.chars.find(c => c.key === key) || state.chars.find(c => c.built) || state.chars[0];
        if (ch) {
          state.charKey = ch.key; persistCharKey(ch.key); state.error = null;
          if (state.modal) renderModal();
          if (!ch.built) await startBuildForCharacter(ch.key, ch); else await loadOverview(false, true);
          setupAutoRefresh();
        }
      } else {
        if (state.modal) renderModal();
        if (state.data) renderView(); else updateSidebarOnly();
      }
      toast(`Personaje restaurado: ${r.character?.name || key}`, 'good');
    } catch (e) { toast('No se pudo restaurar: ' + e.message, 'warn'); }
  }
  function renderModal() {
    const root = $('#modal-root'); if (!root) return;
    const m = state.modal;
    if (!m) { setHtml(root, ''); return; }
    const importing = !!m.importing && m.job && m.job.status === 'running';
    let body = '';
    if (importing || (m.importing && m.job)) {
      const j = m.job || {};
      const pct = jobProgressPct(j);
      body = `<div class="import-panel">
        <div class="import-head">${icon('refresh', 'spin')} <b>Analizando a ${esc(m.name || '')}…</b></div>
        <div class="job-bar big"><span style="width:${pct}%"></span></div>
        <div class="job-sub">${esc(j.message || 'Iniciando…')}${j.total ? ` · ${fmt(j.done)}/${fmt(j.total)} piezas` : ''}</div>
        <div class="plan-note">Estamos leyendo su perfil y cada pieza de equipo de la API oficial de NC y consultando los costes de mejora. Suele tardar 1–2 minutos la primera vez; después queda guardado en caché y se actualiza solo.</div>
      </div>`;
    } else {
      const regionOptions = REGIONS.map(r => `<option value="${r.id}" ${m.region === r.id ? 'selected' : ''}>${r.label}</option>`).join('');
      const servers = m.servers || [];
      const serverOpt = (s) => `<option value="${s.serverId}" ${String(m.serverId) === String(s.serverId) ? 'selected' : ''}>${esc(s.serverName)} (${s.serverId})</option>`;
      const elyos = servers.filter(s => s.raceId === 1);
      const asmodian = servers.filter(s => s.raceId === 2);
      const serverOptions = `<option value="" ${!m.serverId ? 'selected' : ''}>Todos los servidores</option>`
        + (elyos.length ? `<optgroup label="Elyos">${elyos.map(serverOpt).join('')}</optgroup>` : '')
        + (asmodian.length ? `<optgroup label="Asmodian">${asmodian.map(serverOpt).join('')}</optgroup>` : '')
        + (m.serversLoading ? '<option value="" disabled>Cargando servidores…</option>' : '');
      const selectedServer = servers.find(s => String(s.serverId) === String(m.serverId));
      let results = '';
      if (m.loading) results = `<div class="loading-inline">${icon('refresh', 'spin')} Buscando en la API oficial…</div>`;
      else if (m.error) results = `<div class="note-box warn">${icon('alert')} ${esc(m.error)}</div>`;
      else if (m.results) {
        if (!m.results.length) results = `<div class="empty-state"><b>Sin resultados</b>No se encontró ningún personaje con ese nombre en ${selectedServer ? `el servidor <b>${esc(selectedServer.serverName)}</b> (${esc(selectedServer.serverId)})` : 'la región seleccionada'}. Prueba con el nombre exacto, cambia de servidor o elige «Todos los servidores».</div>`;
        else {
          const shown = m.results || [];
          results = `<div class="search-results">${shown.map((r, i) => `<div class="search-result">
            <span class="item-icon sm g-Common">${r.profileImage ? `<img src="${esc(r.profileImage)}" alt="">` : esc((r.name || '?').slice(0, 1))}</span>
            <div class="search-main"><div class="search-name">${esc(r.name)} ${r.existing ? '<span class="chip tiny green">Ya en tu lista</span>' : ''}</div><div class="search-sub">${esc(classEs(r.classId, r.className))} · Nv. ${esc(r.level)} · ${esc(r.serverName)} (${esc(r.serverId)})</div></div>
            ${r.existing ? `<button class="btn small" data-action="add-select" data-key="${esc(r.existingKey)}">Ver</button>` : `<button class="btn small primary" data-action="add-import" data-index="${i}">${icon('plus')} Añadir y analizar</button>`}
          </div>`).join('')}</div>
          <div class="muted" style="font-size:11.5px;margin-top:8px">Mostrando ${shown.length} de ${fmt(m.results.length)}${m.total && m.total > m.results.length ? ` · ${fmt(m.total)} coincidencias (afina el nombre para ver más)` : ''}${selectedServer ? ` · filtrado por servidor <b>${esc(selectedServer.serverName)}</b> (${esc(selectedServer.serverId)})` : ' · todos los servidores de la región'}.</div>`;
        }
      }
      const manageHtml = state.chars.length ? `<div class="divider"></div><div class="modal-sub">Personajes en tu lista (${state.chars.length}) · pulsa la papelera para quitar</div><div class="search-results">${state.chars.map(c => `<div class="search-result">
        <span class="item-icon sm g-Common">${c.profileImage ? `<img src="${esc(c.profileImage)}" alt="">` : esc(c.name.slice(0, 1))}</span>
        <div class="search-main"><div class="search-name">${esc(c.name)} ${c.isMain ? '<span class="chip tiny gold">Principal</span>' : ''} ${c.custom ? '<span class="chip tiny purple">API NC</span>' : '<span class="chip tiny">Guardado</span>'} ${!c.built ? '<span class="chip tiny red">Sin analizar</span>' : ''}</div><div class="search-sub">${esc(classEs(c.classId, c.className))} · ${esc(c.serverName)}${c.serverId ? ' (' + esc(c.serverId) + ')' : ''} · ${c.built ? fmt(c.combatPower) + ' CP' : 'Pendiente de analizar'}</div></div>
        <button class="icon-btn" data-action="remove-char" data-key="${esc(c.key)}" title="${c.custom ? 'Eliminar personaje' : 'Quitar de la lista (se puede restaurar)'}">${icon('trash')}</button>
      </div>`).join('')}</div>` : '';
      const hiddenChars = state.hiddenChars || [];
      const hiddenHtml = hiddenChars.length ? `<div class="divider"></div><div class="modal-sub">Personajes ocultos (${hiddenChars.length})</div><div class="search-results">${hiddenChars.map(c => `<div class="search-result">
        <span class="item-icon sm g-Common">${esc((c.name || '?').slice(0, 1))}</span>
        <div class="search-main"><div class="search-name">${esc(c.name)} <span class="chip tiny">Oculto</span></div><div class="search-sub">${esc(c.serverName || 'Personaje guardado')}${c.serverId ? ' (' + esc(c.serverId) + ')' : ''} · quitar de la lista</div></div>
        <button class="btn small" data-action="restore-char" data-key="${esc(c.key)}">Restaurar</button>
      </div>`).join('')}</div>` : '';
      body = `
        <div class="add-search-row">
          <input id="add-query" class="input add-query" type="text" placeholder="Nombre del personaje" value="${esc(m.query)}" autocomplete="off" />
          <select id="add-region" class="select" title="Región">${regionOptions}</select>
          <select id="add-server" class="select" title="Servidor" style="min-width:190px;max-width:240px" ${m.serversLoading ? 'disabled' : ''}>${serverOptions}</select>
          <button class="btn primary" data-action="add-search" ${m.serversLoading ? 'disabled' : ''}>${icon('search')} Buscar</button>
        </div>
        <div class="card-sub" style="margin-bottom:12px">Busca cualquier personaje de Aion 2 Global por nombre, <b>región y servidor</b> (o en todos los servidores de la región). Se leerán su perfil y equipo reales de la API oficial de NC y se calcularán sus mejoras. Si estás en el juego, la captura propia detecta tu personaje y lo añade solo; los añadidos se guardan en tu lista y se actualizan automáticamente. Para quitar un personaje, usa la papelera en «Personajes en tu lista».</div>
        ${m.serversError ? `<div class="note-box warn" style="margin-bottom:10px">${icon('alert')} No se pudo cargar la lista de servidores de esta región; puedes buscar en todos los servidores o reintentar cambiando de región.</div>` : ''}
        ${results}
        ${manageHtml}
        ${hiddenHtml}`;
    }
    setHtml(root, `<div class="modal-backdrop" data-action="modal-backdrop"><div class="modal-card" role="dialog" aria-modal="true">
      <div class="modal-head"><div><div class="modal-title">${icon('userPlus')} Añadir o quitar personajes</div><div class="modal-sub">Cualquier personaje de Aion 2 Global</div></div><button class="icon-btn" data-action="close-modal" ${importing ? 'disabled' : ''} title="Cerrar">${icon('x')}</button></div>
      <div class="modal-body">${body}</div>
    </div></div>`);
  }

  // ------------------------------------------------------------------ views
  const VIEW_RENDER = {};

  // ===== QUÉ HACER AHORA (vista por defecto) =====
  const KINAH_NOW_KEY = 'aion2mejora.kinahNow.';
  function storedKinahNow(key) { try { const v = localStorage.getItem(KINAH_NOW_KEY + key); return v == null || v === '' ? null : Math.max(0, Number(v) || 0); } catch { return null; } }
  function persistKinahNow(key, v) { try { if (v == null || !Number.isFinite(Number(v))) localStorage.removeItem(KINAH_NOW_KEY + key); else localStorage.setItem(KINAH_NOW_KEY + key, String(Math.max(0, Math.floor(Number(v))))); } catch {} }

  VIEW_RENDER.ahora = (d) => {
    const c = d.character, wn = d.whatNow, res = d.resources || {};
    if (!wn) return `<div class="empty-state"><b>Sin datos de «Qué hacer ahora»</b>No se pudo calcular el resumen accionable de este personaje. Revisa Resumen, Mejoras o Contenido eficiente.</div>`;
    const cpNow = Number((wn.character && wn.character.combatPower) ?? c.combatPower) || 0;
    const stored = storedKinahNow(c.key);
    const detected = wn.kinahDetected != null ? Number(wn.kinahDetected) : (res.kinahKnown && res.kinah != null ? Number(res.kinah) : null);
    const kinahNow = stored != null ? stored : (detected != null && detected > 0 ? detected : null);
    const bestKinahRate = (wn.farmKinah && wn.farmKinah.best && wn.farmKinah.best.kinahNetPerHour) || 0;
    const bestKinahTitle = (wn.farmKinah && wn.farmKinah.best && wn.farmKinah.best.title) || null;
    const sort = state.whatNow.sort === 'kinah' ? 'kinah' : 'mejora';
    const wnFilter = ['souladd', 'soulroll'].includes(state.whatNow.filter) ? state.whatNow.filter : 'all';

    // Enriquece cada acción con el % de Kinah actual y la asequibilidad según el Kinah indicado.
    const items = (wn.improvements || []).map(x => {
      const kinahPct = kinahNow != null && kinahNow > 0 && x.costKinah != null ? (x.costKinah / kinahNow) * 100 : null;
      const affordable = x.costKinah != null && kinahNow != null && x.materialsOk !== false ? kinahNow >= x.costKinah : null;
      const shortfall = x.costKinah != null && kinahNow != null ? Math.max(0, x.costKinah - kinahNow) : null;
      const farmHours = shortfall > 0 && bestKinahRate > 0 && x.materialsOk !== false ? shortfall / bestKinahRate : null;
      return { ...x, kinahPct, affordable, shortfall, farmHours };
    });
    // Filtro para separar Soul Add (añadir línea) del roleo de líneas (Sync/Reset).
    const itemsShown = wnFilter === 'souladd' ? items.filter(x => x.kind === 'soul-add')
      : wnFilter === 'soulroll' ? items.filter(x => x.kind === 'soul-reroll')
      : items;
    const sorted = [...itemsShown].sort((a, b) => {
      if (sort === 'kinah') {
        const ak = a.kinahPct, bk = b.kinahPct;
        if (ak != null && bk != null) return ak - bk || (b.cpPct ?? -1) - (a.cpPct ?? -1) || b.cpGain - a.cpGain;
        if (ak != null) return -1;
        if (bk != null) return 1;
        const ac = a.costKinah, bc = b.costKinah;
        if (ac != null && bc != null) return ac - bc || (b.cpPct ?? -1) - (a.cpPct ?? -1);
        if (ac != null) return -1;
        if (bc != null) return 1;
        return (b.cpPct ?? -1) - (a.cpPct ?? -1);
      }
      return (b.cpPct ?? -1) - (a.cpPct ?? -1) || b.cpGain - a.cpGain || (a.costKinah ?? Infinity) - (b.costKinah ?? Infinity);
    });
    const top = sorted[0] || null;
    const maxCpPct = Math.max(0.0001, ...items.map(x => Number(x.cpPct) || 0));
    const visible = state.whatNow.showAll ? sorted : sorted.slice(0, 8);

    const impRow = (x, i) => {
      const rank = i + 1;
      const costKinahTxt = x.costKinah != null ? `${fmtK(x.costKinah)} Kinah` : (x.costText ? 'Sin Kinah' : '—');
      const costSub = x.costKinah != null
        ? (x.kinahPct != null ? `${fmt(x.kinahPct, 1)} % de tu Kinah` : 'indica tu Kinah para el %') + (x.costTotal != null && x.costTotal !== x.costKinah ? ` · total ${fmtK(x.costTotal)}` : '')
        : (x.costText || 'coste no medido en Kinah');
      let chip = '';
      if (x.materialsOk === false) chip = `<span class="chip tiny red" title="${esc(x.materialsNote || 'Faltan materiales en tu inventario')}">Faltan materiales</span>`;
      else if (x.affordable === true) chip = `<span class="chip tiny green">✓ te llega</span>`;
      else if (x.affordable === false) chip = `<span class="chip tiny red">Faltan ${fmtK(x.shortfall)} Kinah</span>${x.farmHours > 0 && bestKinahTitle ? `<small class="wn-farm-hint" title="Tiempo estimado de farmeo de Kinah en tu mejor mazmorra para Kinah">≈ ${fmt(x.farmHours, 1)} h en ${esc(bestKinahTitle)}</small>` : ''}`;
      else if (x.costKinah == null) chip = `<span class="chip tiny" title="${esc(x.costText || '')}">Materiales / otros</span>`;
      else chip = `<span class="chip tiny">Indica tu Kinah abajo</span>`;
      return `<div class="wn-imp ${rank === 1 ? 'top' : ''} ${rank <= 3 ? 'podium' : ''}">
        <span class="rank-dot r${Math.min(rank, 3)}">${rank}</span>
        <span class="wn-imp-visual">${actionVisualHtml(x, d)}</span>
        <div class="wn-imp-main">
          <div class="wn-imp-title">${esc(x.title)} <span class="chip tiny">${esc(x.systemShort || x.systemName || '')}</span>${x.estimated ? ' <span class="chip tiny gold">estimado</span>' : ''}${x.riskNote ? ` <span class="chip tiny ${x.destructive ? 'red' : 'gold'}" title="${esc(x.riskNote)}">${esc(x.riskNote)}</span>` : ''} <button class="card-link" data-action="goto" data-view="${esc(x.view || 'mejoras')}" style="padding:0;font-size:10.5px">Ver detalle ${icon('arrow')}</button></div>
          <div class="wn-imp-sub" title="${esc((x.subtitle || '') + (x.detail ? ' · ' + x.detail : ''))}">${esc(x.subtitle || '')}${x.detail ? ` · ${esc(x.detail)}` : ''}</div>
        </div>
        <div class="wn-metrics">
          <div class="wn-metric wn-metric-cp" title="CP que da esta acción y % que supone sobre tu CP actual (${fmt(cpNow)} CP)"><b class="num green">+${fmt(x.cpGain)} <small>CP</small></b><span class="wn-cpbar">${vbar(Math.max(4, (Number(x.cpPct) || 0) / maxCpPct * 100), 'green')}</span><small>${x.cpPct != null ? '+' + fmt(x.cpPct, 2) + ' % de mejora' : '—'}</small></div>
          <div class="wn-metric" title="${esc(x.costText || (x.costKinah != null ? `Coste en Kinah: ${fmt(x.costKinah)}` : 'Coste no medido en Kinah'))}"><b class="num gold">${esc(costKinahTxt)}</b><small>${esc(costSub)}</small></div>
          <div class="wn-metric wn-afford">${chip}</div>
        </div>
      </div>`;
    };

    const whyList = (why) => (why && why.length) ? `<ul class="wn-why">${why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '';
    const fc = wn.farmCp || { best: null, rows: [], note: '' };
    const fk = wn.farmKinah || { best: null, rows: [], note: '' };

    const topCard = top ? `<button class="wn-card wnc-mejora" data-action="goto" data-view="mejoras">
      <span class="wn-card-art">${(() => { const v = actionVisualHtml(top, d); return v.startsWith('<span') ? v.replace('wn-imp-art', 'wn-card-svg') : v; })()}</span>
      <span class="wn-card-body">
        <span class="wn-card-kicker">${icon('trend')} Mejor mejora por ${sort === 'kinah' ? '% de Kinah' : '% de mejora'}</span>
        <span class="wn-card-title">${esc(top.title)}</span>
        <span class="wn-card-val"><b class="num green">+${fmt(top.cpGain)} CP</b>${top.cpPct != null ? ` · <b>+${fmt(top.cpPct, 2)} %</b> de mejora` : ''}</span>
        <span class="wn-card-sub">${top.costKinah != null ? `${fmtK(top.costKinah)} Kinah${top.kinahPct != null ? ` · ${fmt(top.kinahPct, 1)} % de tu Kinah` : ''}` : esc(top.costText || 'Sin coste Kinah')}</span>
      </span>
    </button>` : `<div class="wn-card"><span class="wn-card-body"><span class="wn-card-kicker">${icon('trend')} Mejor mejora</span><span class="wn-card-title muted">Sin mejoras pendientes con coste</span></span></div>`;
    const cpCard = fc.best ? `<button class="wn-card wnc-cp" data-action="goto" data-view="contenido">
      <span class="wn-card-art wn-card-svg">${sysArt('farmcp')}</span>
      <span class="wn-card-body">
        <span class="wn-card-kicker">${icon('target')} Contenido para CP · mayor rentabilidad</span>
        <span class="wn-card-title">${esc(fc.best.title)}</span>
        <span class="wn-card-val"><b class="num green">${fmt(fc.best.progressPerDay, 1)} %/día</b> de tus materiales pendientes · ${fmt(fc.best.progressPerHour, 1)} %/h</span>
        <span class="wn-card-sub">${esc((fc.best.why && fc.best.why[1]) || (fc.best.why && fc.best.why[0]) || '')}</span>
      </span>
    </button>` : `<div class="wn-card"><span class="wn-card-body"><span class="wn-card-kicker">${icon('target')} Contenido para CP</span><span class="wn-card-title muted">Sin materiales pendientes con fuente medida</span></span></div>`;
    const kinahCard = fk.best ? `<button class="wn-card wnc-kinah" data-action="goto" data-view="contenido">
      <span class="wn-card-art wn-card-svg">${sysArt('farmkinah')}</span>
      <span class="wn-card-body">
        <span class="wn-card-kicker">${icon('coins')} Contenido para Kinah · mayor rentabilidad</span>
        <span class="wn-card-title">${esc(fk.best.title)}</span>
        <span class="wn-card-val"><b class="num gold">${fmtK(fk.best.kinahNetPerHour)} Kinah/h netos</b> · ${fmtK(fk.best.kinahNetPerDay)}/día</span>
        <span class="wn-card-sub">${esc((fk.best.why && fk.best.why[0]) || '')}</span>
      </span>
    </button>` : `<div class="wn-card"><span class="wn-card-body"><span class="wn-card-kicker">${icon('coins')} Contenido para Kinah</span><span class="wn-card-title muted">Ninguna mazmorra desbloqueada da Kinah neto positivo</span></span></div>`;

    const cpRowsHtml = (fc.rows || []).length ? `<div class="wn-farm-rows">${fc.rows.map((r, i) => {
      const drops = (r.usefulDrops || []).slice(0, 2).map(u => `${shortMat(u.name)} <b>${fmt(u.perHour, 1)}/h</b> (${fmt(u.coveragePerHourPct, 1)} % de lo que falta${u.runsForNeed ? ` · ~${fmt(u.runsForNeed)} runs` : ''})`).join(' · ');
      const meta = [r.clearMin != null ? `clear ${fmt(r.clearMin, 1)} min ${r.clearObserved ? 'obs.' : 'est.'}` : '', r.energyPerRun != null ? `${fmt(r.energyPerRun)} E/cubo` : '', r.claimsPerDay != null ? `${fmt(r.claimsPerDay, 2)} cubos/día` : '', r.kinahNetPerHour > 0 ? `${fmtK(r.kinahNetPerHour)} Kinah/h netos` : ''].filter(Boolean).join(' · ');
      return `<div class="wn-farm-row">
        <span class="rank-dot r${Math.min(i + 1, 3)}">${i + 1}</span>
        <span class="wn-farm-ico">${sysArt('farmcp')}</span>
        <div class="wn-farm-main">
          <div class="wn-farm-name">${esc(r.title)} ${r.gateCombatPower != null ? `<span class="chip tiny green" title="${esc(r.gateNote || 'Requisito de CP')}">✓ CP ${fmt(r.gateCombatPower)}</span>` : ''}</div>
          <div class="wn-farm-sub">${drops || 'Sin materiales directos para tus mejoras'}${meta ? ` · ${esc(meta)}` : ''}</div>
        </div>
        <div class="wn-farm-metric"><b class="num green">${fmt(r.progressPerDay, 1)} %/día</b><small>${fmt(r.progressPerHour, 1)} %/h de juego</small></div>
      </div>`;
    }).join('')}</div>` : '';

    const kinahRowsHtml = (fk.rows || []).length ? `<div class="wn-farm-rows">${fk.rows.map((r, i) => {
      const meta = [r.clearMin != null ? `clear ${fmt(r.clearMin, 1)} min ${r.clearObserved ? 'obs.' : 'est.'}` : '', r.energyPerRun != null ? `${fmt(r.energyPerRun)} E/cubo` : '', r.claimsPerDay != null ? `${fmt(r.claimsPerDay, 2)} cubos/día` : '', r.kinahNetPerRun != null ? `${fmtK(r.kinahNetPerRun)} netos/cubo` : ''].filter(Boolean).join(' · ');
      return `<div class="wn-farm-row">
        <span class="rank-dot r${Math.min(i + 1, 3)}">${i + 1}</span>
        <span class="wn-farm-ico">${sysArt('farmkinah')}</span>
        <div class="wn-farm-main">
          <div class="wn-farm-name">${esc(r.title)} ${r.gateCombatPower != null ? `<span class="chip tiny green" title="${esc(r.gateNote || 'Requisito de CP')}">✓ CP ${fmt(r.gateCombatPower)}</span>` : ''}</div>
          <div class="wn-farm-sub">${esc(meta)}</div>
        </div>
        <div class="wn-farm-metric"><b class="num gold">${fmtK(r.kinahNetPerHour)} /h</b><small>netos · ${fmtK(r.kinahNetPerDay)}/día</small></div>
      </div>`;
    }).join('')}</div>` : '';

    const cpBestHtml = fc.best ? `<div class="wn-farm-best">
      <div class="wn-farm-best-art">${sysArt('farmcp')}</div>
      <div class="wn-farm-best-main"><div class="wn-farm-head"><span class="chip tiny green">${icon('target')} La mejor para CP</span><b class="wn-farm-title">${esc(fc.best.title)}</b>
        <span class="chip tiny green">${fmt(fc.best.progressPerDay, 1)} %/día</span><span class="chip tiny">${fmt(fc.best.progressPerHour, 1)} %/h de juego</span>${fc.best.energyPerRun != null ? `<span class="chip tiny gold">⚡ ${fmt(fc.best.energyPerRun)} E/cubo</span>` : ''}${fc.best.clearMin != null ? `<span class="chip tiny">Clear ${fmt(fc.best.clearMin, 1)} min ${fc.best.clearObserved ? 'observado' : 'estimado'}</span>` : ''}</div>
      ${whyList(fc.best.why)}</div></div>` : `<div class="note-box">${icon('info')} ${esc(fc.note || 'Sin datos de avance en CP.')}</div>`;
    const kinahBestHtml = fk.best ? `<div class="wn-farm-best">
      <div class="wn-farm-best-art">${sysArt('farmkinah')}</div>
      <div class="wn-farm-best-main"><div class="wn-farm-head"><span class="chip tiny gold">${icon('coins')} La mejor para Kinah</span><b class="wn-farm-title">${esc(fk.best.title)}</b>
        <span class="chip tiny gold">${fmtK(fk.best.kinahNetPerHour)} Kinah/h netos</span><span class="chip tiny">${fmtK(fk.best.kinahNetPerDay)}/día</span>${fk.best.energyPerRun != null ? `<span class="chip tiny gold">⚡ ${fmt(fk.best.energyPerRun)} E/cubo</span>` : ''}${fk.best.clearMin != null ? `<span class="chip tiny">Clear ${fmt(fk.best.clearMin, 1)} min ${fk.best.clearObserved ? 'observado' : 'estimado'}</span>` : ''}</div>
      ${whyList(fk.best.why)}</div></div>` : `<div class="note-box">${icon('info')} ${esc(fk.note || 'Sin datos de Kinah.')}</div>`;

    const lockedHtml = fc.lockedNext ? `<div class="muted" style="font-size:11.5px;margin-top:8px">${icon('lock')} Siguiente mazmorra bloqueada por CP: <b>${esc(fc.lockedNext.title)}</b> pide ${fmt(fc.lockedNext.gateCombatPower)} CP${fc.lockedNext.gateEstimated ? ' (est.)' : ''} — te faltan <b>${fmt(fc.lockedNext.missingCp)} CP</b>. <button class="card-link" data-action="goto" data-view="mejoras" style="padding:0;font-size:11.5px">Ver mejoras de CP ${icon('arrow')}</button></div>` : '';
    const restCount = sorted.length - visible.length;

    const wnAvatar = c.profileImage ? `<img src="${esc(c.profileImage)}" alt="">` : '';
    return `
      <section class="sys-hero wn-hero">
        <div class="sys-hero-id">
          <div class="sys-hero-avatar"><span class="sys-hero-fb">${esc(String(c.name || '?').slice(0, 1).toUpperCase())}</span>${wnAvatar}<span class="sys-hero-cp num">${fmtK(cpNow)}<small>CP</small></span></div>
          <div class="sys-hero-txt">
            <div class="sys-hero-kicker">${icon('bolt')} Qué hacer ahora · Nv. ${esc(c.level)}</div>
            <div class="sys-hero-name">Lo que más te conviene ahora</div>
            <div class="sys-hero-meta">${esc(c.name)} · ${esc(classEs(c.classId, c.className))} · Kinah detectado: <b>${detected != null ? fmtK(detected) + ' Kinah' : 'no detectado'}</b> · ${wnFilter !== 'all' ? `${fmt(itemsShown.length)} de ` : ''}${fmt(items.length)} acciones con CP${wnFilter !== 'all' ? ' (filtro de líneas de alma activo)' : ''}</div>
          </div>
        </div>
        <div class="wn-kinah-box">
          <label for="wn-kinah-input">${icon('coins')} Tu Kinah actual</label>
          <input id="wn-kinah-input" class="input num" type="number" min="0" step="100000" value="${kinahNow != null ? Math.round(kinahNow) : ''}" placeholder="p. ej. 25000000">
          <div class="muted">${kinahNow != null ? `Los % de Kinah se calculan sobre ${fmtK(kinahNow)} Kinah (se guarda en este navegador).` : 'Escribe cuánto Kinah tienes para ver qué % representa cada coste y si te llega.'}</div>
        </div>
      </section>
      <div class="wn-cards">${topCard}${cpCard}${kinahCard}</div>

      <section class="card section-gap" id="wn-mejoras">
        <div class="card-head">
          <div>
            <div class="card-title">${icon('trend')} Mejoras: cuánto mejoras y cuánto Kinah cuesta</div>
            <div class="card-sub"><b>% de mejora</b> = CP que da la acción ÷ tu CP actual (${fmt(cpNow)} CP) × 100. <b>% de Kinah</b> = coste ÷ tu Kinah actual (${kinahNow != null ? fmtK(kinahNow) + ' Kinah' : 'indícalo arriba'}) × 100. Cambia el orden con las pestañas: por <b>% de mejora</b> (lo que más sube tu CP) o por <b>% de Kinah</b> (lo que menos parte de tu Kinah gasta). Usa <b>Todo / Soul Add / Rolear líneas</b> para separar las acciones de añadir una línea nueva de las de rolear las líneas de alma.</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
            <div class="pill-tabs" style="margin:0">
              <button class="pill ${sort === 'mejora' ? 'active' : ''}" data-action="wn-sort" data-sort="mejora" title="Ordenar por % de mejora (ΔCP ÷ CP actual × 100)">% de mejora</button>
              <button class="pill ${sort === 'kinah' ? 'active' : ''}" data-action="wn-sort" data-sort="kinah" title="Ordenar por % de Kinah (coste ÷ Kinah actual × 100); primero lo que menos parte de tu Kinah gasta">% de Kinah</button>
            </div>
            <div class="pill-tabs" style="margin:0" title="Separar las acciones de líneas de alma: añadir línea (Soul Add) o rolear las existentes (Sync/Reset)">
              <button class="pill ${wnFilter === 'all' ? 'active' : ''}" data-action="wn-filter" data-filter="all">Todo</button>
              <button class="pill ${wnFilter === 'souladd' ? 'active' : ''}" data-action="wn-filter" data-filter="souladd" title="Ver solo añadir línea de alma (Soul Add)">Soul Add</button>
              <button class="pill ${wnFilter === 'soulroll' ? 'active' : ''}" data-action="wn-filter" data-filter="soulroll" title="Ver solo qué rolear en las líneas de alma (Sync/Reset)">Rolear líneas</button>
            </div>
          </div>
        </div>
        <div class="wn-list">${visible.map(impRow).join('') || `<div class="empty-state"><b>Sin acciones${wnFilter === 'souladd' ? ' de Soul Add' : (wnFilter === 'soulroll' ? ' de roleo de líneas' : ' pendientes')}</b>${wnFilter !== 'all' ? 'Prueba con «Todo» para ver el resto de mejoras.' : 'No hay mejoras con CP pendientes para este personaje.'}</div>`}</div>
        ${restCount > 0 || state.whatNow.showAll ? `<div style="margin-top:10px"><button class="btn-ghost" data-action="wn-toggle-all">${state.whatNow.showAll ? 'Ver solo las 8 primeras' : `Ver las ${fmt(restCount)} restantes`}</button></div>` : ''}
        <div class="plan-note" style="margin-top:10px">Incluye el siguiente paso de cada pieza de equipo (con su coste real: Kinah directo + materiales de mercado) y las acciones con CP de los sistemas (roleo de líneas de alma y Soul Add con la tabla de soulbind, Arcanas, Daevanion, habilidades, piedras de maná…). Las runas de enfrentamiento quedan fuera por defecto. Los costes de sistemas sin precio Kinah público se muestran como «sin coste Kinah».</div>
      </section>

      <div class="grid-2 section-gap" style="align-items:start">
        <section class="card wn-farm green">
          <div class="card-head">
            <div>
              <div class="card-title">${icon('target')} Contenido para CP</div>
              <div class="card-sub">Qué mazmorra te da más rentabilidad para avanzar en CP: cuánto cubre por día de energía de los materiales que te faltan para tus próximas mejoras (equipo y sistemas), con el desglose de por qué.</div>
            </div>
            <button class="card-link" data-action="goto" data-view="contenido">Contenido eficiente ${icon('arrow')}</button>
          </div>
          ${cpBestHtml}
          ${cpRowsHtml}
          ${lockedHtml}
          <div class="plan-note" style="margin-top:10px">El avance % se calcula con los materiales que piden tus próximas mejoras (pasos de equipo y sistemas) y lo que cada mazmorra desbloqueada deja por hora/run, contando la energía Odyle (${fmt((wn.farmCp && wn.farmCp.best && wn.farmCp.best.energyPerRun) || 40)} E/cubo).</div>
        </section>
        <section class="card wn-farm blue">
          <div class="card-head">
            <div>
              <div class="card-title">${icon('coins')} Contenido para Kinah</div>
              <div class="card-sub">Qué mazmorra te da más Kinah y por qué: Kinah neto por hora y por cubo después de descontar el coste de la energía Odyle, y cuánto puedes sacar al día con la regeneración.</div>
            </div>
            <button class="card-link" data-action="goto" data-view="contenido">Contenido eficiente ${icon('arrow')}</button>
          </div>
          ${kinahBestHtml}
          ${kinahRowsHtml}
          <div class="plan-note" style="margin-top:10px">Kinah neto = Kinah directo de la mazmorra (y Odyles si aplica) − coste de oportunidad de la energía (2.500 Kinah/E; 40 E = 100.000 Kinah). Los cálculos usan los precios de mercado y tus runs registrados cuando están disponibles.</div>
        </section>
      </div>`;
  };

  // ===== RESUMEN =====
  VIEW_RENDER.resumen = (d) => {
    const c = d.character, u = d.upgrades, res = d.resources, content = d.content;
    const top = u.next[0];
    const bestDungeon = content.dungeons.rows.find(r => r.unlocked && r.valuePerHour > 0);
    const fBest = d.farm?.summary?.bestValue || null;
    const guidedPending = content.checklist.pending.filter(t => t.guided);
    const topPending = guidedPending[0];
    const otherPending = content.checklist.pending.filter(t => !t.guided);
    const boards = (c.daevanionBoards || []).slice(0, 6);
    const kinahTxt = res.kinahKnown ? `${fmtK(res.kinah)} Kinah` : `Kinah no detectado (${fmt(res.boundKinah)} vinc.)`;
    const matsLine = `${res.enhanceStonesKnown ? fmtK(res.enhanceStones) + ' P. mejora' : '—'}${res.abyssPoints != null ? ' · ' + fmtK(res.abyssPoints) + ' P. abismo' : ''}`;
    const topUpgrades = u.next.slice(0, 5).map((o, i) => upgradeRow(o, i)).join('') || `<div class="empty-state"><b>Sin mejoras con coste estimado</b>Este personaje ya está al máximo en las piezas con tabla de costes.</div>`;
    const pendingHtml = (c.custom ? `<div class="empty-state"><b>Personaje importado</b>No hay checklist de Questlog para este personaje. Las mejoras, el planificador y el mercado sí están disponibles.</div>` : guidedPending.slice(0, 4).map(t => taskRow(t)).join('') || `<div class="empty-state"><b>Sin pendientes guiadas</b>Questlog no registra tareas semanales pendientes.</div>`);
    const boardsHtml = boards.map(b => {
      const pct = Math.max(0, Math.min(100, Number(b.openPercent) || 0));
      return `<div class="board-row"><span class="board-name">${esc(b.name)}</span><span class="board-bar"><span style="width:${pct}%"></span></span><span class="board-pct num">${b.openNodes ?? '—'}/${b.totalNodes ?? '—'}</span></div>`;
    }).join('') || `<div class="muted">Sin datos de Daevanion.</div>`;

    return `
      <section class="hero">
        <div class="hero-top">
          <div class="hero-avatar">${c.profileImage ? `<img src="${esc(c.profileImage)}" alt="${esc(c.name)}">` : esc(c.name.slice(0, 1))}</div>
          <div class="hero-id">
            <div class="hero-name-row">
              <div class="hero-name">${esc(c.name)}</div>
              <span class="chip gold">${esc(classEs(c.classId, c.className))} · Nv. ${esc(c.level)}</span>
              <span class="chip">${esc(c.raceName || 'Elyos')}</span>
              <span class="chip">${esc(c.serverName)}</span>
              ${c.legion && c.legion !== '—' ? `<span class="chip">Legión ${esc(c.legion)}</span>` : ''}
            </div>
            <div class="hero-meta">
              ${c.titleName ? `<span>${icon('star')} Título: <b>${esc(c.titleName)}</b>${c.titleGrade ? ` (${esc(c.titleGrade)})` : ''}</span>` : ''}
              <span>Actualizado en Questlog: <b>${fmtDate(c.updatedAt)}</b></span>
            </div>
          </div>
        </div>
        <div class="hero-stats">
          <div class="hero-stat"><div class="label">${icon('trend')} Poder de combate</div><div class="value cp num">${fmt(c.combatPower)}</div><small class="up">+${fmt(u.summary.totalPossibleCP)} CP posibles en ${u.summary.totalSteps} pasos con coste</small></div>
          <div class="hero-stat"><div class="label">${icon('compass')} Nivel de objeto</div><div class="value num">${fmt(c.itemLevel)}</div><small>Gear Score ${fmt(c.gearScore)} · ${Number(c.combatPower || 0) >= 235000 ? 'acceso a todo el contenido actual por CP' : 'consulta los tramos de CP en Contenido'}</small></div>
          <div class="hero-stat"><div class="label">${icon('shieldCheck')} Daevanion</div><div class="value num">${fmt(c.daevanionOpenNodeCount)}</div><small>nodos abiertos · ${c.ownedTitles ? fmt(c.ownedTitles) + ' títulos en colección' : 'sin títulos'}</small></div>
          <div class="hero-stat"><div class="label">${icon('coins')} Kinah y materiales</div><div class="value num">${res.kinahKnown ? fmtK(res.kinah) : '—'}</div><small>Kinah detectado · ${esc(matsLine)}</small></div>
        </div>
      </section>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Mejor ratio CP / Kinah</span><span class="kpi-icon">${icon('trend')}</span></div>
          <div class="kpi-value num gold">${top ? fmt(top.kinahPerCP) + ' K/CP' : '—'}</div>
          <div class="kpi-sub">${top ? `<b>${esc(top.itemName)}</b> → ${esc(top.toLabel)} · +${fmt(top.cpDelta)} CP por ${fmtK(top.kinah)} Kinah` : 'Sin datos de coste'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Mejor siguiente mejora</span><span class="kpi-icon green">${icon('bolt')}</span></div>
          <div class="kpi-value num green">${top ? '+' + fmt(top.cpDelta) + ' CP' : '—'}</div>
          <div class="kpi-sub">${top ? `${esc(top.slotLabel)} · ${esc(top.toLabel)} · ${fmt(top.cpPerMillion)} CP por 1M Kinah` : '—'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Pendientes esta semana</span><span class="kpi-icon blue">${icon('calendar')}</span></div>
          <div class="kpi-value num">${guidedPending.length}</div>
          <div class="kpi-sub">${topPending ? `<b>${esc(topPending.label)}</b>${guidedPending.length > 1 ? ` y ${guidedPending.length - 1} más` : ''}` : 'Checklist guiada al día'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Mejor mazmorra repetible / h neta</span><span class="kpi-icon purple">${icon('compass')}</span></div>
          <div class="kpi-value num">${fBest ? fmtK(fBest.perHour) + ' /h' : (bestDungeon ? fmtK(bestDungeon.valuePerHour) + ' /h' : '—')}</div>
          <div class="kpi-sub">${fBest ? `<b>${esc(fBest.title)}</b> · ${fmtK(fBest.perRun)} netos/cubo tras ${fmtK(fBest.energyValuePerRun)} de ${fmt(fBest.energyPerRun)} E · ${fmtK(fBest.perDay)}/día con ${fmt(fBest.claimsPerDay)} cubos${fBest.ties > 1 ? ` · empata con ${fBest.ties - 1} más` : ''}` : (bestDungeon ? `<b>${esc(bestDungeon.title)}</b> · ${fmtK(bestDungeon.valuePerRun)} Kinah en Odyles por run` : 'Sin datos de runs suficientes')}</div>
        </div>
      </div>

      ${advicePreviewHtml(d)}
      ${shoppingPreviewHtml(d)}
      ${systemsPreviewHtml(d)}
      ${farmPreviewHtml(d)}

      <div class="grid-2 section-gap">
        <section class="card">
          <div class="card-head">
            <div><div class="card-title">${icon('bolt')} Mejores mejoras ahora</div><div class="card-sub">Ordenadas por coste total por CP: Kinah directo + valor de mercado de los materiales comerciables. Solo el siguiente paso de cada pieza. Las runas de enfrentamiento no entran por defecto: son opcionales, se destruyen al fallar y dependen de pergaminos ligados (actívalas en Mejoras).</div></div>
            <button class="card-link" data-action="goto" data-view="mejoras">Ver todas ${icon('arrow')}</button>
          </div>
          <div class="upgrade-list">${topUpgrades}</div>
          <div class="plan-note">CP estimado con el modelo empírico de atreia.app (pesos por estadística, factor de ofensiva/guardia y nivel de objeto) aplicado a los cambios reales de stats de la API oficial. No es la fórmula oficial de NC.</div>
        </section>

        <div style="display:flex;flex-direction:column;gap:18px;min-width:0">
          <section class="card">
            <div class="card-head">
              <div><div class="card-title">${icon('calendar')} Esta semana</div><div class="card-sub">Tareas que Questlog aún no ha registrado para <b>${esc(c.name)}</b>.</div></div>
              <button class="card-link" data-action="goto" data-view="contenido">Contenido ${icon('arrow')}</button>
            </div>
            <div class="task-list">${pendingHtml}</div>
            ${otherPending.length ? `<div class="done-chips">${otherPending.map(t => `<span class="chip tiny" title="Sin actividad registrada">${esc(t.label)}</span>`).join('')}</div>` : ''}
          </section>
          <section class="card">
            <div class="card-head">
              <div><div class="card-title">${icon('shieldCheck')} Tableros Daevanion</div><div class="card-sub">Nodos abiertos por tablero según el perfil oficial.</div></div>
              <span class="chip">${fmt(c.daevanionOpenNodeCount)} nodos</span>
            </div>
            <div class="board-list">${boardsHtml}</div>
          </section>
        </div>
      </div>
    `;
  };

  function shortMat(name) {
    return String(name || '').replace(/\s*\(vinculado\)/i, '').replace('Piedra de superación', 'P. superación').replace('Piedra de amplificación de potencial: Abismo', 'P. potencial Abismo').replace('Piedra de mejora', 'P. mejora').replace('Piedra de maná', 'P. maná').replace('Piedra filosofal', 'P. filosofal').replace('Pergamino de mejora de ', 'Perg. ').trim();
  }
  function matsText(o, withNeed = true) {
    const mats = o.materials || [];
    if (!mats.length) return '';
    return mats.map(m => {
      const qty = withNeed ? Math.max(0, Math.ceil((m.expected || 0) - 1e-6)) : Math.round(m.expected || 0);
      const price = m.marketPrice ? ` · ${fmtK(m.marketPrice)} c/u` : '';
      return `${fmt(qty)} × ${shortMat(m.name)}${price}`;
    }).join(' + ');
  }
  function matHaveLine(m, invKnown) {
    if (!invKnown || m.have == null) return '';
    const need = Math.max(0, Math.ceil((m.expected || 0) - 1e-6));
    if ((m.have || 0) >= need) return `<span class="green">✓ tienes ${fmt(m.have)}</span>`;
    if (m.marketPrice != null) return `<span class="gold">comprar ${fmt(need - (m.have || 0))} (~${fmtK((need - (m.have || 0)) * m.marketPrice)})</span>`;
    return `<span class="red">faltan ${fmt(need - (m.have || 0))} (tienes ${fmt(m.have || 0)})</span>`;
  }
  function riskBadge(o) {
    if (!o || !o.costSupported || o.baseRate == null) return '';
    if (o.destructive) return `<span class="chip tiny red" title="Si falla el intento, la runa se destruye y pierdes lo invertido">⚠ Se destruye si falla · ${fmt(o.baseRate, 0)}% éxito</span>`;
    if (o.baseRate < 100) return `<span class="chip tiny gold" title="El objeto no se rompe ni baja de nivel; solo se consumen Kinah y materiales">Fallo ${fmt(100 - o.baseRate, 0)}% · no se rompe${o.pityPerFail ? ' · +' + fmt(o.pityPerFail, 0) + '% tras fallar' : ''}</span>`;
    return '';
  }
  function riskDetailHtml(o) {
    if (!o || !o.costSupported || o.baseRate == null) return '';
    if (o.destructive) {
      const rr = o.runeRisk || {};
      return `<div class="note-box danger">${icon('alert')} <b>¡Riesgo de destrucción!</b> Éxito <b>${fmt(o.baseRate, 0)}%</b> por intento, <b>sin bonificación</b> tras fallar. Si falla, la runa <b>se destruye</b> y pierdes también lo invertido para llegar hasta aquí. El coste esperado ya incluye reconstruirla desde +0 tras cada rotura. Runas adicionales esperadas para este paso: <b>${fmt(rr.expectedRunesConsumed ?? 0, 2)}</b> · runas frescas esperadas desde +0 hasta +${o.toParam}: <b>${fmt(rr.expectedFreshRunesToTarget ?? 0, 2)}</b> · probabilidad de que una runa fresca sobreviva hasta +${o.toParam}: <b>${fmt((rr.survivalToTarget || 0) * 100, 2)}%</b>.</div>`;
    }
    if (o.baseRate < 100) return `<div class="note-box ok">${icon('check')} <b>Fallo ${fmt(100 - o.baseRate, 0)}%</b> · el objeto <b>no se rompe ni baja de nivel</b>; solo se consumen Kinah y materiales.${o.pityPerFail ? ` Cada fallo suma <b>+${fmt(o.pityPerFail, 0)}%</b> al siguiente intento${o.maxTries ? ` (máximo ${o.maxTries} intentos)` : ''}.` : ''}</div>`;
    return `<div class="muted" style="font-size:11.5px">Éxito 100% garantizado · sin riesgo de rotura.</div>`;
  }
  function upgradeRow(o, i) {
    const rank = i + 1;
    const total = o.totalCost ?? o.kinah;
    const mats = (o.materials || []).map(m => shortMat(m.name)).slice(0, 2).join(' + ');
    const costSub = o.materialsMarketValue ? `${fmtK(o.kinah)} Kinah + ${fmtK(o.materialsMarketValue)} mat.` : (mats ? `${mats} ×${Math.ceil((o.materials?.[0]?.expected || 0))}` : '');
    return `<div class="upgrade-row ${i === 0 ? 'top' : ''}">
      <span class="rank-dot r${rank}">${rank}</span>
      ${itemIcon(o, 'sm')}
      <div class="upgrade-main">
        <div class="upgrade-name">${esc(o.itemName)}</div>
        <div class="upgrade-sub">${esc(o.slotLabel)} · ${esc(o.fromLabel)} → ${esc(o.toLabel)}${o.diffText ? ' · ' + esc(o.diffText) : ''} ${riskBadge(o)}</div>
      </div>
      <div class="upgrade-gain"><div class="cp num">+${fmt(o.cpDelta)} CP</div><div class="ratio num">${fmt(o.kinahPerCP)} K/CP</div></div>
      <div class="upgrade-cost"><div class="k num" title="Coste total: Kinah directo + materiales comerciables a precio de mercado">${fmtK(total)} Kinah</div><div class="m">${costSub}</div></div>
    </div>`;
  }
  function taskRow(t) {
    const prio = t.priority <= 1 ? 'alta' : t.priority === 2 ? 'media' : 'baja';
    return `<div class="task-row pending">
      <span class="task-dot ${t.priority <= 1 ? '' : t.priority === 2 ? 'p2' : 'p3'}"></span>
      <div class="task-body">
        <div class="task-title">${esc(t.label)} <span class="prio ${prio}">${prio}</span> ${t.pending ? '<span class="chip tiny red">Sin registrar</span>' : `<span class="chip tiny green">Registrado ×${fmt(t.value)}</span>`}</div>
        <div class="task-why">${esc(t.why)}</div>
      </div>
    </div>`;
  }

  function systemsPreviewHtml(d) {
    const sy = d.systems;
    if (!sy || !sy.systems || !sy.systems.length) return '';
    const top = (sy.topOpportunities || []).slice(0, 5);
    const rows = top.map((s, i) => `<button class="sys-mini" data-action="goto" data-view="sistemas">
      <span class="sys-mini-rank">${i + 1}</span>
      <span class="sys-mini-main"><b>${esc(s.name)}</b><small>${esc(s.summary || '')}</small></span>
      <span class="sys-mini-val num">+${fmt(s.potentialCp)} CP</span>
    </button>`).join('');
    const quant = sy.quantifiedCount || 0;
    return `<section class="card section-gap">
      <div class="card-head" style="margin-bottom:10px">
        <div><div class="card-title">${icon('layers')} Otros sistemas de progresión</div><div class="card-sub">Potencial teórico estimado sumando <b>todos</b> los sistemas cuantificables: ${quant} sistemas con ${fmt(sy.totalPotentialCp)} CP de margen. No incluye PvP de Abismo (${fmt(sy.pvpPotentialCp || 0)} CP, otra moneda) ni habilidades/Panteón/monolitos/apariencias (sin CP público).</div></div>
        <button class="card-link" data-action="goto" data-view="sistemas">Ver todos los sistemas ${icon('arrow')}</button>
      </div>
      <div class="sys-mini-grid">${rows || '<span class="muted">Sin oportunidades cuantificables.</span>'}</div>
    </section>`;
  }

  function farmPreviewHtml(d) {
    const f = d.farm; if (!f || !f.summary) return '';
    const sv = f.summary.bestValue, sp = f.summary.bestProgress, sr = f.summary.bestRaid, sPet = f.summary.bestPet;
    const rows = [];
    if (sv) rows.push(`<button class="sys-mini" data-action="goto" data-view="contenido"><span class="sys-mini-rank">1</span><span class="sys-mini-main"><b>Mazmorra más rentable: ${esc(sv.title)}</b><small>${fmtK(sv.perHour)} Kinah/h netos tras energía (${fmtK(sv.perRun)}/cubo − ${fmtK(sv.energyValuePerRun)} de ${fmt(sv.energyPerRun)} E) · ${fmtK(sv.perDay)}/día con ${fmt(sv.claimsPerDay)} cubos · clear ${fmt(sv.clearMin, 1)} min ${sv.clearObserved ? 'observado' : 'estimado'}${sv.shardsPerHour ? ' · ' + fmt(sv.shardsPerHour, 1) + ' fragmentos/h' : ''}${sv.enhanceStonesPerHour ? ' · ' + fmtK(sv.enhanceStonesPerHour) + ' P. mejora/h' : ''}</small></span><span class="sys-mini-val num">${fmtK(sv.perHour)}/h neto</span></button>`);
    if (sp) rows.push(`<button class="sys-mini" data-action="goto" data-view="contenido"><span class="sys-mini-rank">2</span><span class="sys-mini-main"><b>Mazmorra que más avanza: ${esc(sp.title)}</b><small>Cubre ${fmt(sp.progressPerDay, 1)}% de tus materiales pendientes por día de energía (${fmt(sp.progressPerHour, 1)}%/h de juego · ${fmt(sp.energyPerRun)} E/run)${sp.usefulDrops?.length ? ' · ' + esc(sp.usefulDrops.slice(0, 2).map(u => `${shortMat(u.name)} ${fmt(u.perHour, 1)}/h`).join(' · ')) : ''}</small></span><span class="sys-mini-val num">${fmt(sp.progressPerDay, 1)}%/día</span></button>`);
    if (sr) rows.push(`<button class="sys-mini" data-action="goto" data-view="contenido"><span class="sys-mini-rank">3</span><span class="sys-mini-main"><b>Raid semanal: ${esc(sr.title)}</b><small>${fmtK(sr.perRun)} Kinah netos por clear tras ${fmt(sr.energyPerRun)} E (bruto ${fmtK(sr.grossPerRun)})${sr.progressPerRun > 0 ? ` · cubre ${fmt(sr.progressPerRun, 1)}% de tus materiales por clear` : ''} · 1 clear por semana, no repetible</small></span><span class="sys-mini-val num">${fmtK(sr.perRun)}/clear</span></button>`);
    if (sPet) rows.push(`<button class="sys-mini" data-action="goto" data-view="contenido"><span class="sys-mini-rank">${rows.length + 1}</span><span class="sys-mini-main"><b>Mascotas y almas: ${esc(sPet.title)}${sPet.cadence === 'weekly' ? ' (raid semanal)' : ''}</b><small>${fmt(sPet.totalPerRun, 2)} almas/mascotas por run en ${fmt(sPet.runs)} runs · ${esc(String(sPet.topName || '').replace(/\s*\(vinculado\)/i, ''))} ${fmt(sPet.topPct, 0)}%</small></span><span class="sys-mini-val num">${fmt(f.petFarming.completionPct, 1)}%</span></button>`);
    if (!rows.length) return '';
    return `<section class="card section-gap">
      <div class="card-head" style="margin-bottom:10px">
        <div><div class="card-title">${icon('compass')} Farmeo recomendado</div><div class="card-sub">Mazmorras repetibles ordenadas por valor neto por hora (descontando la energía Odyle del cubo) y por avance por día de energía; la raid semanal se muestra aparte por clear (no se puede repetir en bucle); y mascotas/almas observadas en tus runs.</div></div>
        <button class="card-link" data-action="goto" data-view="contenido">Ver contenido eficiente ${icon('arrow')}</button>
      </div>
      <div class="sys-mini-grid farm-mini-grid">${rows.join('')}</div>
    </section>`;
  }

  function recCostShort(t) {
    return String(t || '').replace(/\s*\([^)]*(?:sin coste|no p[úu]blico|sin precio)[^)]*\)/ig, '').trim();
  }
  function advicePreviewHtml(d) {
    const sy = d.systems; if (!sy || !sy.systems) return '';
    const arc = sy.systems.find(s => s.id === 'arcanas');
    const adv = arc && arc.meta && arc.meta.advisor;
    const rec = adv && adv.recommendedPve;
    const allActions = [];
    for (const s of sy.systems) {
      if (s.id === 'arcanas') continue;
      for (const a of s.actions || []) if (a && !a.qualitative && !a.requiresArcana && Number.isFinite(a.cpGain) && a.cpGain > 0) allActions.push({ ...a, sysId: s.id, sysName: s.name, sysShort: s.short || s.name });
    }
    allActions.sort((a, b) => b.cpGain - a.cpGain);
    const top = allActions.slice(0, 4);
    if (!rec && !top.length) return '';
    const gear = d.gear || [];
    const findCardGear = (itemId, name) => gear.find(g => g && String(g.itemId) === String(itemId)) || gear.find(g => g && String(g.name || '').toLowerCase() === String(name || '').toLowerCase());
    let recHtml = '';
    if (rec) {
      const planCards = (rec.cards || []).slice(0, 6);
      const tiles = planCards.map(p => {
        const chg = p.change && p.change !== 'keep';
        const g = p.change === 'remove' ? null : findCardGear(p.itemId, p.name);
        const icon = p.icon || (g && g.icon) || (p.current && p.current.icon) || null;
        const name = p.change === 'remove' ? (p.current && p.current.name) || '—' : p.name;
        const grade = p.grade || (g && g.grade) || (p.current && p.current.grade) || '';
        const tip = `${p.slotLabel || ''} · ${name}${p.level ? ` +${p.level}` : ''}${chg ? ` · ${p.deltaCp >= 0 ? '+' : ''}${fmt(p.deltaCp)} CP` : ' · se queda'}`;
        return `<div class="rec-tile ${chg ? 'chg' : ''}" title="${esc(tip)}">${gicon(icon, name, grade, 'md')}${chg ? `<i class="rec-tile-badge">${p.deltaCp >= 0 ? '+' : ''}${fmt(p.deltaCp)}</i>` : ''}</div>`;
      }).join('');
      const changes = (rec.changes || []).slice(0, 6).map(p => {
        const cur = p.current || null;
        const curG = cur ? findCardGear(cur.itemId, cur.name) : null;
        const curIcon = cur ? (cur.icon || (curG && curG.icon)) : null;
        const tgtG = findCardGear(p.itemId, p.name);
        const tgtIcon = p.icon || (tgtG && tgtG.icon) || null;
        const tgtGrade = p.grade || (tgtG && tgtG.grade) || '';
        const curGrade = (cur && cur.grade) || (curG && curG.grade) || '';
        const delta = `<b class="num ${p.deltaCp >= 0 ? 'green' : 'red'}">${p.deltaCp >= 0 ? '+' : ''}${fmt(p.deltaCp)}</b>`;
        if (p.change === 'remove') {
          return `<div class="rec-change" title="${esc(`${cur ? cur.name : p.name} · ${p.deltaCp >= 0 ? '+' : ''}${p.deltaCp} CP`)}">${gicon(curIcon, cur ? cur.name : p.name, curGrade, 'sm')}<span class="rec-change-name">Quitar ${esc(cur ? cur.name : p.name)}</span>${delta}</div>`;
        }
        if (p.change === 'upgrade-level') {
          return `<div class="rec-change" title="${esc(`${p.name} +${cur ? cur.level : '?'} → +${p.level} · +${p.deltaCp} CP`)}">${gicon(tgtIcon, p.name, tgtGrade, 'sm')}<span class="rec-change-name">${esc(p.name)} <small>+${p.level}</small></span>${delta}</div>`;
        }
        const fromHtml = cur
          ? `<span class="rec-from">${gicon(curIcon, cur.name, curGrade, 'sm')}</span><span class="rec-arrow">→</span>`
          : `<span class="rec-plus">+</span>`;
        return `<div class="rec-change" title="${esc(`${cur ? cur.name + ' → ' : 'Añadir '}${p.name} · ${p.deltaCp >= 0 ? '+' : ''}${p.deltaCp} CP`)}">${fromHtml}${gicon(tgtIcon, p.name, tgtGrade, 'sm')}<span class="rec-change-name">${esc(p.name)}</span>${delta}</div>`;
      }).join('');
      const passives = (rec.bonuses || []).map(b => `<span class="chip tiny gold" title="${esc(b.text || '')}">${icon('star')} ${esc(b.setName)} · ${b.piece} pc</span>`).join('');
      recHtml = `<div class="rec-set">
        <div class="rec-set-head">
          <div class="rec-set-id">
            <div class="rec-kicker">${icon('layers')} Set de cartas · ${esc(adv.roleLabel)}</div>
            <div class="rec-title">${esc(rec.countsText)}</div>
          </div>
          <div class="rec-set-cp"><b class="num ${rec.deltaCp >= 0 ? 'green' : 'red'}">${rec.deltaCp >= 0 ? '+' : ''}${fmt(rec.deltaCp)} CP</b><small>de objetivo</small></div>
        </div>
        <div class="rec-set-stats"><span>Cartas <b class="num">+${fmt(rec.totalCp)} CP</b></span><span>Ahora <b class="num">+${fmt(rec.currentCp)} CP</b></span></div>
        ${tiles ? `<div class="rec-tiles">${tiles}</div>` : ''}
        ${passives ? `<div class="rec-chips">${passives}</div>` : ''}
        ${changes ? `<div class="rec-changes">${changes}</div>` : `<div class="muted rec-nochange">Ya tienes la combinación recomendada; solo faltan niveles.</div>`}
        <div class="rec-foot"><span class="chip tiny gold">${icon('star')} Asesor por rol</span><button class="card-link" data-action="goto" data-view="sistemas" style="padding:0">Ver asesor de cartas ${icon('arrow')}</button></div>
      </div>`;
    }
    const actRow = (a) => {
      let kicker = esc(a.sysShort || a.sysName || 'Sistema');
      let mainHtml = esc(a.title);
      let meta = '';
      const kind = a.kind || '';
      if (kind === 'soul-reroll' && a.fromLabel && a.toLabel) {
        kicker = `Rolear alma · ${esc(a.slotLabel || 'Pieza')}${a.itemName ? ` · ${esc(a.itemName)}` : ''}`;
        mainHtml = `<b>${esc(a.fromLabel)}</b> <span class="rec-arrow-inline">→</span> <b class="green">${esc(a.toLabel)}</b>`;
        meta = [a.chance != null ? `${fmt(a.chance, 1)} % de salida` : '', a.targetCpAvg ? `media +${fmt(a.targetCpAvg)} CP` : '', 'Sync / Reset'].filter(Boolean).join(' · ');
      } else if (kind === 'soul-add') {
        kicker = `Soul Add · ${esc(a.slotLabel || 'Pieza')}${a.itemName ? ` · ${esc(a.itemName)}` : ''}`;
        mainHtml = 'Añadir línea de alma';
        meta = [a.toLabel ? `Mejor: ${esc(a.toLabel)}${a.chance != null ? ` (${fmt(a.chance, 1)} %)` : ''}` : '', a.withCpCount != null && a.optionsCount != null ? `${a.withCpCount}/${a.optionsCount} líneas dan CP` : '', `media +${fmt(a.cpGain)} CP`].filter(Boolean).join(' · ');
      } else if (a.sysId === 'titulos') {
        const m = /^Completar colección de títulos:\s*(.*)$/i.exec(String(a.title || ''));
        kicker = 'Títulos';
        mainHtml = `Completar colección <span class="muted">·</span> ${esc(m ? m[1] : a.title)}`;
        meta = recCostShort(a.costText) || 'Logros y misiones';
      } else {
        meta = recCostShort(a.costText);
        if (meta.length > 86) meta = meta.slice(0, 84).trimEnd() + '…';
      }
      const visual = actionVisualHtml({ ...a, systemId: a.sysId }, d);
      return `<button class="rec-act" data-action="goto" data-view="sistemas" title="${esc(a.detail || a.title || '')}">
        <span class="rec-act-visual">${visual}</span>
        <span class="rec-act-main">
          <span class="rec-act-kicker">${kicker}</span>
          <span class="rec-act-title">${mainHtml}</span>
          ${meta ? `<span class="rec-act-meta">${esc(meta)}</span>` : ''}
        </span>
        <span class="rec-act-gain"><b class="num">+${fmt(a.cpGain)}</b><small>CP</small></span>
      </button>`;
    };
    const actsHtml = top.length ? `<div class="rec-acts">${top.map(actRow).join('')}</div>` : '';
    return `<section class="card section-gap">
      <div class="card-head" style="margin-bottom:10px"><div><div class="card-title">${icon('star')} Recomendaciones de cartas y sistemas</div><div class="card-sub">Set de cartas para tu rol y las mejores acciones del resto de sistemas.</div></div><button class="card-link" data-action="goto" data-view="sistemas">Ver sistemas ${icon('arrow')}</button></div>
      <div class="rec-grid ${rec ? '' : 'solo'}">${recHtml}${actsHtml}</div>
    </section>`;
  }

  // ------------------------------------------------------------------ compras (mercado)
  function shopGradeClass(gradeEs, grade) {
    if (grade && /^(Common|Rare|Legend|Unique|Epic|Mythic|Special)$/i.test(String(grade))) return String(grade);
    return ({ 'Único': 'Unique', 'Legendario': 'Legend', 'Épico': 'Epic', 'Raro': 'Rare', 'Común': 'Common', 'Mítico': 'Mythic', 'Especial': 'Special' })[String(gradeEs || '')] || '';
  }
  function shopItemRow(p) {
    const gc = shopGradeClass(p.gradeEs, p.grade);
    const tagCls = p.tag === 'chollo' ? 'green' : (p.tag === 'caro' ? 'red' : 'gold');
    return `<div class="shop-buy ${p.kind === 'wing' ? 'is-wing' : 'is-pan'}">
      <span class="shop-buy-ico">${gicon(p.icon, p.name, gc, 'md')}</span>
      <div class="shop-buy-main">
        <div class="shop-buy-kicker">${p.kind === 'wing' ? `${icon('layers')} Ala` : `${icon('trophy')} Cuadro de Panteón`}${p.tag ? ` <span class="chip tiny ${tagCls}">${esc(p.tag)}</span>` : ''}</div>
        <div class="shop-buy-name">${esc(p.name)}</div>
        ${p.sub ? `<div class="shop-buy-sub">${esc(p.sub)}</div>` : ''}
      </div>
      <div class="shop-buy-side">
        <b class="num green">+${fmt(p.cp)} <small>CP</small></b>
        <span class="num gold">${fmtK(p.price)} Kinah</span>
        <small class="num">${fmt(p.kinahPerCP)} K/CP</small>
      </div>
    </div>`;
  }
  function shoppingPreviewHtml(d) {
    const sh = d && d.shopping; if (!sh) return '';
    const top = (sh.purchases || []).slice(0, 3);
    const mats = ((sh.upgrades && sh.upgrades.materials && sh.upgrades.materials.rows) || []).slice(0, 3);
    if (!top.length && !mats.length) return '';
    return `<section class="card section-gap">
      <div class="card-head" style="margin-bottom:10px">
        <div><div class="card-title">${icon('bag')} Cosas a comprar · ${esc(sh.serverName || 'tu servidor')}</div><div class="card-sub">Lo que puedes comprar en el mercado para subir CP con los precios de tu servidor (${sh.priceSource === 'live' ? 'en vivo' : 'guardados'}).</div></div>
        <button class="card-link" data-action="goto" data-view="compras">Abrir compras ${icon('arrow')}</button>
      </div>
      ${top.length ? `<div class="shop-buy-grid">${top.map(shopItemRow).join('')}</div>` : ''}
      ${mats.length ? `<div class="shop-preview-mats"><span class="shop-preview-k">${icon('material')} Materiales para tus mejoras:</span>${mats.map(m => `<span class="shop-mat-chip">${fmt(m.buy)} × ${esc(shortMat(m.name))}${m.cost != null ? ` <i>· ${fmtK(m.cost)} Kinah</i>` : ''}</span>`).join('')}</div>` : ''}
    </section>`;
  }

  // ===== EQUIPO =====
  VIEW_RENDER.equipo = (d) => {
    const c = d.character;
    const gear = d.gear || [];
    const counts = { all: gear.length, weapons: 0, armor: 0, accessories: 0, arcana: 0 };
    gear.forEach(g => { const k = gearCat(g.slot); counts[k] = (counts[k] || 0) + 1; });
    const tabs = GEAR_CATS.map(cat => `<button class="pill ${state.gearFilter === cat.id ? 'active' : ''}" data-action="gear-cat" data-cat="${cat.id}">${cat.label}<span class="n">${counts[cat.id] || 0}</span></button>`).join('');
    const shown = gear.filter(g => state.gearFilter === 'all' || gearCat(g.slot) === state.gearFilter);
    const cards = shown.map(g => gearCard(g)).join('');
    const withNext = gear.filter(g => g.nextStep).length;
    const maxed = gear.length - withNext;
    const eqAvatar = c.profileImage ? `<img src="${esc(c.profileImage)}" alt="">` : '';
    return `
      <section class="sys-hero gear-hero">
        <div class="sys-hero-id">
          <div class="sys-hero-avatar"><span class="sys-hero-fb">${esc(String(c.name || '?').slice(0, 1).toUpperCase())}</span>${eqAvatar}<span class="sys-hero-cp num">${fmtK(c.combatPower)}<small>CP</small></span></div>
          <div class="sys-hero-txt">
            <div class="sys-hero-kicker">${icon('shield')} Mi equipo · Nv. ${esc(c.level)}</div>
            <div class="sys-hero-name">Equipo de ${esc(c.name)}</div>
            <div class="sys-hero-meta">${esc(classEs(c.classId, c.className))} · ${gear.length} piezas · Nivel de objeto ${fmt(c.itemLevel)} · Gear Score ${fmt(c.gearScore)}</div>
          </div>
        </div>
        <div class="sys-hero-stats gear-hero-stats">
          <div class="sys-hs"><span class="sys-hs-ico gold">${icon('shield')}</span><div><small>Piezas</small><b class="num">${gear.length}</b></div></div>
          <div class="sys-hs"><span class="sys-hs-ico green">${icon('trend')}</span><div><small>Con siguiente paso</small><b class="num">${withNext}</b></div></div>
          <div class="sys-hs"><span class="sys-hs-ico blue">${icon('star')}</span><div><small>Al máximo</small><b class="num">${maxed}</b></div></div>
          <div class="sys-hs"><span class="sys-hs-ico purple">${icon('bolt')}</span><div><small>Título equipado</small><b style="font-size:12px">${esc(c.titleName || '—')}</b></div></div>
        </div>
      </section>
      <div class="gear-toolbar">
        <div class="pill-tabs" style="margin:0">${tabs}</div>
        <span class="muted" style="font-size:11.5px">Pulsa «Ver detalle» para estadísticas, coste esperado y rentabilidad de cada paso.</span>
      </div>
      <div class="section-gap gear-grid">${cards || `<div class="empty-state" style="grid-column:1/-1"><b>Nada por aquí</b>No hay piezas en esta categoría.</div>`}</div>
    `;
  };

  function gearCard(g) {
    const open = state.gearOpen.has(String(g.slot));
    const ns = g.nextStep;
    const stats = (g.stats || []).map(s => `<span class="stat-chip">${esc(s.label)} <b>${esc(s.text)}</b></span>`).join('');
    let nextHtml;
    if (ns) {
      const total = ns.totalCost ?? ns.kinah ?? 0;
      const net = ns.inventoryKnown ? (ns.netKinahCost ?? total) : total;
      const diffNet = ns.inventoryKnown && net !== total;
      const cost = ns.costSupported
        ? `<div class="gear-next-side" title="Coste total = Kinah directo + materiales comerciables a precio de mercado"><b>${fmtK(total)} Kinah total</b><span>${diffNet ? `con tus materiales: ${fmtK(net)} Kinah` : (ns.materialsMarketValue ? 'incluye materiales' : 'Kinah directo')}${ns.kinahPerCP ? ' · ' + fmt(ns.kinahPerCP) + ' K/CP' : ''}</span></div>`
        : `<div class="gear-next-side"><b class="muted">Sin coste</b><span class="muted">No cubierto</span></div>`;
      nextHtml = `<div class="gear-next ${ns.costSupported ? 'main' : ''}">
        <div><div class="gear-next-label">Siguiente paso</div><div class="gear-next-title">${esc(ns.toLabel)} · <b>+${fmt(ns.cpDelta)} CP</b> ${riskBadge(ns)}${ns.materials && ns.materials.length ? ` <span class="muted" style="font-weight:500">· ${esc(matsText(ns))}</span>` : ''}</div>${ns.diffText ? `<div class="gear-next-label" style="text-transform:none;letter-spacing:0;font-weight:500;margin-top:2px">${esc(ns.diffText)}</div>` : ''}</div>
        ${cost}
      </div>`;
    } else {
      const reason = g.currentParam >= g.maxParam && !g.enchantable ? 'No mejorable con Kinah' : 'Al máximo';
      nextHtml = `<div class="gear-next"><div><div class="gear-next-label">Siguiente paso</div><div class="gear-next-title muted">${esc(reason)}</div></div><div class="gear-next-side"><b class="muted">${g.maxParam <= 5 && g.categoryName && ['Chalice','Parchment','Compass','Bell','Mirror'].includes(g.categoryName) ? 'Arcana +' + g.currentParam : 'MAX'}</b></div></div>`;
    }
    let detail = '';
    if (open) {
      const diffLines = ns ? (ns.cpDiff || []).map(x => `<div class="diff-line"><span>${esc(x.label)} <span class="muted">${x.delta > 0 ? '+' : ''}${fmt(x.delta, 2)}${(x.percent || x.key.includes('%')) ? '%' : ''}${x.estimated ? ' · peso estimado' : ''}</span></span><span class="cpv">+${fmt(x.cp)} CP</span></div>`).join('') : '';
      const matRows = ns && ns.materials ? ns.materials.map(m => `<div class="mat-line"><span>${fmt(Math.max(0, Math.ceil((m.expected || 0) - 1e-6)))} × ${esc(m.name)} <span class="muted">(esperado ${fmt(m.expected, 1)}${m.perTry ? `, ${fmt(m.perTry)}/intento` : ''}${m.marketPrice ? `, ${fmtK(m.marketPrice)} c/u` : ''})</span></span><span>${matHaveLine(m, m.tracked)}</span></div>`).join('') : '';
      const soulLines = g.soulLines || [];
      const soulTier = g.soulTable && g.soulTable.tier ? g.soulTable.tier : null;
      const soulByTable = !!(g.soulTable && g.soulTable.source === 'tabla' && soulTier);
      const soulTierChip = soulTier ? `<span class="chip tiny ${soulByTable ? 'gold' : ''}" style="text-transform:none;letter-spacing:0" title="${esc(soulByTable ? `Tabla de soulbind: ${soulTier.detail || soulTier.label}` : 'Pieza fuera de la tabla de soulbind: CP según el modelo empírico (atreia.app)')}">${soulByTable ? 'Tabla' : 'Modelo'} · ${esc(soulTier.label)}</span>` : '';
      const soulRows = soulLines.map(l => `<div class="diff-line"><span>${esc(l.label)} <span class="muted">${esc(l.valueText || l.value || '')}${l.added ? ' · añadida (Soul Add)' : ''}${l.givesCp && l.chance != null ? ` · ${fmtChance(l.chance)} de salir` : ''}${l.givesCp && l.estimated ? ' · peso estimado' : ''}${l.ideal && l.givesCp ? ` · <span class="guide-inline" title="${esc('Línea recomendada por la guía PvE de Kanonxo' + (l.idealNote ? ': ' + l.idealNote : ''))}">Guía PvE ✓</span>` : ''}</span></span><span class="cpv ${l.givesCp ? '' : 'muted'}">${l.givesCp ? '+' + fmt(l.cp) + ' CP' : 'Sin CP'}</span></div>`).join('');
      const soulReroll = g.soulReroll || null;
      let rerollHtml = '';
      if (soulReroll) {
        if (soulReroll.verdict === 'reroll' && soulReroll.best) {
          const b = soulReroll.best;
          const alts = (soulReroll.targets || []).filter(t => t.statId !== b.target.statId).slice(0, 2).map(t => `${esc(t.label)} (${t.kind === 'skill' ? 'habilidad' : (t.chance != null ? fmtChance(t.chance) : '—') + ', media +' + fmt(t.cpAvg) + ' CP'})`).join(' · ');
          rerollHtml = `<div class="soul-reroll warn"><b>Qué rolear:</b> cambia <b>${esc(b.from.label)} ${esc(b.from.valueText)}</b> (${fmt(b.from.cp)} CP${b.from.cp ? '' : ' · no da CP'}) por <b>${esc(b.target.label)}</b> (media +${fmt(b.target.cpAvg)} CP${b.target.chance != null ? ` · ${fmtChance(b.target.chance)} de salida` : ''}).${alts ? ` <span class="muted">Otras ideales que faltan: ${alts}.</span>` : ''}${soulReroll.bad.length > 1 ? ` <span class="muted">Tienes ${soulReroll.bad.length} líneas no ideales; el resto no mejora el CP con las ideales disponibles.</span>` : ''}</div>`;
        } else {
          rerollHtml = `<div class="soul-reroll ok"><b>Qué rolear:</b> ${esc(soulReroll.text)}</div>`;
        }
      }
      const bindTxt = g.soulBindRate != null ? ` · Tasa de vinculación ${fmt(g.soulBindRate, 1)} %${g.soulBindRate < 100 ? ' (Bind con Soul Codex sube el valor de las líneas actuales sin cambiarlas)' : ''}.` : '';
      const soulBlock = soulLines.length ? `<div><div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;font-weight:700;margin-bottom:5px">Líneas de vinculación (alma) <span class="green">(+${fmt(g.soulCp || 0)} CP)</span> ${soulTierChip}</div><div class="diff-list">${soulRows}</div><div class="muted" style="font-size:11px;margin-top:4px">${g.soulCpLines ?? soulLines.filter(l => l.givesCp).length} de ${soulLines.length} líneas dan CP ${soulByTable ? `según la tabla de soulbind (${esc(soulTier.detail || soulTier.label)})` : 'según el modelo empírico (pieza fuera de la tabla de soulbind)'}; las demás no suman. La línea añadida (Soul Add) va marcada.${bindTxt}</div>${rerollHtml}</div>` : '';
      const sa = g.soulAdd;
      let soulOptionsHtml = '';
      if (sa && Array.isArray(sa.options) && sa.options.length) {
        const withCp = sa.options.filter(o => o.givesCp), noCp = sa.options.filter(o => !o.givesCp);
        const bestList = (sa.best && sa.best.length) ? sa.best : withCp.slice(0, 3);
        const bestIds = new Set(bestList.map(o => o.label));
        const chips = sa.options.map(o => {
          const good = o.givesCp && bestIds.has(o.label);
          const tip = `${o.label}: ${o.minText}–${o.maxText}${o.chance != null ? ` · ${fmtChance(o.chance)} de salir` : ''}${o.givesCp ? ` · media +${fmt(o.cpAvg)} CP (tirada máx. +${fmt(o.cpMax ?? o.cpAvg)} CP)` : ' · no da CP'}${o.ideal ? ' · recomendada por la guía PvE de Kanonxo' + (o.idealNote ? ' (' + o.idealNote + ')' : '') : ''}`;
          return `<span class="stat-chip${good ? ' good' : ''}" title="${esc(tip)}">${good ? '<span class="good-tag">Buena</span> ' : ''}${o.ideal ? `<span class="guide-tag">Guía</span> ` : ''}${esc(o.label)} <b class="${o.givesCp ? '' : 'muted'}">${o.givesCp ? '+' + fmt(o.cpAvg) + ' CP' : 'sin CP'}</b>${o.chance != null ? `<span class="muted"> · ${fmtChance(o.chance)}</span>` : ''}</span>`;
        }).join('');
        const bestTxt = bestList.map(o => `${o.label} (+${fmt(o.cpAvg)} CP${o.chance != null ? ' · ' + fmtChance(o.chance) : ''})`).join(' · ');
        const srcTxt = sa.source === 'tabla' ? `Tabla de soulbind${sa.tier ? ' · ' + esc(sa.tier.label) : ''}` : 'Modelo empírico';
        soulOptionsHtml = `<details style="margin-top:5px"><summary class="muted" style="cursor:pointer;font-size:11px">Ver ${sa.options.length} líneas posibles de Soul Add · ${withCp.length} dan CP, ${noCp.length} no · media +${fmt(sa.estimatedCp || 0)} CP (si toca línea con CP: +${fmt(sa.avgIfCp || 0)} CP)</summary>${bestTxt ? `<div style="font-size:11px;margin-top:5px"><span class="good-tag">Buenas</span> ${esc(bestTxt)} <span class="muted">· ${srcTxt}; el % es la probabilidad de cada línea y la media no se pondera por ella. «Guía» marca las líneas recomendadas por la guía PvE de Kanonxo para esta ranura.</span></div>` : ''}<div class="gear-stats" style="margin-top:6px">${chips}</div></details>`;
      }
      const pvpLines = (g.pvpSteps || []).length ? `<div class="divider"></div><div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;font-weight:700;margin-bottom:5px">Potencial de Abismo (PvP, estimado)</div>${g.pvpSteps.slice(0, 2).map(st => `<div class="gear-detail-row"><span>${esc(st.fromLabel)} → ${esc(st.toLabel)} · ${esc(st.diffText || '')}</span><b>+${fmt(st.cpDelta)} CP · ${fmt(Math.round(st.cost?.abyssPoints || 0))} P. Abismo</b></div>`).join('')}` : '';
      const soulLine = sa ? `<div class="gear-detail-row"><span>Línea de alma adicional (Soul Add)</span><b>${sa.alreadyAdded ? `<span class="green">Ya añadida</span>${sa.totalOptions ? ` · <span class="muted" style="font-weight:500">${sa.withCpCount}/${sa.totalOptions} líneas posibles dan CP</span>` : ''}` : `Disponible · ${fmtK(sa.cost?.kinah || 1000000)} Kinah + ${sa.cost?.materials?.[0]?.perTry || 2} × Piedra filosofal · media estimada +${fmt(sa.estimatedCp || 0)} CP${sa.totalOptions ? ` (${sa.withCpCount}/${sa.totalOptions} líneas posibles dan CP)` : ''}`}</b></div>${soulOptionsHtml}` : '';
      detail = `<div class="gear-detail">
        <div><div class="glass-label muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;font-weight:700;margin-bottom:5px">Estadísticas actuales</div><div class="gear-stats">${stats || '<span class="muted">Sin datos</span>'}</div></div>
        ${soulBlock}
        ${ns ? `<div><div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;font-weight:700;margin-bottom:5px">Cambio en ${esc(ns.toLabel)} <span class="green">(+${fmt(ns.cpDelta)} CP)</span></div><div class="diff-list">${diffLines || '<span class="muted">Sin cambios de stats</span>'}</div></div>` : ''}
        ${ns ? (ns.costSupported ? `<div class="cost-box">
          <div class="gear-detail-row"><span>Coste total estimado</span><b>${fmt(ns.totalCost ?? ns.kinah)} Kinah <span class="muted" style="font-weight:500">(Kinah ${fmt(ns.kinah)} + materiales ${fmt(ns.materialsMarketValue || 0)})</span></b></div>
          ${ns.inventoryKnown ? `<div class="gear-detail-row"><span>Con tu inventario (Kinah a gastar)</span><b class="${ns.canWithInventory?.ok ? '' : 'red'}">${fmt(ns.netKinahCost)} Kinah${ns.canWithInventory && !ns.canWithInventory.ok ? ' · ' + esc(ns.canWithInventory.reasons[0] || '') : ''}</b></div>` : '<div class="gear-detail-row"><span>Inventario</span><b class="muted">No disponible para personajes importados</b></div>'}
          ${matRows ? `<div class="mat-list">${matRows}</div>` : ''}
          <div class="gear-detail-row"><span>Probabilidad base · ${ns.destructive ? 'intentos por éxito en el nivel' : 'intentos esperados'} · coste/intento</span><b>${ns.baseRate != null ? fmt(ns.baseRate, 0) + '%' : '—'} · ${ns.tries != null ? fmt(ns.tries, 2) : '—'} · ${fmtK(ns.kinahPerTry)} Kinah</b></div>
          ${riskDetailHtml(ns)}
          ${ns.hasUnvalued ? `<div class="muted" style="font-size:11px">Materiales ligados sin precio de mercado (no incluidos en el coste total): ${esc((ns.unvaluedMaterials || []).join(', '))}.</div>` : ''}
          ${ns.costNote ? `<div class="note-box warn">${icon('info')} ${esc(ns.costNote)}</div>` : ''}</div>` : `<div class="note-box warn">${icon('info')} ${esc(ns.costReason || 'Coste no disponible en la tabla pública.')} Este paso se muestra a título informativo y no entra en el ranking por Kinah/CP.</div>`) : ''}
        ${pvpLines}
        ${soulLine}
        <div class="gear-detail-row"><span>Ranura · tipo</span><b>${esc(g.slotLabel)} · ${esc(g.categoryEs)} · ${esc(g.gradeEs)}</b></div>
        ${g.magicStoneSlotCount ? `<div class="gear-detail-row"><span>Piedras de maná / sagradas</span><b>${(g.manastoneStats || []).length} / ${g.magicStoneSlotCount} · ${(g.godstoneStats || []).length}/${g.godstoneSlotCount || 0} sagradas</b></div>` : ''}
      </div>`;
    }
    const paramNow = Number(g.currentParam) || 0, paramMax = Math.max(1, Number(g.maxParam) || 1);
    const progPct = Math.max(0, Math.min(100, paramNow / paramMax * 100));
    return `<article class="gear-card ${open ? 'open' : ''} g-${esc(g.grade)}">
      <div class="gear-head">
        ${itemIcon(g, 'lg')}
        <div class="gear-title-wrap">
          <div class="gear-name grade-text g-${esc(g.grade)}">${esc(g.name)}</div>
          <div class="gear-slot">${esc(g.slotLabel)}${g.categoryEs && !String(g.slotLabel).toLowerCase().includes(String(g.categoryEs).toLowerCase()) ? ' · ' + esc(g.categoryEs) : ''} ${g.itemLevelPiece ? `· IL pieza ${g.itemLevelPiece}` : ''} ${g.exceed > 0 ? `<span class="chip tiny gold">Amp ${g.exceed}/${g.maxExceed}</span>` : ''} ${(g.manastoneStats || []).length ? `<span class="chip tiny">${(g.manastoneStats || []).length} maná</span>` : ''}</div>
        </div>
        <div class="gear-plus num">${esc(g.currentLabel)}${g.currentParam > (g.maxEnchant || 15) ? `<small>base +${g.maxEnchant || 15}</small>` : `<small>${esc(g.gradeEs)}</small>`}</div>
      </div>
      <div class="gear-stats">${stats || '<span class="muted">Sin estadísticas principales</span>'}</div>
      <div class="gear-prog" title="Progreso de mejora de la pieza: ${esc(g.currentLabel)} de ${esc(g.maxParam)}"><span class="gear-prog-cur">${esc(g.currentLabel)}</span>${vbar(progPct, progPct >= 100 ? 'green' : 'blue')}<span class="gear-prog-pct num">${fmt(progPct, 0)} %</span></div>
      ${nextHtml}
      <button class="gear-expand-btn" data-action="gear-toggle" data-slot="${g.slot}">${open ? 'Ocultar detalle' : 'Ver detalle'} ${icon('chevron')}</button>
      ${detail}
    </article>`;
  }

  // ===== MEJORAS =====
  VIEW_RENDER.mejoras = (d) => {
    const c = d.character, u = d.upgrades, res = d.resources;
    const U = state.upgrades;
    const isRuneOpt = (o) => [23, 24].includes(Number(o.slot)) || String(o.subCategory || '').toLowerCase() === 'rune' || /clash rune|runa de enfrentamiento/i.test(String(o.itemName || ''));
    const modeOptions = [{ id: 'next', label: 'Solo siguiente paso' }, { id: 'all', label: 'Ruta completa' }];
    // Las runas de enfrentamiento (destructivas, con pergaminos ligados) son opcionales: fuera del ranking por defecto.
    const poolAll = (U.mode === 'next' ? u.all.filter(o => o.isNext) : u.all).filter(o => o.costSupported && o.cpDelta > 0);
    const pool = U.runes ? poolAll : poolAll.filter(o => !isRuneOpt(o));
    const catFilters = [{ id: 'all', label: 'Todo' }, { id: 'weapons', label: 'Armas' }, { id: 'armor', label: 'Armadura' }, { id: 'accessories', label: 'Accesorios' }, { id: 'arcana', label: 'Otros' }];
    let rows = pool;
    if (U.cat !== 'all') rows = rows.filter(o => optCat(o) === U.cat);
    const sorters = {
      kinahPerCP: (a, b) => a.kinahPerCP - b.kinahPerCP || b.cpDelta - a.cpDelta,
      cpPerMillion: (a, b) => b.cpPerMillion - a.cpPerMillion,
      cpDelta: (a, b) => b.cpDelta - a.cpDelta,
      kinah: (a, b) => (a.totalCost ?? a.kinah) - (b.totalCost ?? b.kinah),
    };
    rows.sort(sorters[U.sort] || sorters.kinahPerCP);
    const maxCp = Math.max(1, ...rows.map(r => r.cpDelta));
    const catCounts = { all: pool.length };
    ['weapons', 'armor', 'accessories', 'arcana'].forEach(k => catCounts[k] = pool.filter(o => optCat(o) === k).length);

    const tableRows = rows.map((o, i) => {
      const bar = Math.max(4, Math.round((o.cpDelta / maxCp) * 100));
      const total = o.totalCost ?? o.kinah;
      const mats = o.materials || [];
      const matLine = mats.length ? mats.map(m => `${fmt(Math.ceil((m.expected || 0) - 1e-6))} × ${shortMat(m.name)}${m.marketPrice ? ` (${fmtK(m.marketPrice)})` : ''}`).join(' + ') : '—';
      const affHtml = mats.map(m => {
        if (!m.tracked || m.have == null) return '';
        const need = Math.max(0, Math.ceil((m.expected || 0) - 1e-6)); const have = m.have || 0;
        if (have >= need) return `<span class="chip tiny green" title="${esc(m.name)}: tienes ${fmt(have)}, necesitas ${fmt(need)}">✓ ${esc(shortMat(m.name))} ${fmt(have)}</span>`;
        if (m.marketPrice != null) return `<span class="chip tiny gold" title="${esc(m.name)}: tienes ${fmt(have)}, necesitas ${fmt(need)} → comprar ${fmt(need - have)} (~${fmtK((need - have) * m.marketPrice)})">comprar ${fmt(need - have)} ${esc(shortMat(m.name))}</span>`;
        return `<span class="chip tiny red" title="${esc(m.name)}: tienes ${fmt(have)}, necesitas ${fmt(need)}">✗ faltan ${fmt(need - have)} ${esc(shortMat(m.name))}</span>`;
      }).join(' ');
      const kindChip = `${isRuneOpt(o) ? '<span class="chip tiny purple" title="Runa de enfrentamiento: opcional, se destruye si falla la mejora y gasta pergaminos ligados">Runa · opcional</span> ' : ''}${o.kind === 'amplify' ? `<span class="chip tiny gold">Ampliar ${o.amplifyLevel}</span>` : `<span class="chip tiny">Mejora +1</span>`}`;
      return `<tr class="${i === 0 ? 'top1' : ''}">
        <td><span class="rank-dot r${i < 3 ? i + 1 : ''}">${i + 1}</span></td>
        <td><div class="cell-item">${gicon(o.icon, o.itemName, o.grade, 'md')}<div><div class="cell-item-name grade-text g-${esc(o.grade)}">${esc(o.itemName)}</div><div class="cell-item-sub">${esc(o.slotLabel)} · ${esc(o.gradeEs)}</div>${o.diffText ? `<div class="cell-diff">${esc(o.diffText)}</div>` : ''}</div></div></td>
        <td><div class="nowrap"><b>${esc(o.toLabel)}</b></div><div class="cell-item-sub">${kindChip}${o.itemLevelDelta ? ` IL +${o.itemLevelDelta}` : ''}${o.tries ? ` · ${fmt(o.tries, 1)} intentos` : ''}</div>${riskBadge(o) ? `<div style="margin-top:4px">${riskBadge(o)}</div>` : ''}</td>
        <td class="right"><span class="cp-big num">+${fmt(o.cpDelta)}</span><div class="mini-bar"><span style="width:${bar}%"></span></div></td>
        <td class="right"><span class="k-ratio num">${fmt(o.kinahPerCP)}</span></td>
        <td class="right num">${fmt(o.cpPerMillion)}</td>
        <td class="right"><b class="num">${fmtK(total)}</b><div class="cell-item-sub">Kinah ${fmtK(o.kinah)}${o.materialsMarketValue ? ` + mat. ${fmtK(o.materialsMarketValue)}` : ''}</div>${o.inventoryKnown ? `<div class="cell-item-sub">con inventario: ${fmtK(o.netKinahCost)} Kinah</div>` : ''}</td>
        <td class="right" style="max-width:220px"><div style="font-size:11.5px;white-space:normal;line-height:1.35">${esc(matLine)}</div><div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:3px;justify-content:flex-end">${affHtml || '<span class="cell-item-sub">sin inventario local</span>'}</div></td>
      </tr>`;
    }).join('');

    // planificador
    const p = state.plan && state.plan.character === c.key ? state.plan : null;
    let planHtml = '';
    if (state.planLoading) planHtml = `<div class="loading-inline">${icon('refresh', 'spin')} Calculando el mejor plan para ${fmtK(state.budget)} Kinah…</div>`;
    else if (state.planErr) planHtml = `<div class="note-box warn">${icon('alert')} ${esc(state.planErr)}</div>`;
    else if (p) {
      const planSteps = p.steps.map((s, i) => {
        const budgetCost = s.budgetCost ?? s.kinah;
        const extra = s.totalCost != null && Math.abs((s.totalCost || 0) - budgetCost) > 1 ? ` <span class="muted">· total ${fmtK(s.totalCost)}</span>` : '';
        return `<div class="plan-step">
          <span class="idx">${i + 1}</span>${gicon(s.icon, s.itemName, s.grade, 'md')}
          <div class="meta"><div class="nm">${esc(s.itemName)} <span class="muted">· ${esc(s.slotLabel)} · ${esc(s.toLabel)}</span> ${riskBadge(s)}</div><div class="sb">${esc(s.fromLabel)} → ${esc(s.toLabel)} · ${esc(s.diffText || '')}${s.materials && s.materials.length ? ` · ${esc(matsText(s))}` : ''}</div></div>
          <div class="val"><b>+${fmt(s.cpDelta)} CP</b>${fmtK(budgetCost)} Kinah${extra} · ${fmt(s.kinahPerCP)} K/CP</div>
          <div class="val" style="min-width:88px"><b class="gold">Acum. +${fmt(s.runningCP)} CP</b>${fmtK(s.runningKinah)} Kinah</div>
        </div>`;
      }).join('');
      planHtml = `<div class="plan-summary">
          <div class="plan-stat"><div class="l">Pasos del plan</div><div class="v num">${p.steps.length}</div></div>
          <div class="plan-stat"><div class="l">${p.useInventory ? 'Kinah a gastar (con tu inventario)' : 'Kinah gastado (comprando materiales)'}</div><div class="v num">${fmtK(p.spent)}</div></div>
          <div class="plan-stat"><div class="l">CP ganado</div><div class="v num green">+${fmt(p.totalCP)}</div></div>
          <div class="plan-stat"><div class="l">CP estimado final</div><div class="v num gold">${fmt(c.combatPower + p.totalCP)}</div></div>
        </div>
        <div class="plan-list">${planSteps || '<div class="empty-state"><b>Sin pasos posibles</b>Prueba con más presupuesto, desactiva «usar mis materiales» o revisa los costes.</div>'}</div>
        <div class="plan-note">${esc(p.note)} Presupuesto sin gastar: <b>${fmtK(p.remaining)} Kinah</b> · Materiales totales previstos: <b>${fmt(p.totalMats)}</b>${p.kinahDirect ? ` · Kinah directo de los pasos: <b>${fmtK(p.kinahDirect)}</b>` : ''}.</div>`;
    }
    const presets = [5000000, 10000000, 20000000, 50000000, 100000000];
    const presetsHtml = presets.map(v => `<button class="preset-btn" data-action="budget-preset" data-amount="${v}">${fmtK(v)}</button>`).join('');
    const invOpt = res.inventoryKnown
      ? `<label class="inv-toggle" title="Descuenta del presupuesto los materiales que ya tienes en Questlog y solo suma lo que tendrías que comprar de materiales comerciables"><input type="checkbox" id="use-inv-toggle" ${state.useInventory ? 'checked' : ''} /> <span>Usar mis materiales del inventario</span></label>`
      : `<span class="chip tiny" title="Los personajes importados no tienen inventario local de Questlog">Inventario local no disponible: se valora todo a mercado</span>`;
    const runesOpt = `<label class="inv-toggle" title="Las runas de enfrentamiento se destruyen si falla la mejora y gastan Pergamino de mejora de Runa (vinculado): no siempre son una opción. Actívalo para incluirlas en el plan y el ranking."><input type="checkbox" id="plan-runes-toggle" ${U.runes ? 'checked' : ''} /> <span>Incluir runas de enfrentamiento (opcional)</span></label>`;

    return `
      <section class="card">
        <div class="card-head" style="margin-bottom:10px">
          <div><div class="card-title">${icon('trend')} Resumen de mejoras disponibles</div><div class="card-sub">Cada paso usa el cambio real de estadísticas del objeto en la API oficial y el coste esperado de mejora/ampliación con sus materiales (catálogo de Questlog). El coste total = Kinah directo + valor de mercado de los materiales comerciables.</div></div>
          <span class="chip gold">CP estimado</span>
        </div>
        <div class="vstats vstats-4" style="margin-top:2px">
          <div class="vstat amber"><div class="vstat-l">${icon('bolt')} Siguientes pasos</div><div class="vstat-v num">${u.summary.nextCount}</div><div class="vstat-s">lo que puedes hacer ya</div></div>
          <div class="vstat blue"><div class="vstat-l">${icon('list')} Pasos con coste</div><div class="vstat-v num">${u.summary.totalSteps}</div><div class="vstat-s">ruta completa hasta el máximo</div></div>
          <div class="vstat green"><div class="vstat-l">${icon('trend')} CP potencial total</div><div class="vstat-v num">+${fmt(u.summary.totalPossibleCP)}</div><div class="vstat-s">sumando todos los pasos</div></div>
          <div class="vstat violet" title="Kinah directo ${fmt(u.summary.totalPossibleKinah)} + materiales comerciables ${fmt(u.summary.totalMaterialsMarket || 0)}"><div class="vstat-l">${icon('coins')} Coste total potencial</div><div class="vstat-v num">${fmtK(u.summary.totalPossibleCost)}</div><div class="vstat-s">Kinah directo + materiales a mercado</div></div>
        </div>
        <div class="muted" style="font-size:11.5px;margin-top:10px">Kinah directo de todos los pasos: <b>${fmtK(u.summary.totalPossibleKinah)}</b> · materiales comerciables a precio de mercado: <b>${fmtK(u.summary.totalMaterialsMarket || 0)}</b> (los materiales ligados sin mercado no se valoran en Kinah).</div>
        ${u.summary.runeSteps ? `<div class="note-box" style="margin-top:10px;font-size:11.5px">${icon('alert')} <b>Runas de enfrentamiento (opcionales, fuera de los totales):</b> ${u.summary.runeSteps} paso(s) con coste · <b>+${fmt(u.summary.runePossibleCP)} CP</b> · coste ${fmtK(u.summary.runePossibleCost)} (${fmtK(u.summary.runePossibleKinah)} Kinah directo). Se destruyen si falla la mejora y gastan Pergamino de mejora de Runa (vinculado), así que no siempre son una opción; no entran en recomendaciones, plan ni totales salvo que actives «Incluir runas de enfrentamiento».</div>` : ''}
        ${(u.summary.materialsNeeded || []).length ? `<div class="done-chips" style="margin-top:8px">${u.summary.materialsNeeded.slice(0, 8).map(m => `<span class="chip tiny" title="${esc(m.name)}">${esc(shortMat(m.name))} ×${fmt(Math.round(m.expected))}${m.marketPrice ? ' · ' + fmtK(m.marketPrice) + ' c/u' : ''}</span>`).join('')}</div>` : ''}
      </section>

      <div class="note-box warn section-gap">${icon('alert')} <b>Riesgo de mejora:</b> solo las <b>Runas de enfrentamiento</b> se destruyen si falla la mejora: desde +1→+2 tienen 80% de éxito y baja hasta 10% en +9→+10, <b>sin bonificación por fallos</b>; al fallar la runa desaparece y pierdes lo invertido. Su coste esperado ya incluye reconstruirla desde +0. El resto del equipo (armas, armadura, accesorios, ampliaciones, cinturón, amuleto y pulseras) <b>no se rompe ni baja de nivel</b> al fallar: solo consumes Kinah y materiales, y cada fallo aumenta la probabilidad del siguiente intento (+5% en +11…+15; +5/+4/+3/+2/+1% en Ampliar 1…5). <b>Las Runas de enfrentamiento son opcionales</b>: no siempre son una opción ni siempre compensa subirlas, así que no se incluyen por defecto en recomendaciones, plan ni totales; activa «Incluir runas de enfrentamiento» para verlas o planificarlas.</div>

      <section class="card planner section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('target')} Planificador por presupuesto</div><div class="card-sub">¿Cuánto Kinah quieres gastar? Reparte el presupuesto en los pasos con mejor CP por coste total, respetando el orden de cada pieza. Con «usar mis materiales» solo pagas el Kinah directo y compras los materiales comerciables que te falten; si un material ligado no te alcanza, ese paso no se incluye.</div></div>
        </div>
        <div class="budget-row">
          <div class="budget-field"><label for="budget-input">Presupuesto en Kinah</label><div class="budget-input-wrap"><input id="budget-input" class="input num" type="number" min="0" step="100000" value="${esc(state.budget)}" /></div></div>
          <div class="budget-field"><label>Atajos</label><div class="preset-btns">${presetsHtml}</div></div>
          <div class="budget-field"><label>Materiales y runas</label><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${invOpt}${runesOpt}</div></div>
          <button class="btn primary" data-action="plan-run">${icon('bolt')} Calcular plan</button>
        </div>
        ${planHtml}
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('list')} Ranking de mejoras</div><div class="card-sub">${U.mode === 'next' ? 'Solo el siguiente paso de cada pieza (lo que puedes hacer ya).' : 'Todos los pasos posibles hasta el máximo; útil para ver la ruta completa.'} ${U.cat !== 'all' ? 'Filtro de categoría activo.' : ''}</div></div>
        </div>
        <div class="controls-row">
          <div class="controls-group">
            <div class="mode-tabs">${modeOptions.map(m => `<button class="mode-tab ${U.mode === m.id ? 'active' : ''}" data-action="upg-mode" data-mode="${m.id}">${m.label}</button>`).join('')}</div>
            <div class="pill-tabs" style="margin:0">${catFilters.map(f => `<button class="pill ${U.cat === f.id ? 'active' : ''}" data-action="upg-cat" data-cat="${f.id}">${f.label}<span class="n">${catCounts[f.id] ?? 0}</span></button>`).join('')}</div>
          </div>
          <div class="controls-group">
            <label class="inv-toggle" title="Las runas de enfrentamiento se destruyen si falla la mejora y gastan Pergamino de mejora de Runa (vinculado): no siempre son una opción. Márcalo para verlas en el ranking y planificarlas."><input type="checkbox" id="inc-runes-toggle" ${U.runes ? 'checked' : ''} /> <span>Incluir runas de enfrentamiento</span></label>
            <span class="input-label">Ordenar por</span>
            <select id="upg-sort" class="select">
              <option value="kinahPerCP" ${U.sort === 'kinahPerCP' ? 'selected' : ''}>Coste total por CP (menor = mejor)</option>
              <option value="cpPerMillion" ${U.sort === 'cpPerMillion' ? 'selected' : ''}>CP por 1M de coste total (mayor = mejor)</option>
              <option value="cpDelta" ${U.sort === 'cpDelta' ? 'selected' : ''}>CP ganado (mayor = mejor)</option>
              <option value="kinah" ${U.sort === 'kinah' ? 'selected' : ''}>Coste total (menor = mejor)</option>
            </select>
          </div>
        </div>
        <div class="table-wrap upg-table">
          <table class="data-table">
            <thead><tr>
              <th style="width:36px">#</th><th>Objeto</th><th>Mejora</th><th class="right">Δ CP</th><th class="right">Coste total / CP</th><th class="right">CP / 1M</th><th class="right">Coste total estimado</th><th class="right">Materiales e inventario</th>
            </tr></thead>
            <tbody>${tableRows || `<tr><td colspan="8"><div class="empty-state"><b>Sin resultados</b>No hay pasos con coste para este filtro.</div></td></tr>`}</tbody>
          </table>
        </div>
        <div class="divider"></div>
        <div class="note-box">${icon('info')} <b>Cómo leerlo:</b> «Coste total» = Kinah directo + materiales comerciables a precio de mercado (los ligados sin mercado, como piedras de mejora o pergaminos, se muestran pero no se valoran en Kinah). «Coste total / CP» es lo que cuesta cada punto de CP (más bajo, mejor). «CP / 1M» es cuánto CP ganas por cada millón de Kinah de coste total (más alto, mejor). Las chapitas indican si te alcanza el inventario de Questlog o cuánto te faltaría comprar. Las <b>runas de enfrentamiento</b> no entran por defecto: son opcionales, se destruyen al fallar y dependen de pergaminos ligados; activa «Incluir runas de enfrentamiento» para verlas o planificarlas. ${u.summary.unsupportedCount ? `No entran en el ranking ${u.summary.unsupportedCount} pasos sin coste público (por ejemplo: ${esc((u.summary.unsupportedExamples || []).join('; '))}).` : ''}</div>
      </section>
    `;
  };

  // ===== SISTEMAS =====
  const SYS_ICON = { manastones: 'gem', souladd: 'material', soulroll: 'refresh', arcanas: 'layers', daevanion: 'shieldCheck', titulos: 'star', alas: 'compass', genus: 'target', mascotas: 'bag', skills: 'bolt', panteon: 'trophy', monolitos: 'layers', skins: 'bag', pvp: 'swords' };
  function arcanaAdvisorHtml(adv) {
    if (!adv || !adv.recommendedPve) return '';
    const pve = adv.recommendedPve, cp = adv.bestCp, pvp = adv.recommendedPvp;
    const chips = (pve.bonuses || []).map(b => `<span class="chip tiny gold" title="${esc(b.text)}">${esc(b.setName)} · ${b.piece} pc</span>`).join('');
    const changeRows = (pve.changes || []).map(p => {
      const cls = p.deltaCp >= 0 ? 'green' : 'red';
      const what = p.change === 'swap' ? `${esc(p.current?.name || '—')} → <b>${esc(p.name)}</b>`
        : p.change === 'upgrade-card' ? `${esc(p.current?.name || '—')} → <b>${esc(p.name)}</b> (${esc(p.gradeEs || '')} +${p.level})`
        : p.change === 'upgrade-level' ? `${esc(p.name)} +${p.current?.level || 0} → <b>+${p.level}</b>`
        : `<b>${esc(p.name)}</b>`;
      const fromTo = p.change === 'swap' && p.current?.setName && p.setName ? ` <span class="muted">(${esc(p.current.setName)} → ${esc(p.setName)})</span>` : '';
      return `<div class="diff-line"><span>${esc(p.kindLabel)} · ${what}${fromTo}</span><span class="cpv ${cls}">${p.deltaCp >= 0 ? '+' : ''}${fmt(p.deltaCp)} CP</span></div>`;
    }).join('');
    const bonusRows = (pve.bonuses || []).map(b => `<div class="diff-line"><span>${esc(b.setName)} · ${b.piece} piezas</span><span class="muted" style="font-family:inherit;font-size:11px;text-align:right;max-width:72%">${esc(b.text)}</span></div>`).join('');
    return `<div class="note-box" style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
      <div><b>${icon('layers')} Set de cartas recomendado (${esc(adv.roleLabel)}):</b> ${esc(pve.countsText)} · cartas <b>+${fmt(pve.totalCp)} CP</b> (ahora +${fmt(pve.currentCp)} CP) → <span class="green"><b>${pve.deltaCp >= 0 ? '+' : ''}${fmt(pve.deltaCp)} CP</b></span> de objetivo.</div>
      <div class="done-chips">${chips}</div>
      <div class="diff-list">${changeRows || '<span class="muted">Ya tienes la combinación recomendada; solo faltan niveles.</span>'}</div>
      <details><summary class="muted" style="cursor:pointer;font-size:11px">Ver pasivas del set recomendado, alternativa por CP bruto y opción PvP</summary>
        <div class="diff-list" style="margin-top:5px">${bonusRows}</div>
        <div class="muted" style="font-size:11px;margin-top:5px">Máximo CP bruto en cartas: <b>${esc(cp.countsText)}</b> (+${fmt(cp.totalCp)} CP; ${cp.deltaCp >= 0 ? '+' : ''}${fmt(cp.deltaCp)} vs ahora).</div>
        <div class="muted" style="font-size:11px;margin-top:4px">Opción PvP: <b>${esc(pvp.countsText)}</b> (+${fmt(pvp.totalCp)} CP; ${pvp.deltaCp >= 0 ? '+' : ''}${fmt(pvp.deltaCp)} vs ahora). ${esc(adv.recommendedPvpReason || '')}</div>
      </details>
      <div class="muted" style="font-size:11px">${esc(adv.recommendedPveReason || '')}</div>
    </div>`;
  }
  function pantheonMiniHtml(pn) {
    if (!pn) return '';
    const topD = (pn.deities || []).filter(d => d.cpPerPoint > 0).slice(0, 3);
    const topV = (pn.priced || []).slice(0, 3);
    const topC = (pn.bestByCp || []).slice(0, 3);
    const row = (x) => `<div class="pn-mini-row"><span class="pn-mini-name">${esc(x.shortName)}</span><span class="muted">${esc(x.statsText)}</span><b class="num green">${fmt(x.cp)} CP</b>${x.price != null ? `<span class="num gold">${fmtK(x.price)} · ${fmt(x.kinahPerCP)} K/CP</span>` : '<span class="muted">—</span>'}</div>`;
    return `<div class="pn-mini">
      <div class="pn-mini-col"><div class="pn-mini-title">${icon('star')} Mejores stats divinos</div>${topD.map(d => `<div class="pn-mini-row"><span class="pn-mini-name">${esc(d.label)}</span><b class="num green">${fmt(d.cpPerPoint, 2)} CP/pt</b></div>`).join('')}</div>
      <div class="pn-mini-col"><div class="pn-mini-title">${icon('coins')} Mejor Kinah/CP</div>${topV.map(row).join('') || '<div class="muted" style="font-size:11.5px">Sin precios en tu servidor.</div>'}</div>
      <div class="pn-mini-col"><div class="pn-mini-title">${icon('trophy')} Más CP</div>${topC.map(row).join('')}</div>
    </div>
    <div style="margin-top:8px"><button class="card-link" data-action="goto" data-view="panteon" style="padding:0;font-size:11.5px">Abrir comparativa completa de Panteón ${icon('arrow')}</button></div>`;
  }

  // ---- datos visuales de sistemas (iconos reales del juego e ilustraciones SVG) ----
  const FAMILY_ES = { intellect: 'Intelecto', feral: 'Feral', nature: 'Naturaleza', trans: 'Transformación', special: 'Especial' };
  function sysIndexMaps(d) {
    const gearByName = new Map();
    for (const g of d.gear || []) gearByName.set(String(g.name || '').toLowerCase(), g);
    const skillByName = new Map();
    for (const sk of (d.character && d.character.skills) || []) skillByName.set(String(sk.name || '').toLowerCase(), sk);
    const boardIcons = new Map();
    for (const b of (d.character && d.character.daevanionBoards) || []) boardIcons.set(String(b.name || '').toLowerCase(), playncUrl(b.icon));
    return { gearByName, skillByName, boardIcons };
  }
  function sysWidgetsHtml(s, d) {
    const m = s.meta || {};
    const maps = sysIndexMaps(d);
    const stat = (label, value, sub, cls = '', ico = '') => `<div class="vstat ${cls}"><div class="vstat-l">${ico ? icon(ico) : ''}${esc(label)}</div><div class="vstat-v num">${value}</div>${sub ? `<div class="vstat-s">${sub}</div>` : ''}</div>`;
    const icoWrap = (src, name, grade, badge, title) => `<span class="vico-wrap" title="${esc(title || name)}">${gicon(src, name, grade, 'sm')}${badge != null ? `<i class="${typeof badge === 'string' && badge.length > 2 ? 'txt' : ''}">${esc(badge)}</i>` : ''}</span>`;

    if (s.id === 'skills') {
      const shown = (m.rows || []).filter(x => Number(x.level) > 0).sort((a, b) => (Number(!!b.equipped) - Number(!!a.equipped)) || (Number(b.level) - Number(a.level))).slice(0, 18);
      const icoRow = shown.map(x => icoWrap(playncUrl(x.icon), x.name, x.type === 'stigma' ? 'Unique' : (x.type === 'passive' ? 'Rare' : 'Legend'), x.level, `${x.name} · ${x.type === 'stigma' ? 'Estigma' : (x.type === 'passive' ? 'Pasiva' : 'Activa')} · Nv. ${x.level}${x.equipped ? ' · equipada' : ''}`)).join('');
      return `<div class="vstats vstats-3">
        ${stat('Activas', '~' + fmt(m.currentActive), `margen <b class="green">+${fmt(m.potentialActive)} CP</b>`, 'amber', 'bolt')}
        ${stat('Pasivas', '~' + fmt(m.currentPassive), `margen <b class="green">+${fmt(m.potentialPassive)} CP</b>`, 'blue', 'shieldCheck')}
        ${stat('Estigmas', '~' + fmt(m.currentStigma), `margen <b class="green">+${fmt(m.potentialStigma)} CP</b> · ${fmt(m.countedStigmas)} equipados`, 'violet', 'star')}
      </div>
      ${icoRow ? `<div class="vicons">${icoRow}</div>` : ''}
      <div class="vnote">${icon('info')} Margen sin Arcanas <b>+${fmt(m.potentialCp)} CP</b> · techo con Arcanas <b>+${fmt(m.arcanaPotentialCp)} CP</b>: las cartas suben el nivel máximo de habilidades y estigmas.</div>`;
    }
    if (s.id === 'souladd') {
      const missing = (d.gear || []).filter(g => g.soulAdd && g.soulAdd.alreadyAdded === false);
      const icons = missing.slice(0, 14).map(g => icoWrap(g.icon, g.name, g.grade, '+', `${g.slotLabel} · ${g.name} · sin línea de alma · media +${fmt(g.soulAdd.estimatedCp || 0)} CP`)).join('');
      const tiers = (m.tiers || []).slice(0, 4).map(t => `<span class="chip tiny">${esc(t)}</span>`).join('');
      return `<div class="vstats vstats-4">
        ${stat('Piezas sin línea', fmt(m.count), 'pueden añadir 1 línea', 'green', 'plus')}
        ${stat('Coste por pieza', fmtK((m.costKinah || 0) / Math.max(1, m.count || 1)) + ' K', 'Kinah fijo + Piedra filosofal', 'amber', 'coins')}
        ${stat('Ganancia media', '+' + fmt(s.potentialCp) + ' CP', 'media simple por pieza', 'green', 'trend')}
        ${stat('Líneas con CP', `${fmt(m.cpSoulLines)}/${fmt(m.totalSoulLines)}`, 'el resto no da CP', '', 'layers')}
      </div>
      ${icons ? `<div class="vicons">${icons}</div>` : ''}
      ${tiers ? `<div class="vchips"><span class="vchips-l">Tabla soulbind</span>${tiers}</div>` : ''}`;
    }
    if (s.id === 'soulroll') {
      const roll = (d.gear || []).filter(g => g.soulReroll && g.soulReroll.verdict === 'reroll');
      const icons = roll.map(g => icoWrap(g.icon, g.name, g.grade, '↻', `${g.slotLabel} · ${g.name} · ${(g.soulReroll.best && g.soulReroll.best.target) ? `mejor: ${g.soulReroll.best.target.label}` : (g.soulReroll.text || '')}`)).join('');
      const total = (Number(m.piecesWithRoll) || 0) + (Number(m.piecesOk) || 0);
      const pct = total ? (Number(m.piecesOk) || 0) / total * 100 : 0;
      return `<div class="vstats vstats-3">
        ${stat('Piezas a rolear', fmt(m.piecesWithRoll), `de ${fmt(m.piecesCovered)} piezas con línea`, 'blue', 'refresh')}
        ${stat('Líneas no ideales', fmt(m.linesBad), 'a cambiar por ideales', 'amber', 'target')}
        ${stat('Margen estimado', '+' + fmt(s.potentialCp) + ' CP', 'media de las líneas objetivo', 'green', 'trend')}
      </div>
      <div class="vsplit"><span class="vsplit-l"><b class="green">${fmt(m.piecesOk)}</b> piezas ya están bien</span>${vbar(pct, 'green')}<b>${fmt(pct, 0)} %</b></div>
      ${icons ? `<div class="vicons">${icons}</div>` : ''}`;
    }
    if (s.id === 'manastones') {
      const sockets = m.sockets || [];
      const dots = sockets.map(x => `<span class="gem-dot g-${esc(x.grade || 'Common')}" title="${esc(x.slotLabel)} · ${esc(x.item || '')} · ${esc(x.name)} +${esc(x.value)} (${esc(x.gradeName || x.grade || '')}) · ${fmt(x.cp)} CP${x.gain > 0 ? ` → mejor ${esc(x.bestValueText || '')} (+${fmt(x.gain)} CP)` : ''}"></span>`).join('');
      const god = (m.godstones || []).map(g => `<span class="chip tiny" title="${esc(g.item || '')} · ${esc(g.name || '')}">${esc(String(g.name || '').replace(/^Theostone:\s*/i, ''))}</span>`).join('');
      return `<div class="vstats vstats-4">
        ${stat('Piedras', `${fmt(m.filledSlots)}/${fmt(m.totalSlots)}`, m.emptySlots ? `<b class="red">${fmt(m.emptySlots)} huecos libres</b>` : 'sin huecos libres', 'violet', 'gem')}
        ${stat('Sagradas', `${fmt((m.godstones || []).length)}`, 'Theostones equipados', 'amber', 'star')}
        ${stat('Actual', '~' + fmt(s.currentCp), 'CP de las piedras', '', 'chart')}
        ${stat('Margen', '+' + fmt(s.potentialCp) + ' CP', 'mejorar tiradas bajas', 'green', 'trend')}
      </div>
      <div class="gem-grid" title="Cada cuadradito es una piedra de maná; el color indica su rareza">${dots}</div>
      ${god ? `<div class="vchips"><span class="vchips-l">Sagradas</span>${god}</div>` : ''}`;
    }
    if (s.id === 'arcanas') {
      const adv = m.advisor || null; const rec = adv && adv.recommendedPve;
      const cards = (m.cards || []).map(c => {
        const g = maps.gearByName.get(String(c.name || '').toLowerCase());
        return `<div class="arc-card" title="${esc(c.slotLabel)} · ${esc(c.name)} · ${esc(c.setName || '')} · +${fmt(c.cp)} CP">
          <div class="arc-card-art">${gicon(g && g.icon, c.name, g ? g.grade : 'Unique', 'md')}</div>
          <div class="arc-card-kind">${esc(c.kindLabel || '')}</div>
          <div class="arc-card-name">${esc(c.name)}</div>
          <div class="arc-card-meta"><span>+${fmt(c.level)}</span><b class="num">${fmt(c.cp)} CP</b></div>
        </div>`;
      }).join('');
      const recHtml = rec ? `<div class="sys-vbanner"><div class="sys-vbanner-main"><b>Set recomendado (${esc(adv.roleLabel || 'DPS')}):</b> ${esc(rec.countsText)} <span class="chip tiny ${rec.deltaCp >= 0 ? 'green' : 'red'}">${rec.deltaCp >= 0 ? '+' : ''}${fmt(rec.deltaCp)} CP</span></div><div class="vchips">${(rec.bonuses || []).map(b => `<span class="chip tiny gold" title="${esc(b.text)}">${esc(b.setName)} · ${b.piece} pc</span>`).join('')}</div></div>` : '';
      return `<div class="arc-row">${cards}</div>${recHtml}`;
    }
    if (s.id === 'daevanion') {
      const boards = m.boards || [];
      const rows = boards.map(b => {
        const n = Number(b.open || 0), t = Number(b.total || 0) || 1;
        const pct = Math.max(0, Math.min(100, n / t * 100));
        const ic = maps.boardIcons.get(String(b.name || '').toLowerCase()) || null;
        const closed = Number(b.closedCp || 0);
        return `<div class="dae-board" title="${esc(b.name)} · ${fmt(n)}/${fmt(t)} nodos abiertos · ${closed ? `+${fmt(closed)} CP restantes` : 'completo'}">
          ${gicon(ic, b.name, 'Legend', 'sm')}
          <div class="dae-main"><div class="dae-top"><b>${esc(b.name)}</b><span class="num">${fmt(n)}/${fmt(t)}</span></div>${vbar(pct, closed > 0 ? 'blue' : 'green')}<div class="dae-sub">${closed > 0 ? `<b class="green">+${fmt(closed)} CP</b> por abrir` : '<span class="muted">Completo</span>'}${b.poolRemaining != null && b.pool ? ` · puntos ${fmt(b.poolSpent)}/${fmt(b.poolCap)}` : ''}</div></div>
        </div>`;
      }).join('');
      return `<div class="dae-grid">${rows}</div>`;
    }
    if (s.id === 'titulos') {
      const eq = (m.equipped || []).map(e => `<div class="ttl-card"><div class="ttl-cat">${esc(e.catName || 'Título')}</div><div class="ttl-name">${esc(e.name)}</div><div class="ttl-cp num">+${fmt(e.cp)} CP</div></div>`).join('');
      const owned = Number(m.ownedCount || 0), rem = Number(m.remainingCount || 0), tot = owned + rem;
      const pct = tot ? owned / tot * 100 : 0;
      return `<div class="ttl-row">${eq}</div>
        <div class="vsplit"><span class="vsplit-l">Colección: <b>${fmt(owned)}</b> de ${fmt(tot)} títulos</span>${vbar(pct, 'amber')}<b>${fmt(pct, 0)} %</b></div>
        <div class="vnote">${icon('info')} Bonus de colección restante: <b class="green">+${fmt(s.potentialCp)} CP</b> aprox. · títulos equipados ~${fmt(s.currentCp)} CP · colección actual ~${fmt(m.ownedCollectionCp)} CP.</div>`;
    }
    if (s.id === 'alas') {
      const top = (m.classTop || []).map(x => `<span class="chip tiny gold">${esc(x.name)} · ${fmt(x.pct)} %</span>`).join('');
      return `<div class="wing-hero">
        <div class="wing-art">${m.icon ? `<img src="${esc(m.icon)}" alt="" loading="lazy">` : sysArt('alas')}</div>
        <div class="wing-info">
          <div class="vstat-l">Ala equipada</div>
          <div class="wing-name">${esc(m.equippedName || String(s.summary || '').split(' · ')[0] || '—')}</div>
          <div class="vstats vstats-3" style="margin-top:8px">
            ${stat('Actual', '~' + fmt(s.currentCp), 'efecto equipado + Owned', 'blue', 'star')}
            ${stat('Alas poseídas', fmt(m.ownedCount || 0), 'colección', 'amber', 'layers')}
            ${stat('Margen', '+' + fmt(s.potentialCp || 0) + ' CP', 'mejor ala poseída', 'green', 'trend')}
          </div>
          ${top ? `<div class="vchips" style="margin-top:8px"><span class="vchips-l">Top de tu clase (KR)</span>${top}</div>` : ''}
        </div>
      </div>`;
    }
    if (s.id === 'genus') {
      const fams = ['intellect', 'feral', 'nature', 'trans', 'special'];
      const agg = {};
      for (const sl of (m.slots || [])) {
        const k = sl.family; if (!agg[k]) agg[k] = { cp: 0, gain: 0, slots: 0, bis: 0 };
        agg[k].cp += Number(sl.cp) || 0; agg[k].gain += Number(sl.gain) || 0; agg[k].slots++; if (sl.isBis) agg[k].bis++;
      }
      const maxV = Math.max(1, ...Object.values(agg).map(a => a.cp + a.gain));
      const fic = m.familyIcons || {};
      const tiles = fams.filter(f => agg[f]).map(f => {
        const a = agg[f];
        return `<div class="fam-card" title="${esc(FAMILY_ES[f] || f)} · ${a.slots} ranuras · ${a.bis} BIS · actual ~${fmt(a.cp)} CP · margen +${fmt(a.gain)} CP">
          ${gicon(fic[f], FAMILY_ES[f] || f, 'Legend', 'sm')}
          <div class="fam-main"><div class="fam-top"><b>${esc(FAMILY_ES[f] || f)}</b><span class="num">~${fmt(a.cp)} CP</span></div>${vbar((a.cp + a.gain) / maxV * 100, 'green')}<div class="fam-sub">margen <b class="green">+${fmt(a.gain)} CP</b> · ${a.slots} ranuras · ${a.bis} BIS</div></div>
        </div>`;
      }).join('');
      return `<div class="fam-grid">${tiles}</div>`;
    }
    if (s.id === 'mascotas') {
      const fams = m.byFamily || [];
      const maxV = Math.max(1, ...fams.map(f => (Number(f.currentCp) || 0) + (Number(f.potentialCp) || 0)));
      const famRows = fams.map(f => `<div class="fam-card" title="${esc(FAMILY_ES[f.fam] || f.fam)} · ${fmt(f.owned)} mascotas · ${fmt(f.withStats)} con stats · actual ~${fmt(f.currentCp)} CP · margen +${fmt(f.potentialCp)} CP">
        ${gicon(f.icon, FAMILY_ES[f.fam] || f.fam, 'Legend', 'sm')}
        <div class="fam-main"><div class="fam-top"><b>${esc(FAMILY_ES[f.fam] || f.fam)}</b><span class="num">~${fmt(f.currentCp)} CP</span></div>${vbar(((Number(f.currentCp) || 0) + (Number(f.potentialCp) || 0)) / maxV * 100, 'amber')}<div class="fam-sub">${fmt(f.owned)} mascotas (${fmt(f.withStats)} con stats) · margen <b class="green">+${fmt(f.potentialCp)} CP</b></div></div>
      </div>`).join('');
      const pets = (m.pets || []).slice(0, 12);
      const petRow = pets.map(p => icoWrap(p.icon, p.name, 'Legend', p.level, `${p.name} · Nv. ${p.level} · ~${fmt(p.cp)} CP${p.nextGain > 0 ? ` · siguiente nivel +${fmt(p.nextGain)} CP` : ''}`)).join('');
      return `<div class="fam-grid">${famRows}</div>${petRow ? `<div class="vicons">${petRow}</div>` : ''}`;
    }
    if (s.id === 'panteon') return pantheonMiniHtml(m);
    if (s.id === 'pvp') {
      const steps = (m.perGear || []).length;
      return `<div class="vstats vstats-3">
        ${stat('Mejoras PvP', fmt(steps), 'por pieza con Puntos de Abismo', 'red', 'swords')}
        ${stat('Coste total', m.abyss != null ? fmtK(m.abyss) + ' P. Abismo' : '—', m.haveAP != null ? `tienes ${fmt(m.haveAP)}` : 'moneda PvP', 'violet', 'coins')}
        ${stat('CP en el modelo', '0 CP', 'las stats PvP no cuentan CP Global', 'muted', 'info')}
      </div>
      <div class="vnote">${icon('info')} Se muestra aparte porque cuesta Puntos de Abismo, no Kinah, y no suma al potencial total.</div>`;
    }
    if (s.id === 'monolitos') {
      const dets = (s.details || []).filter(x => /Monolito #/i.test(x.label || ''));
      const tiles = dets.map(x => {
        const id = (/Monolito #(\d+)/i.exec(x.label || '') || [])[1] || '?';
        const tok = (/^([\d.,]+)\s*tokens/i.exec(x.text || '') || [])[1] || '0';
        const n = Number(String(tok).replace(/\./g, '').replace(',', '.')) || 0;
        return `<div class="mono-tile"><div class="mono-art">${sysArt('monolitos')}</div><div class="mono-main"><div class="mono-id">Monolito #${esc(id)}</div><div class="mono-tok num">${fmt(n)} <small>tokens</small></div></div></div>`;
      }).join('');
      return `<div class="mono-grid">${tiles}</div>`;
    }
    if (s.id === 'skins') {
      return `<div class="vnote">${icon('info')} ${esc((s.details && s.details[1] && s.details[1].text) || 'Sin colección local de apariencias para este personaje.')}</div>`;
    }
    return '';
  }

  // --- Líneas de alma: sistema combinado (Soul Add + Qué rolear) con opción de separarlos ---
  function soulActionGearIcon(a, d) {
    const gear = (d && d.gear) || [];
    const g = (a.itemName && gear.find(x => x && String(x.name || '').toLowerCase() === String(a.itemName).toLowerCase())) || (a.slot != null && gear.find(x => x && Number(x.slot) === Number(a.slot)));
    const icon = (g && g.icon) || a.icon || null;
    const grade = (g && g.grade) || a.grade || '';
    const name = (g && g.name) || a.itemName || a.slotLabel || '?';
    return gicon(icon, name, grade, 'sm');
  }
  function sysActionHtml(a, d, sysId) {
    const kind = a.kind || '';
    if (d && kind === 'soul-reroll' && a.fromLabel && a.toLabel) {
      const meta = [a.chance != null ? `${fmt(a.chance, 1)} % de salida` : '', a.targetCpAvg ? `media +${fmt(a.targetCpAvg)} CP` : '', a.targetCpMax ? `máx. +${fmt(a.targetCpMax)} CP` : '', 'Sync / Reset'].filter(Boolean).join(' · ');
      return `<div class="sys-vact soul">
        <span class="sys-vact-ico">${soulActionGearIcon(a, d)}</span>
        <div class="sys-vact-main">
          <div class="sys-vact-kicker">Rolear · ${esc(a.slotLabel || 'Pieza')}${a.itemName ? ` · <b>${esc(a.itemName)}</b>` : ''}</div>
          <div class="sys-vact-line"><b class="red">${esc(a.fromLabel)}</b> <span class="sys-vact-arrow">→</span> <b class="green">${esc(a.toLabel)}</b></div>
          <div class="sys-vact-meta">${esc(meta)}</div>
          ${a.detail ? `<details class="sys-vact-more"><summary>Más detalles</summary><div class="sys-vact-detail">${esc(a.detail)}</div></details>` : ''}
        </div>
        <div class="sys-vact-gain">${a.cpGain != null ? `<b class="num">+${fmt(a.cpGain)}</b><small>CP</small>` : '<b class="muted">—</b>'}</div>
      </div>`;
    }
    if (d && kind === 'soul-add') {
      const meta = [a.toLabel ? `Mejor posible: ${a.toLabel}${a.targetCpAvg ? ` +${fmt(a.targetCpAvg)} CP` : ''}${a.chance != null ? ` (${fmt(a.chance, 1)} %)` : ''}` : '', a.withCpCount != null && a.optionsCount != null ? `${a.withCpCount}/${a.optionsCount} líneas dan CP` : '', `media +${fmt(a.cpGain || 0)} CP`].filter(Boolean).join(' · ');
      return `<div class="sys-vact soul">
        <span class="sys-vact-ico">${soulActionGearIcon(a, d)}</span>
        <div class="sys-vact-main">
          <div class="sys-vact-kicker">Soul Add · ${esc(a.slotLabel || 'Pieza')}${a.itemName ? ` · <b>${esc(a.itemName)}</b>` : ''}</div>
          <div class="sys-vact-line"><b class="green">Añadir línea de alma</b></div>
          <div class="sys-vact-meta">${esc(meta)}</div>
          ${a.costText ? `<div class="sys-vact-cost">${icon('coins')} ${esc(a.costText)}</div>` : ''}
          ${a.detail ? `<details class="sys-vact-more"><summary>Más detalles</summary><div class="sys-vact-detail">${esc(a.detail)}</div></details>` : ''}
        </div>
        <div class="sys-vact-gain">${a.cpGain != null ? `<b class="num">+${fmt(a.cpGain)}</b><small>CP</small>` : '<b class="muted">—</b>'}</div>
      </div>`;
    }
    return `<div class="sys-vact">
      <div class="sys-vact-main">
        <div class="sys-vact-title">${esc(a.title)} ${a.estimated && a.cpGain != null ? '<span class="chip tiny gold">estimado</span>' : ''}${a.requiresArcana ? '<span class="chip tiny purple">requiere Arcanas</span>' : (a.tier === 'alta' ? '<span class="chip tiny green">prioridad alta</span>' : '')}${a.qualitative ? '<span class="chip tiny">sin CP público</span>' : ''}</div>
        ${a.detail ? `<div class="sys-vact-detail">${esc(a.detail)}</div>` : ''}
        ${a.costText ? `<div class="sys-vact-cost">${icon('coins')} ${esc(a.costText)}</div>` : ''}
      </div>
      <div class="sys-vact-gain">${a.cpGain != null ? `<b class="num">+${fmt(a.cpGain)}</b><small>CP</small>` : '<b class="muted">—</b>'}</div>
    </div>`;
  }
  function soulWidgetsHtml(s, d) {
    const add = s.meta && s.meta.add, roll = s.meta && s.meta.roll;
    const block = (sys, key, title, desc) => {
      if (!sys) return '';
      const info = SYS_META[key];
      return `<div class="soul-block" style="--h1:${info.hue};--h2:${info.hue2}">
        <div class="soul-block-head">
          <span class="soul-block-art">${sysArt(key)}</span>
          <div class="soul-block-t"><b>${esc(title)}</b><small>${esc(desc)}</small></div>
          <span class="chip tiny green">+${fmt(sys.potentialCp || 0)} CP</span>
        </div>
        <div class="soul-block-body">${sysWidgetsHtml(sys, d)}</div>
      </div>`;
    };
    const addCount = add && add.meta && add.meta.count != null ? fmt(add.meta.count) : '—';
    const rollCount = roll && roll.meta && roll.meta.piecesWithRoll != null ? fmt(roll.meta.piecesWithRoll) : '—';
    return `<div class="soul-duo">
      ${block(add, 'souladd', `Soul Add · añadir línea (${addCount} piezas)`, 'Línea nueva en piezas que aún no la tienen')}
      ${block(roll, 'soulroll', `Qué rolear · Sync / Reset (${rollCount} piezas)`, 'Cambiar líneas no ideales por ideales de la guía')}
    </div>`;
  }
  function soulGroupActionsHtml(sys, title, desc, key, d) {
    if (!sys) return '';
    const acts = sys.actions || []; if (!acts.length) return '';
    const info = SYS_META[key];
    const top = acts.slice(0, 3).map(a => sysActionHtml(a, d, key)).join('');
    const rest = acts.length > 3 ? `<details class="sys-vfold sys-vmore"><summary>Ver las ${acts.length - 3} acciones restantes de ${esc(title)}</summary><div class="sys-vactions">${acts.slice(3).map(a => sysActionHtml(a, d, key)).join('')}</div></details>` : '';
    return `<div class="soul-act-group" style="--h1:${info.hue};--h2:${info.hue2}">
      <div class="soul-act-head"><span class="soul-act-tag">${esc(title)}</span><span class="muted">${esc(desc)}</span><span class="chip tiny">${acts.length} acciones</span></div>
      <div class="sys-vactions">${top}</div>${rest}
    </div>`;
  }
  function soulCardHtml(s, d, opts = {}) {
    const isolated = !!opts.isolated;
    const add = s.meta.add, roll = s.meta.roll;
    const info = SYS_META.soul;
    const style = `--h1:${info.hue};--h2:${info.hue2}`;
    const pot = Number(s.potentialCp) || 0;
    const totalActs = (add ? (add.actions || []).length : 0) + (roll ? (roll.actions || []).length : 0);
    const foldDetails = (sys, title) => {
      if (!sys || !(sys.details || []).length) return '';
      return `<details class="sys-vfold" ${isolated ? 'open' : ''}><summary>${icon('list')} Detalles ${esc(title)} (${sys.details.length})</summary><div class="sys-detail-list">${sys.details.map(x => `<div class="sys-detail-row"><span class="sys-detail-label">${esc(x.label || '')}</span><span class="sys-detail-text">${esc(x.text || '')}</span></div>`).join('')}</div></details>`;
    };
    const allNotes = [...((add && add.notes) || []), ...((roll && roll.notes) || [])];
    const notes = allNotes.length ? `<details class="sys-vfold" ${isolated ? 'open' : ''}><summary>${icon('info')} Cómo se calcula y notas (${allNotes.length})</summary><div class="sys-notes">${allNotes.map(n => `<div>· ${esc(n)}</div>`).join('')}</div></details>` : '';
    return `<article class="sys-vcard soul-combined ${isolated ? 'isolated' : ''}" data-sys="soul" style="${style}">
      <div class="sys-vcover">
        <div class="sys-vcover-art">${sysArt('soul')}</div>
        <div class="sys-vcover-main">
          <div class="sys-vkicker"><span>Equipo</span><i></i><span>Soul Add + Qué rolear</span></div>
          <div class="sys-vname">Líneas de alma</div>
          <div class="sys-vsum">${esc(s.summary || '')}</div>
          <div class="sys-vchips"><span class="chip tiny green">Soul Add: ${add ? (add.actions || []).length : 0} acciones</span><span class="chip tiny blue">Qué rolear: ${roll ? (roll.actions || []).length : 0} acciones</span></div>
        </div>
        <div class="sys-vscore">
          <div class="sys-vscore-l">Margen estimado</div>
          <div class="sys-vscore-v num">+${fmt(pot)} <small>CP</small></div>
          <div class="sys-vscore-btns">
            <button class="btn small ghost sys-vbtn" data-action="sys-filter" data-sys="${isolated ? 'all' : 'soul'}">${isolated ? 'Ver todos' : 'Aislar'}</button>
            <button class="btn small ghost sys-vbtn" data-action="sys-soul-split" data-val="1" title="Ver Soul Add y Qué rolear como dos sistemas separados">${icon('layers')} Separar</button>
          </div>
        </div>
      </div>
      <div class="sys-vwidgets">${soulWidgetsHtml(s, d)}</div>
      ${totalActs ? `<div class="sys-vactions-wrap soul-acts">
        <div class="sys-vsection">${icon('bolt')} <b>Qué hacer</b> <span class="chip tiny gold">${totalActs} acciones</span></div>
        ${soulGroupActionsHtml(add, 'Soul Add', 'Añadir una línea de alma nueva', 'souladd', d)}
        ${soulGroupActionsHtml(roll, 'Qué rolear', 'Sync / Reset de las líneas actuales', 'soulroll', d)}
      </div>` : ''}
      ${(foldDetails(add, 'Soul Add') || foldDetails(roll, 'Qué rolear') || notes) ? `<div class="sys-vfolds">${foldDetails(add, 'Soul Add')}${foldDetails(roll, 'Qué rolear')}${notes}</div>` : ''}
    </article>`;
  }

  function sysVCardHtml(s, d, opts = {}) {
    if (s.id === 'soul' && s.meta && s.meta.add && s.meta.roll) return soulCardHtml(s, d, opts);
    const isolated = !!opts.isolated;
    const info = sysMetaOf(s);
    const style = `--h1:${info.hue};--h2:${info.hue2}`;
    const pot = s.potentialCp != null ? Number(s.potentialCp) : null;
    const cur = s.currentCp != null ? Number(s.currentCp) : null;
    const actions = s.actions || [];
    const actHtml = (a) => sysActionHtml(a, d, s.id);
    const topActions = actions.slice(0, 3).map(actHtml).join('');
    const restActions = actions.length > 3 ? `<details class="sys-vfold sys-vmore"><summary>Ver las ${actions.length - 3} acciones restantes</summary><div class="sys-vactions">${actions.slice(3).map(actHtml).join('')}</div></details>` : '';
    const details = (s.details || []).length ? `<details class="sys-vfold" ${isolated ? 'open' : ''}><summary>${icon('list')} Detalles (${s.details.length})</summary><div class="sys-detail-list">${s.details.map(x => `<div class="sys-detail-row"><span class="sys-detail-label">${esc(x.label || '')}</span><span class="sys-detail-text">${esc(x.text || '')}</span></div>`).join('')}</div></details>` : '';
    const notes = (s.notes || []).length ? `<details class="sys-vfold" ${isolated ? 'open' : ''}><summary>${icon('info')} Cómo se calcula y notas (${s.notes.length})</summary><div class="sys-notes">${s.notes.map(n => `<div>· ${esc(n)}</div>`).join('')}</div></details>` : '';
    const widgets = sysWidgetsHtml(s, d);
    const totalV = cur != null && pot != null ? cur + pot : 0;
    const barHtml = totalV > 0 ? `<div class="sys-vprogress" title="Parte actual y margen estimado del sistema"><span class="sys-vprog-cur" style="width:${(cur / totalV * 100).toFixed(1)}%"></span><span class="sys-vprog-pot" style="width:${(pot / totalV * 100).toFixed(1)}%"></span></div>
      <div class="sys-vprog-legend"><span><i class="dot cur"></i>Actual ~${fmt(cur)} CP</span><span><i class="dot pot"></i>Margen +${fmt(pot)} CP</span></div>` : '';
    const chips = [
      s.status === 'nodata' ? '<span class="chip tiny">No cuantificable</span>' : '',
      s.id === 'pvp' ? '<span class="chip tiny purple">Otra moneda · no suma</span>' : '',
      s.id === 'panteon' ? '<span class="chip tiny gold">Compra con Kinah</span>' : '',
      s.countInTotal && s.quantifiable && Number(s.potentialCp) === 0 ? '<span class="chip tiny green">Al día</span>' : '',
    ].filter(Boolean).join('');
    return `<article class="sys-vcard ${isolated ? 'isolated' : ''}" data-sys="${esc(s.id)}" style="${style}">
      <div class="sys-vcover">
        <div class="sys-vcover-art">${sysArt(s.id)}</div>
        <div class="sys-vcover-main">
          <div class="sys-vkicker"><span>${esc(info.tag)}</span><i></i><span>${esc(info.sub)}</span></div>
          <div class="sys-vname">${esc(s.name)}</div>
          <div class="sys-vsum">${esc(s.summary || '')}</div>
          ${chips ? `<div class="sys-vchips">${chips}</div>` : ''}
        </div>
        <div class="sys-vscore">
          <div class="sys-vscore-l">${pot != null && pot > 0 ? 'Margen estimado' : (s.quantifiable ? 'Estado' : 'Sin CP público')}</div>
          <div class="sys-vscore-v num">${pot != null && pot > 0 ? `+${fmt(pot)} <small>CP</small>` : (s.id === 'panteon' ? `${fmt((s.meta && s.meta.totalCount) || 0)} <small>piezas</small>` : (cur != null ? `${fmt(cur)} <small>CP</small>` : '—'))}</div>
          <button class="btn small ghost sys-vbtn" data-action="sys-filter" data-sys="${isolated ? 'all' : esc(s.id)}">${isolated ? 'Ver todos' : 'Aislar'}</button>
          ${state.sysSoulSplit && (s.id === 'souladd' || s.id === 'soulroll') ? `<button class="btn small ghost sys-vbtn" data-action="sys-soul-split" data-val="0" title="Ver Soul Add y Qué rolear juntos en un solo sistema">${icon('layers')} Juntar líneas de alma</button>` : ''}
        </div>
      </div>
      ${barHtml}
      ${widgets ? `<div class="sys-vwidgets">${widgets}</div>` : ''}
      ${s.id === 'arcanas' && s.meta && s.meta.advisor ? `<details class="sys-vfold" style="margin-top:10px"><summary>${icon('layers')} Asesor de cartas completo</summary>${arcanaAdvisorHtml(s.meta.advisor)}</details>` : ''}
      ${actions.length ? `<div class="sys-vactions-wrap"><div class="sys-vsection">${icon('bolt')} <b>Qué hacer</b> <span class="chip tiny gold">${actions.length} acciones</span></div>${topActions}${restActions}</div>` : ''}
      ${(details || notes) ? `<div class="sys-vfolds">${details}${notes}</div>` : ''}
    </article>`;
  }

  VIEW_RENDER.sistemas = (d) => {
    const sy = d.systems;
    if (!sy || !sy.systems) return `<div class="empty-state"><b>Sin datos de sistemas</b>No se pudieron analizar los sistemas de este personaje.</div>`;
    const c = d.character || {};
    const order = (s) => (s.quantifiable && s.potentialCp > 0 ? 1000000 + s.potentialCp : (s.status === 'nodata' ? 0 : 1000 + (s.potentialCp || 0)));
    // Líneas de alma: por defecto Soul Add + Qué rolear juntos en un solo sistema; opción de separarlos.
    const splitSoul = !!state.sysSoulSplit;
    const rawList = Array.isArray(sy.systems) ? sy.systems : [];
    let list = rawList.slice();
    if (!splitSoul) {
      const add = rawList.find(s => s.id === 'souladd') || null, roll = rawList.find(s => s.id === 'soulroll') || null;
      if (add || roll) {
        const potAdd = Number(add && add.potentialCp) || 0, potRoll = Number(roll && roll.potentialCp) || 0;
        const addCnt = add && add.meta && add.meta.count != null ? fmt(add.meta.count) + ' piezas sin línea' : 'añadir línea';
        const rollCnt = roll && roll.meta && roll.meta.piecesWithRoll != null ? fmt(roll.meta.piecesWithRoll) + ' piezas con líneas a rolear' : 'rolear líneas';
        const soul = {
          id: 'soul', name: 'Líneas de alma', short: 'Líneas de alma', category: 'equipment', status: 'ok', quantifiable: true, countInTotal: true, currentCp: null, potentialCp: potAdd + potRoll,
          summary: [add ? `Soul Add: ${addCnt} (+${fmt(potAdd)} CP)` : '', roll ? `Qué rolear: ${rollCnt} (+${fmt(potRoll)} CP)` : ''].filter(Boolean).join(' · '),
          actions: [], details: [], notes: [], meta: { add, roll },
        };
        list = rawList.filter(s => s.id !== 'souladd' && s.id !== 'soulroll');
        list.push(soul);
      }
    }
    list.sort((a, b) => order(b) - order(a));
    const filter = state.sysFilter && state.sysFilter !== 'all' && list.some(s => s.id === state.sysFilter) ? state.sysFilter : 'all';
    const shown = filter === 'all' ? list : list.filter(s => s.id === filter);
    const res = d.resources || {};
    const totalPot = Number(sy.totalPotentialCp) || 0;
    const pvpPot = Number(sy.pvpPotentialCp) || 0;
    const maxPot = Math.max(1, ...list.map(s => Number(s.potentialCp) || 0));
    const segments = list.filter(s => s.countInTotal && s.quantifiable && Number(s.potentialCp) > 0);
    const segSum = segments.reduce((n, s) => n + Number(s.potentialCp), 0) || 1;
    const R = 46, CC = 2 * Math.PI * R; let off = 0;
    const segSvg = segments.map(s => {
      const info = sysMetaOf(s); const len = (Number(s.potentialCp) / segSum) * CC;
      const el = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${info.hue}" stroke-width="11" stroke-dasharray="${Math.max(0.6, len - 2.4)} ${CC}" stroke-dashoffset="${-off}" stroke-linecap="round" transform="rotate(-90 60 60)"/>`;
      off += len; return el;
    }).join('');
    const withMargin = list.filter(s => s.countInTotal && s.quantifiable && Number(s.potentialCp) > 0).length;
    const countInTotal = list.filter(s => s.countInTotal && s.quantifiable).length;
    const tile = (s) => {
      const info = sysMetaOf(s); const pot = Number(s.potentialCp) || 0;
      const pct = pot > 0 ? pot / maxPot * 100 : 0;
      const share = pot > 0 ? pot / segSum * 100 : 0;
      const active = filter === s.id;
      const foot = pot > 0 ? `${fmt(share, 1)} %` : (s.id === 'pvp' ? 'PvP · aparte' : (s.id === 'panteon' ? 'Cuadros y estatuas' : (s.status === 'nodata' ? 'No cuantificable' : 'Al día')));
      const val = pot > 0 ? `+${fmt(pot)} <small>CP</small>` : (s.id === 'panteon' ? `${fmt((s.meta && s.meta.totalCount) || 0)} <small>piezas</small>` : (s.status === 'nodata' ? '<small>sin datos</small>' : '<small>0 CP</small>'));
      return `<button class="sys-tile ${active ? 'active' : ''} ${pot > 0 ? 'has' : ''}" data-action="sys-filter" data-sys="${esc(s.id)}" style="--h1:${info.hue};--h2:${info.hue2}" title="${esc(s.name)}${pot > 0 ? ` · margen +${fmt(pot)} CP (${fmt(share, 1)} % del total)` : ''}${s.currentCp != null ? ` · actual ~${fmt(s.currentCp)} CP` : ''}">
        <span class="sys-tile-glow"></span>
        <span class="sys-tile-art">${sysArt(s.id)}</span>
        <span class="sys-tile-body"><span class="sys-tile-name">${esc(info.label)}</span><span class="sys-tile-sub">${esc(info.sub)}</span></span>
        <span class="sys-tile-val num">${val}</span>
        <span class="sys-tile-bar">${vbar(pct)}</span>
        <span class="sys-tile-foot"><span>${foot}</span><span>${s.currentCp != null ? '~' + fmt(s.currentCp) + ' CP' : ''}</span></span>
      </button>`;
    };
    const groupA = list.filter(s => s.countInTotal && s.quantifiable && Number(s.potentialCp) > 0);
    const groupB = list.filter(s => s.countInTotal && s.quantifiable && !(Number(s.potentialCp) > 0));
    const groupC = list.filter(s => !(s.countInTotal && s.quantifiable));
    const groupHead = (cls, ico, title, desc, arr) => arr.length ? `<div class="sys-group-head ${cls}"><span class="sys-group-ico">${icon(ico)}</span><div><b>${esc(title)}</b><small>${esc(desc)}</small></div><span class="chip tiny">${arr.length}</span></div>` : '';
    const cards = (arr) => `<div class="sys-vlist">${arr.map(s => sysVCardHtml(s, d, { isolated: filter === s.id })).join('')}</div>`;
    const avatar = c.profileImage
      ? `<img src="${esc(c.profileImage)}" alt="">`
      : esc(String(c.name || '?').slice(0, 1).toUpperCase());
    const hero = `<section class="sys-hero">
      <div class="sys-hero-art1" aria-hidden="true">${sysArt('panteon')}</div>
      <div class="sys-hero-art2" aria-hidden="true">${sysArt('skills')}</div>
      <div class="sys-hero-id">
        <div class="sys-hero-avatar"><span class="sys-hero-fb">${esc(String(c.name || '?').slice(0, 1).toUpperCase())}</span>${avatar}<span class="sys-hero-cp num">${fmtK(c.combatPower)}<small>CP</small></span></div>
        <div class="sys-hero-txt">
          <div class="sys-hero-kicker">Progresión del personaje · Nv. ${esc(c.level)}</div>
          <div class="sys-hero-name">${esc(c.name || 'Personaje')}</div>
          <div class="sys-hero-meta">${esc(classEs(c.classId, c.className))} · IL ${fmt(c.itemLevel)} · GS ${fmt(c.gearScore)}</div>
          <div class="sys-hero-legend"><span><i class="dot cur"></i>Actual</span><span><i class="dot pot"></i>Margen</span><span><i class="dot pvp"></i>PvP aparte</span></div>
        </div>
      </div>
      <div class="sys-hero-donut" title="Reparto del margen total de CP entre los sistemas cuantificables">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="11"/>${segSvg}</svg>
        <div class="sys-hero-donut-c"><b class="num">+${fmt(totalPot)}</b><small>CP de margen</small></div>
      </div>
      <div class="sys-hero-stats">
        <div class="sys-hs"><span class="sys-hs-ico gold">${icon('trend')}</span><div><small>Margen en sistemas</small><b class="num gold">+${fmt(totalPot)} CP</b></div></div>
        <div class="sys-hs"><span class="sys-hs-ico green">${icon('layers')}</span><div><small>Con margen</small><b class="num">${withMargin} <span class="muted">de ${countInTotal}</span></b></div></div>
        <div class="sys-hs"><span class="sys-hs-ico purple">${icon('swords')}</span><div><small>PvP Abismo (aparte)</small><b class="num purple">+${fmt(pvpPot)} CP</b></div></div>
        <div class="sys-hs"><span class="sys-hs-ico blue">${icon('coins')}</span><div><small>Inventario local</small><b class="num">${sy.inventoryKnown ? fmtK(res.kinah) + ' Kinah' : 'No disponible'}</b></div></div>
      </div>
    </section>`;
    const mapHead = `<div class="sys-map-head">
      <div><b>${icon('layers')} Mapa de sistemas</b><small>Pulsa un sistema para aislarlo y ver todo su detalle. La barra y el % indican cuánto aporta cada uno al margen total de CP; los apagados no tienen margen pendiente.</small></div>
      <div class="sys-map-ctrls">
        <div class="pill-tabs sys-soul-toggle" style="margin:0" title="Las líneas de alma (Soul Add y Qué rolear) se muestran juntas por defecto; sepáralas si prefieres verlas como dos sistemas.">
          <button class="pill ${!splitSoul ? 'active' : ''}" data-action="sys-soul-split" data-val="0">${icon('layers')} Juntas</button>
          <button class="pill ${splitSoul ? 'active' : ''}" data-action="sys-soul-split" data-val="1">${icon('refresh')} Separar Soul Add / Rolear</button>
        </div>
        ${filter !== 'all' ? `<button class="btn small ghost" data-action="sys-filter" data-sys="all">${icon('x')} Ver todos</button>` : ''}
      </div>
    </div>`;
    const map = `<section class="sys-map">${mapHead}<div class="sys-tiles">${list.map(tile).join('')}</div></section>`;
    const body = filter === 'all'
      ? `${groupHead('a', 'trend', 'Oportunidades de CP', 'Sistemas con margen estimado dentro del total, de mayor a menor', groupA)}${cards(groupA)}
         ${groupB.length ? groupHead('b', 'check', 'Al día', 'Sistemas cuantificables sin margen pendiente', groupB) + cards(groupB) : ''}
         ${groupC.length ? groupHead('c', 'info', 'Otros sistemas', 'Se muestran aparte: otra moneda (PvP), compras con Kinah (Panteón) o sin datos públicos', groupC) + cards(groupC) : ''}`
      : cards(shown);
    return `${hero}${map}<div class="sys-body">${body}</div>`;
  };

  // ===== CONTENIDO =====
  const farmShortName = (name) => shortMat(String(name || '').replace(/\s*\(vinculado\)/gi, '').trim());
  const farmChipName = (name) => farmShortName(name).replace(/^Pedazo de P\. superación.*$/i, 'Fragmento superación').replace(/^P\. superación\s*\([^)]*\)/i, 'P. superación').replace(/\s*\((único|épico|legendario|heroico)\)/gi, '');
  const petShortName = (name) => String(name || '').replace(/^Alma:\s*/i, '').replace(/^Mascota:\s*/i, '').replace(/\s*\(vinculado\)/i, '').replace(/\s*\((Apariencia|apariencia)[^)]*\)\s*$/i, ' (apariencia)').trim();
  function rewardChip(r) {
    const nm = r.kind === 'stone' ? 'P. mejora' : r.kind === 'shard' ? 'Fragmento de superación' : r.kind === 'kinah' ? 'Kinah' : r.kind === 'chest' ? String(r.name || 'Cofre').replace(/\s*\(vinculado\)/i, '') : farmShortName(r.name);
    const qty = r.min === r.max ? fmt(r.max) : `${fmt(r.min)}–${fmt(r.max)}`;
    const cls = r.kind === 'shard' ? 'purple' : r.kind === 'stone' ? 'gold' : r.kind === 'chest' ? 'blue' : '';
    return `<span class="chip tiny ${cls}">${esc(nm)} ×${qty}</span>`;
  }
  function guideSourcesHtml(g) {
    const parts = [];
    if (g.conversion) parts.push(`<div class="gsrc-row plain"><span class="gsrc-val">${icon('refresh')} <b>Vía de conversión:</b> ${esc(g.conversion.note)}</span></div>`);
    if ((g.dungeons || []).length) {
      parts.push(`<div class="gsrc-block"><div class="gsrc-title">${icon('compass')} Mazmorras y raids semanales</div>${g.dungeons.slice(0, 6).map(d => {
        const isRaid = d.cadence === 'weekly';
        const needTxt = d.runsForNeed ? (isRaid ? ` · <b>${fmt(d.runsForNeed)} clears ≈ ${fmt(d.weeksForNeed ?? d.runsForNeed)} semanas</b> (1/sem)` : ` · <b>${fmt(d.runsForNeed)} runs ≈ ${fmt(d.hoursForNeed, 1)} h</b>`) : '';
        const rateTxt = isRaid ? '' : ` · ${fmt(d.perHour, 2)}/h`;
        const energyTxt = d.energyPerRun ? ` · ⚡${fmt(d.energyPerRun)} E/${isRaid ? 'clear' : 'run'}` : '';
        return `<div class="gsrc-row">
        <span class="chip tiny ${d.unlocked ? 'green' : 'red'}">${d.unlocked ? '✓' : icon('lock')}${d.gateCombatPower != null ? ' ' + fmt(d.gateCombatPower) + ' CP' + (d.gateEstimated ? ' est.' : '') : ''}</span>
        ${isRaid ? `<span class="chip tiny purple">Raid semanal</span>` : ''}
        <span class="gsrc-name">${esc(d.title)}</span>
        <span class="gsrc-val num">${fmt(d.chancePct, 1)}% · ${fmt(d.expectedPerRun, 2)}/run${d.viaConversion ? ' (ref. 1:1)' : ''}${rateTxt}${energyTxt}${needTxt}</span>
      </div>`;
      }).join('')}</div>`);
    }
    if ((g.guaranteed || []).length) {
      parts.push(`<div class="gsrc-block"><div class="gsrc-title">${icon('check')} Recompensa garantizada</div><div class="gsrc-chips">${g.guaranteed.slice(0, 4).map(x => `<span class="chip tiny green">${esc(x.base)} ×${fmt(x.min)}${x.max !== x.min ? '–' + fmt(x.max) : ''}${x.diffs && x.diffs.length ? ` · ${x.diffs.length} dificultades` : ''}</span>`).join('')}</div></div>`);
    }
    if (g.npcs) {
      parts.push(`<div class="gsrc-block"><div class="gsrc-title">${icon('swords')} Drops de enemigos y jefes</div><div class="gsrc-row plain"><span class="gsrc-val">${fmt(g.npcs.count)} enemigos · hasta <b>${fmt(g.npcs.maxChancePct, 2)}%</b> · ${esc(g.npcs.top.slice(0, 3).map(n => `${n.name} (${fmt(n.chancePct, 2)}%)`).join(', '))}</span></div></div>`);
    }
    if ((g.containerSources || []).length) {
      parts.push(`<div class="gsrc-block"><div class="gsrc-title">${icon('bag')} Cofres y paquetes</div>${g.containerSources.slice(0, 4).map(c => `<div class="gsrc-row plain"><span class="gsrc-name">${esc(c.name)}</span><span class="gsrc-val">${[c.quests ? fmt(c.quests) + ' misiones' : '', c.pass ? fmt(c.pass) + ' pase Daeva' : '', c.supply ? fmt(c.supply) + ' suministros' : '', c.achievements ? fmt(c.achievements) + ' logros' : '', c.npcs ? fmt(c.npcs) + ' enemigos' : '', c.dungeons ? fmt(c.dungeons) + ' mazmorras' : ''].filter(Boolean).join(' · ') || 'Sin origen detallado en el catálogo'}</span></div>`).join('')}</div>`);
    }
    const other = [];
    if (g.quests) other.push(`${fmt(g.quests)} misiones`);
    if (g.achievements) other.push(`${fmt(g.achievements)} logros`);
    if (g.pass) other.push(`${fmt(g.pass)} recompensas del pase Daeva`);
    if (g.supply) other.push(`${fmt(g.supply)} suministros`);
    if (g.gather) other.push(`recolección: ${esc((g.gather.names || []).join(', '))}`);
    if ((g.extraDungeonNames || []).length) other.push(`también en: ${esc(g.extraDungeonNames.map(x => x.name).join(', '))}`);
    if (other.length) parts.push(`<div class="gsrc-block"><div class="gsrc-title">${icon('list')} Otras fuentes</div><div class="gsrc-chips">${other.map(t => `<span class="chip tiny">${t}</span>`).join('')}</div></div>`);
    if (!parts.length) parts.push(`<div class="muted" style="font-size:11.5px">El catálogo de Questlog no registra fuentes de obtención para este objeto. Puede venir de eventos, tienda o misiones no indexadas.</div>`);
    return parts.join('');
  }
  function materialGuideCard(g) {
    const badge = g.infoOnly
      ? `<span class="chip tiny purple">Guía de sistema</span>`
      : (g.shortfall > 0 ? `<span class="chip tiny red">Faltan ${fmt(g.shortfall)}</span>` : `<span class="chip tiny green">✓ Cubierto</span>`);
    const qty = g.infoOnly ? '' : `<div class="mg-qty"><span>Necesitas <b class="num">${fmt(g.need)}</b></span><span>Tienes <b class="num">${g.have != null ? fmt(g.have) : '—'}</b></span>${g.marketPrice != null ? `<span>Mercado <b class="num">${fmtK(g.marketPrice)}</b>/ud</span>` : ''}</div>`;
    return `<div class="mg-card">
      <div class="mg-head">
        <div class="mg-ico">${icon('material')}</div>
        <div class="mg-title-wrap"><div class="mg-name">${esc(farmShortName(g.name))}</div><div class="mg-why">${esc((g.why || []).slice(0, 2).join(' · '))}${(g.why || []).length > 2 ? ` · +${g.why.length - 2} mejoras` : ''}</div></div>
        ${badge}
      </div>
      ${qty}
      <div class="gsrc-list">${guideSourcesHtml(g)}</div>
    </div>`;
  }
  function farmTargetCard(t, guideMap) {
    const iconItem = { name: t.itemName, icon: t.icon, grade: t.gradeEs || t.grade || 'Common' };
    const mats = (t.materials || []).map(m => {
      const g = guideMap.get(Number(m.id)) || null;
      let how = '';
      if (m.shortfall <= 0) how = `<div class="src-line ok">${icon('check')} Cubierto con tu inventario (tienes ${fmt(m.have)}).</div>`;
      else {
        const lines = [];
        for (const d of m.bestDungeons || []) lines.push(`<div class="src-line">${icon('compass')} <b>${esc(d.title)}</b> · ${fmt(d.chancePct, 1)}%${d.viaConversion ? ' (fragmento, ref. 1:1)' : ''} → <b>${fmt(d.runsForNeed)} runs</b> ≈ ${fmt(d.hoursForNeed, 1)} h · <b>${fmt(d.energyForNeed || 0)} E</b> Odyle${d.clearEstimated ? ' (clear estimado)' : ''}</div>`);
        for (const w of m.weeklySources || []) lines.push(`<div class="src-line">${icon('calendar')} <b>Raid semanal: ${esc(w.title)}</b> · ${fmt(w.chancePct, 1)}%${w.viaConversion ? ' (fragmento, ref. 1:1)' : ''} → <b>${fmt(w.clearsForNeed)} clears ≈ ${fmt(w.weeksForNeed)} semanas</b> (1 clear/semana · ${fmt(w.energyForNeed || (w.clearsForNeed * (w.energyPerRun || 40)))} E)${w.coveragePerRunPct > 0 ? ` · cubre ${fmt(w.coveragePerRunPct, 1)}% por clear` : ''}</div>`);
        if (!(m.bestDungeons || []).length && g) {
          if ((g.guaranteed || []).length) lines.push(`<div class="src-line">${icon('check')} Garantizado: ${esc(g.guaranteed.slice(0, 2).map(x => `${x.base} ×${fmt(x.max || x.min)}`).join(' · '))}</div>`);
          const cs = (g.containerSources || []).slice(0, 2);
          if (cs.length) lines.push(`<div class="src-line">${icon('bag')} ${esc(cs.map(c => c.name + (c.quests ? ` (${fmt(c.quests)} misiones${c.pass ? ' · ' + fmt(c.pass) + ' pase' : ''})` : c.pass ? ` (${fmt(c.pass)} pase Daeva)` : c.dungeons ? ` (${fmt(c.dungeons)} mazmorras)` : '')).join(' · '))}</div>`);
          if (g.npcs) lines.push(`<div class="src-line">${icon('swords')} ${fmt(g.npcs.count)} enemigos · hasta ${fmt(g.npcs.maxChancePct, 2)}%</div>`);
          if (g.conversion) lines.push(`<div class="src-line muted">${icon('info')} ${esc(g.conversion.note)}</div>`);
        }
        if (m.marketPrice != null) lines.push(`<div class="src-line muted">${icon('store')} También comprable en mercado: ${fmtK(m.shortfall * m.marketPrice)} Kinah por ${fmt(m.shortfall)} uds.</div>`);
        how = lines.join('') || `<div class="src-line muted">Sin fuente de farmeo medida; revisa la guía de materiales.</div>`;
      }
      return `<div class="ft-mat">
        <div class="ft-mat-head"><span class="ft-mat-name">${esc(farmShortName(m.name))}</span><span class="ft-mat-qty num">${m.shortfall > 0 ? `<span class="red">faltan ${fmt(m.shortfall)}</span> · ` : '<span class="green">✓ </span>'}necesitas ${fmt(m.need)} · tienes ${m.have != null ? fmt(m.have) : '—'}</span></div>
        ${how}
      </div>`;
    }).join('');
    const hours = [];
    const hasShort = (t.materials || []).some(m => m.shortfall > 0);
    if (t.gatherHours != null && hasShort) hours.push(`<span class="chip tiny blue">Farmeo de materiales ≈ ${fmt(t.gatherHours, 1)} h</span>`);
    else if (hasShort) hours.push(`<span class="chip tiny">Farmeo de materiales: sin estimar en horas (hay materiales solo de raid semanal, cofres o sin fuente medida)</span>`);
    if (t.kinahHours > 0) hours.push(`<span class="chip tiny gold">Kinah ≈ ${fmt(t.kinahHours, 1)} h netas en ${esc(t.bestKinahContent?.title || 'mejor mazmorra de Kinah')}${t.kinahDays != null && t.kinahDays > 0 ? ` · ${fmt(t.kinahDays)} día(s) de energía (120 E/día)` : ''}</span>`);
    if (t.gatherEnergyForNeed > 0) hours.push(`<span class="chip tiny gold">Energía Odyle: ${fmt(t.gatherEnergyForNeed)} E${t.energyDaysForNeed == null ? ' (días sin estimar: hay materiales sin mazmorra repetible)' : t.energyDaysForNeed > 0 ? ` · ~${fmt(t.energyDaysForNeed)} día(s) de regeneración` : ' · cubierto con tu energía actual'}${t.energyKnown ? ` · tienes ${fmt(t.energyNow)} E` : ''}</span>`);
    if (t.weeklyRaidProgress > 0) hours.push(`<span class="chip tiny purple">Raid semanal: hasta +${fmt(t.weeklyRaidProgress, 1)}% de materiales por clear${t.weeklyRaidTitles?.length ? ' (' + esc(t.weeklyRaidTitles.join(', ')) + ')' : ''}</span>`);
    if (t.estHours != null && (hasShort || t.kinahShortfall > 0)) hours.push(`<span class="chip tiny green">Juego ≈ ${fmt(t.estHours, 1)} h${t.estDays != null ? ` · calendario ≈ ${fmt(t.estDays)} día(s) por energía` : ''}</span>`);
    return `<div class="ft-card">
      <div class="ft-head">
        ${itemIcon(iconItem, 'sm')}
        <div class="ft-title-wrap"><div class="ft-name">${esc(t.itemName)} <span class="ft-to">${esc(t.fromLabel)} → ${esc(t.toLabel)}</span></div><div class="ft-sub">${esc(t.slotLabel)} · +${fmt(t.cpDelta)} CP · coste total ${fmtK(t.totalCost)} Kinah${t.destructive ? ' · <span class="red">⚠ se destruye si falla</span>' : ''}</div></div>
        ${t.materialsCovered && t.kinahShortfall <= 0 ? '<span class="chip tiny green">✓ Ya puedes hacerlo</span>' : `<span class="chip tiny gold">Te faltan materiales o Kinah</span>`}
      </div>
      <div class="ft-kinah">${icon('coins')} Kinah: necesitas <b class="num">${fmtK(t.kinahNeed ?? t.kinahNet)}</b> · tienes <b class="num">${t.kinahHave != null ? fmtK(t.kinahHave) : '—'}</b>${t.kinahShortfall > 0 ? ` · <span class="red">faltan ${fmtK(t.kinahShortfall)}</span>${t.bestKinahContent ? ` → ≈ ${fmt(Math.round((t.kinahShortfall / Math.max(1, t.bestKinahContent.kinahPerHour)) * 10) / 10, 1)} h netas (${fmtK(t.bestKinahContent.kinahPerHour)} Kinah/h tras energía) en <b>${esc(t.bestKinahContent.title)}</b> · ${fmt(t.bestKinahContent.energyPerRun)} E/run` : ''}` : ' · <span class="green">cubierto</span>'}${t.bestProgressContent && t.bestProgressContent.progressPerDay > 0 ? ` · más avance: <b>${esc(t.bestProgressContent.title)}</b> (${fmt(t.bestProgressContent.progressPerHour, 1)}%/h · ${fmt(t.bestProgressContent.progressPerDay, 1)}%/día con energía)` : ''}</div>
      <div class="ft-mats">${mats || '<div class="muted" style="font-size:12px">Sin materiales adicionales: solo Kinah.</div>'}</div>
      ${hours.length ? `<div class="ft-foot">${hours.join('')}</div>` : ''}
    </div>`;
  }

  // ===== PANTEÓN · modelo OdyleLab (ideal por clase, precio por CP y CP/1M) =====
  function pantheonOdySection(d) {
    const key = state.charKey;
    const od = state.pantheonOdy;
    const cur = od && od.key === key ? od : null;
    const data = cur && cur.data;
    const loading = !!(cur && cur.loading);
    const head = (sub, chip) => `<div class="card-head"><div><div class="card-title">${icon('trophy')} Panteón ideal por clase · modelo OdyleLab</div><div class="card-sub">${sub}</div></div><div class="pn-ody-head-actions">${chip || ''}<button class="btn tiny ghost" data-action="pn-ody-refresh" ${loading ? 'disabled' : ''} title="Volver a consultar el catálogo y los precios de OdyleLab">${icon('refresh', loading ? 'spin' : '')} Actualizar</button></div></div>`;
    if (!data) {
      return `<section class="card section-gap pn-ody-card">
        ${head('CP por pieza = puntos × peso de cada stat divino × factor por tu CP (Combate). Ideal = mejor 1 coloso + 4 estatuas + 12 cuadros del catálogo. Precio por CP y CP por millón con el mercado de OdyleLab (Aion2 Exchange).', '<span class="chip tiny gold">Cargando…</span>')}
        <div class="pn-ody-loading">${icon('refresh', 'spin')} <span>Consultando el catálogo y el mercado de OdyleLab…</span></div>
        ${cur && cur.error ? `<div class="note-box">${icon('info')} No se pudo cargar el modelo de OdyleLab: ${esc(cur.error)}</div>` : ''}
      </section>`;
    }
    const ch = data.character || {};
    const mkt = data.market || {};
    const items = Array.isArray(data.items) ? data.items : [];
    const byId = new Map(items.map(x => [x.id, x]));
    const current = data.current || { pieces: [], unknown: [], count: 0, totalCp: 0, capacity: 17, byType: {} };
    const ideal = data.ideal || { colossus: [], statue: [], artwork: [], count: 0, totalCp: 0 };
    const cap = data.capacity || { colossus: 1, statue: 4, artwork: 12 };
    const clsName = classEs(ch.classId, ch.className);
    const serverName = (d && d.character && d.character.serverName) || ('Servidor ' + (mkt.sid || ''));
    const mktSource = mkt.source === 'odylelab' ? 'OdyleLab · Aion2 Exchange' : (mkt.source === 'questlog' ? 'Questlog (respaldo)' : 'Sin precios');
    const mktChip = mkt.ok
      ? `<span class="chip tiny ${mkt.source === 'odylelab' ? 'green' : 'gold'}" title="${esc(mkt.source === 'odylelab' ? 'Precios de Kinah del Panteón en el servidor «' + serverName + '» (snapshot de Aion2 Exchange vía OdyleLab)' : 'OdyleLab no respondió: se usan los precios de Questlog como respaldo')}">${esc(mktSource)}${mkt.stale ? ' · caché' : ''}</span>`
      : `<span class="chip tiny red">Sin precios</span>`;
    const mktWhen = mkt.capturedAt ? fmtDate(mkt.capturedAt * 1000) : '—';
    const gain = Number(data.gain) || 0;
    const missingIdeal = Array.isArray(data.missingIdeal) ? data.missingIdeal : [];
    const priceNote = mkt.ok
      ? `${mkt.pricedCount || 0} piezas con precio en ${esc(serverName)} · snapshot ${esc(mktWhen)}${mkt.source === 'odylelab' ? '' : ' · OdyleLab no disponible, precios de Questlog'}`
      : `OdyleLab no devolvió precios ahora mismo${mkt.error ? ' (' + esc(mkt.error) + ')' : ''}; se muestran CP e ideales sin precios.`;
    const deityChips = (data.deities || []).filter(x => x.points > 0).map(x => `<span class="pn-ody-deity-chip" title="${esc(x.god)} · ${fmt(x.weight, 2)} CP por punto">${esc(x.label)} <b>+${fmt(x.points)}</b> · ${fmt(x.cp)} CP</span>`).join('');

    const idealGroup = (type, title, n) => {
      const ids = Array.isArray(ideal[type]) ? ideal[type] : [];
      let total = 0;
      const rows = ids.map((id, i) => {
        const it = byId.get(id); if (!it) return '';
        total += it.cp || 0;
        const priceTxt = it.price != null ? `${fmtK(it.price)} Kinah` : (it.shopPrice != null ? `${fmt(it.shopPrice)} Nightmare` : (it.source && it.source !== 'Aion2 Exchange' ? it.source : 'Sin precio'));
        const st = it.placed ? '<span class="chip tiny green">Colocado</span>' : (it.owned ? '<span class="chip tiny blue">Ya lo tienes</span>' : '<span class="chip tiny gold">Falta</span>');
        return `<div class="pn-ody-ideal-row${it.placed ? ' is-placed' : ''}">
          <span class="pn-ody-rank">${i + 1}</span>
          <div class="pn-ody-ideal-main"><div class="pn-ody-name">${esc(it.shortName)}</div><div class="pn-ody-stats">${esc(it.statsText)}</div></div>
          <div class="pn-ody-ideal-cp"><b class="num">+${fmt(it.cp)} CP</b><small>${esc(priceTxt)}</small></div>
          ${st}
        </div>`;
      }).join('');
      return `<div class="pn-ody-group"><div class="pn-ody-group-head"><b>${title}</b><span>${ids.length}/${n} · ${fmt(total)} CP</span></div><div class="pn-ody-ideal-list">${rows}</div></div>`;
    };

    const swaps = Array.isArray(data.bestSwaps) ? data.bestSwaps.slice(0, 8) : [];
    const swapsHtml = swaps.length
      ? `<div class="pn-ody-swaps"><b>${icon('trend')} Cambios que más suben hacia el ideal:</b>${swaps.map(s => `<span class="pn-ody-swap-chip">${esc(s.inName)} <em>+${fmt(s.gain)} CP</em>${s.outName ? `<small>→ ${esc(s.outName)}</small>` : '<small>→ hueco libre</small>'}</span>`).join('')}</div>`
      : '';

    // Tabla de cuadros: mejores compras (precio/CP y CP/1M), ideales o todos.
    const ui = state.pantheonOdyUi || (state.pantheonOdyUi = { sort: 'value', scope: 'buy' });
    const scope = ['buy', 'ideal', 'all'].includes(ui.scope) ? ui.scope : 'buy';
    const sort = ['value', 'cp', 'kpc', 'price'].includes(ui.sort) ? ui.sort : 'value';
    const metricOf = (x) => {
      if (x.price == null) return { kpc: null, cpM: null, kind: null };
      if (!x.placed && x.swapGain > 0 && x.swapKinahPerCp != null) return { kpc: x.swapKinahPerCp, cpM: x.swapCpPerMillion, kind: 'swap' };
      return { kpc: x.kinahPerCp, cpM: x.cpPerMillion, kind: 'full' };
    };
    let list = items.filter(x => x.type === 'artwork');
    if (scope === 'buy') list = list.filter(x => x.price != null && !x.placed && !x.owned && x.swapGain > 0 && x.swapCpPerMillion != null);
    else if (scope === 'ideal') list = list.filter(x => x.ideal);
    const valOf = (x) => { const m = metricOf(x); return m.cpM != null ? m.cpM : -Infinity; };
    const kpcOf = (x) => { const m = metricOf(x); return m.kpc != null ? m.kpc : Infinity; };
    const cmp = {
      value: (a, b) => valOf(b) - valOf(a) || (b.swapGain || 0) - (a.swapGain || 0) || b.cpExact - a.cpExact,
      cp: (a, b) => b.cpExact - a.cpExact,
      kpc: (a, b) => kpcOf(a) - kpcOf(b) || b.cpExact - a.cpExact,
      price: (a, b) => (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price) || b.cpExact - a.cpExact,
    }[sort];
    list = [...list].sort(cmp);
    const artRows = list.map((x, i) => {
      const m = metricOf(x);
      const priceCell = x.price != null
        ? `<b class="num">${fmtK(x.price)}</b> <small>Kinah</small>${x.quote && !x.quote.listed ? `<small class="pn-ody-last" title="Último precio conocido sin oferta activa o con más de 36 h">Último · ${fmtDate(x.quote.at * 1000)}</small>` : (x.quote && x.quote.count ? `<small>${fmt(x.quote.count)} anuncio${x.quote.count === 1 ? '' : 's'}</small>` : '')}`
        : (x.shopPrice != null ? `<span class="num">${fmt(x.shopPrice)}</span> <small>Nightmare</small>` : `<span class="muted">${esc(!x.source || x.source === 'Aion2 Exchange' ? 'Sin precio' : x.source)}</span>`);
      const gainCell = x.placed
        ? '<span class="muted">Colocado</span>'
        : (x.swapGain > 0
          ? `<b class="num green">+${fmt(x.swapGain)} CP</b>${x.swapKind === 'replace' && x.swapFromName ? `<small>sustituye a ${esc(x.swapFromName)}</small>` : (x.swapKind === 'empty' ? '<small>hueco libre</small>' : '')}`
          : `<span class="num red">${fmt(x.swapGain)} CP</span>`);
      const stChips = `${x.placed ? '<span class="chip tiny green">Colocado</span>' : ''}${x.owned && !x.placed ? '<span class="chip tiny blue">Ya lo tienes</span>' : ''}`;
      const ownBtnHtml = (x.marketId != null && !x.placed)
        ? `<button class="btn tiny ghost" data-action="pantheon-owned" data-id="${x.catalogId || x.marketId}" data-owned="${x.owned ? '0' : '1'}" title="${x.owned ? 'Quitar la marca: volverá a recomendarse' : 'Marcar como que ya tienes este cuadro: no se recomendará comprarlo'}">${x.owned ? 'Quitar marca' : 'Ya lo tengo'}</button>`
        : '';
      return `<tr class="${x.placed ? 'owned-row' : ''}">
        <td class="num">${i + 1}</td>
        <td><b>${esc(x.shortName)}</b>${x.ideal ? ` <span class="chip tiny gold">Ideal #${x.idealRank}</span>` : ''}<div class="pn-ody-stats">${esc(x.statsText)}</div></td>
        <td class="right num"><b class="green">+${fmt(x.cp)}</b></td>
        <td class="right num">${gainCell}</td>
        <td class="right num">${priceCell}</td>
        <td class="right num">${m.kpc != null ? `<b class="gold">${fmt(m.kpc)}</b> <span class="muted" style="font-size:10.5px">K/CP</span>` : '—'}</td>
        <td class="right num">${m.cpM != null ? `<b>${fmt(m.cpM)}</b>` : '—'}</td>
        <td>${stChips} ${ownBtnHtml}</td>
      </tr>`;
    }).join('');
    const emptyTable = scope === 'buy'
      ? 'No hay cuadros con precio que mejoren tu Panteón ahora mismo (o ya los tienes marcados como tuyos).'
      : (scope === 'ideal' ? 'Sin datos de cuadros ideales.' : 'Sin cuadros en el catálogo.');
    const artTable = artRows
      ? `<div class="table-wrap pn-scroll"><table class="caps-table pn-table pn-ody-table"><thead><tr><th class="num">#</th><th>Cuadro</th><th class="right">CP</th><th class="right">Ganancia</th><th class="right">Precio</th><th class="right" title="${scope === 'buy' ? 'Kinah por CP ganado al colocarlo en tu Panteón' : 'Kinah por CP de la pieza; si la pieza suma ganancia positiva al colocarla, se usa la ganancia'}">Kinah/CP</th><th class="right" title="${scope === 'buy' ? 'CP ganados por cada millón de Kinah' : 'CP de la pieza por cada millón de Kinah; si suma ganancia positiva al colocarla, se usa la ganancia'}">CP/1M</th><th>Estado / tengo</th></tr></thead><tbody>${artRows}</tbody></table></div>`
      : `<div class="note-box">${icon('info')} ${emptyTable}</div>`;
    const scopePill = (id, label) => `<button class="pill ${scope === id ? 'active' : ''}" data-action="pn-ody-scope" data-scope="${id}">${label}</button>`;
    const sortPill = (id, label) => `<button class="pill ${sort === id ? 'active' : ''}" data-action="pn-ody-sort" data-sort="${id}">${label}</button>`;
    const tableSub = scope === 'buy'
      ? 'Solo cuadros con precio de Kinah que mejoran tu Panteón (no colocados ni marcados como tuyos), ordenados por rendimiento. La ganancia es el CP que suman al hueco libre o restando la peor pieza colocada de su tipo; Kinah/CP y CP/1M usan esa ganancia.'
      : (scope === 'ideal' ? 'Los 12 cuadros ideales por CP con tu factor de personaje. Kinah/CP y CP/1M usan la ganancia de colocarlos si aún no están puestos.' : 'Los 85 cuadros del catálogo de OdyleLab. La ganancia es el CP que suman al hueco libre o restando la peor pieza colocada de su tipo.');

    const roster = Array.isArray(data.roster) ? data.roster : [];
    const rosterHtml = roster.length > 1 ? `<div class="pn-ody-roster-wrap">
      <div class="pn-ody-table-title">${icon('users')} Por clase · tus personajes</div>
      <div class="table-wrap"><table class="caps-table pn-table pn-ody-roster"><thead><tr><th>Personaje</th><th>Clase</th><th class="right">CP</th><th class="right">Panteón actual</th><th class="right">Ideal OdyleLab</th><th class="right">Margen</th><th class="right">Faltan ideal</th><th></th></tr></thead><tbody>${roster.map(r => `<tr class="${r.isActive ? 'pn-ody-active-row' : ''}">
        <td><b>${esc(r.name)}</b>${r.isActive ? ' <span class="chip tiny blue">Actual</span>' : ''}</td>
        <td>${esc(classEs(r.classId, r.className))}</td>
        <td class="right num">${fmt(r.combatPower)}</td>
        <td class="right num">${fmt(r.currentCp)} CP <span class="muted" style="font-size:11px">· ${r.placedCount}/17${r.unknownCount ? ` · ${r.unknownCount} sin identificar` : ''}</span></td>
        <td class="right num">${fmt(r.idealCp)} CP</td>
        <td class="right num ${r.gain > 0 ? 'gold' : 'green'}">${r.gain > 0 ? '+' + fmt(r.gain) : '0'} CP</td>
        <td class="right num">${fmt(r.missingIdealCount)}</td>
        <td>${r.isActive ? '' : `<button class="btn tiny ghost" data-action="char" data-key="${esc(r.key)}" title="Cambiar a ${esc(r.name)}">Ver</button>`}</td>
      </tr>`).join('')}</tbody></table></div>
    </div>` : '';

    return `<section class="card section-gap pn-ody-card">
      ${head(`CP por pieza = puntos × peso de cada stat divino × factor por tu CP (Combate). Ideal = mejor 1 coloso + 4 estatuas + 12 cuadros del catálogo. Precios de Kinah: ${esc(mktSource)}. <a class="pn-ody-link" href="${esc(data.guideUrl || 'https://odylelab.com/guides/es/pantheon/')}" target="_blank" rel="noopener noreferrer">Guía de OdyleLab ↗</a>`, mktChip)}
      ${cur && cur.error ? `<div class="note-box" style="margin-bottom:10px">${icon('info')} ${esc(cur.error)}</div>` : ''}
      <div class="pn-ody-summary">
        <div class="pn-ody-stat"><span class="pn-ody-stat-k">Tu Panteón actual</span><b class="num">${fmt(current.totalCp)} <small>CP</small></b><span class="pn-ody-stat-s">${current.count}/17 piezas colocadas${current.unknown && current.unknown.length ? ` · ${current.unknown.length} sin identificar` : ''} · personaje ${fmt(ch.combatPower)} CP (×${fmt(ch.scale, 3)})</span></div>
        <div class="pn-ody-stat"><span class="pn-ody-stat-k">Ideal OdyleLab</span><b class="num green">${fmt(data.idealTotalCp != null ? data.idealTotalCp : ideal.totalCp)} <small>CP</small></b><span class="pn-ody-stat-s">1 coloso + 4 estatuas + 12 cuadros · ${esc(clsName)}</span></div>
        <div class="pn-ody-stat"><span class="pn-ody-stat-k">Margen hasta el ideal</span><b class="num ${gain > 0 ? 'gold' : 'green'}">${gain > 0 ? '+' + fmt(gain) : '0'} <small>CP</small></b><span class="pn-ody-stat-s">${gain > 0 ? `faltan ${fmt(missingIdeal.length)} pieza(s) del ideal` : 'Ya tienes el conjunto ideal'}</span></div>
        <div class="pn-ody-stat"><span class="pn-ody-stat-k">Precio por CP</span><b class="num small">${mkt.ok ? `${fmt(mkt.pricedCount || 0)} con precio` : 'Sin precios'}</b><span class="pn-ody-stat-s">${priceNote}</span></div>
      </div>
      ${deityChips ? `<div class="pn-ody-deities">${deityChips}</div>` : ''}
      <div class="pn-ody-subhead"><div><b>${icon('star')} Conjunto ideal para ${esc(clsName)}</b><span>Las mejores piezas por CP con tu factor de personaje (sin mirar precio). En verde, las que ya tienes colocadas en tu Panteón.</span></div></div>
      <div class="pn-ody-groups">${idealGroup('colossus', 'Coloso', cap.colossus || 1)}${idealGroup('statue', 'Estatuas', cap.statue || 4)}${idealGroup('artwork', 'Cuadros', cap.artwork || 12)}</div>
      ${swapsHtml}
      <div class="pn-ody-table-head">
        <div class="pn-ody-table-title">${icon('layers')} Mejores cuadros para ${esc(clsName)} · precio por CP</div>
        <div class="pn-ody-table-sub">${tableSub}</div>
      </div>
      <div class="pn-filters">
        <div class="pill-tabs" style="margin:0">${scopePill('buy', 'Mejores compras')}${scopePill('ideal', 'Ideales')}${scopePill('all', 'Todos')}</div>
        <div class="pill-tabs" style="margin:0">${sortPill('value', 'CP/1M')}${sortPill('kpc', 'Kinah/CP')}${sortPill('cp', 'CP')}${sortPill('price', 'Precio')}</div>
      </div>
      ${artTable}
      ${rosterHtml}
    </section>`;
  }

  // ===== PANTEÓN =====
  VIEW_RENDER.panteon = (d) => {
    const sy = d.systems && d.systems.systems ? d.systems.systems.find(s => s.id === 'panteon') : null;
    const pn = sy && sy.meta;
    if (!pn) return `<div class="empty-state"><b>Sin datos de Panteón</b>No se pudo calcular la comparativa de estatuas y cuadros.</div>`;
    const cfg = state.pantheon || (state.pantheon = { type: 'all', sort: 'cp', pricedOnly: false });
    const deities = pn.deities || [];
    const items = pn.items || [];
    const priced = pn.priced || [];
    const topDeity = deities.find(x => x.cpPerPoint > 0);
    const bestValue = pn.bestValue;
    const kpis = `<div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Mejor stat divino para ti</span><span class="kpi-icon green">${icon('star')}</span></div>
        <div class="kpi-value num small green">${topDeity ? esc(topDeity.label) : '—'}</div>
        <div class="kpi-sub">${topDeity ? `<b>${fmt(topDeity.cpPerPoint, 2)} CP por punto</b> · ${esc(topDeity.effect)}` : 'Sin datos'}</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Mejor pieza por CP</span><span class="kpi-icon gold">${icon('trophy')}</span></div>
        <div class="kpi-value num small">${pn.bestColossus ? esc(pn.bestColossus.shortName) : '—'}</div>
        <div class="kpi-sub">${pn.bestColossus ? `<b>+${fmt(pn.bestColossus.cp)} CP</b> · ${esc(pn.bestColossus.statsText)} · Coloso (vinculado)` : '—'}</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Mejor cuadro por CP</span><span class="kpi-icon blue">${icon('layers')}</span></div>
        <div class="kpi-value num small">${pn.bestArtwork ? esc(pn.bestArtwork.shortName) : '—'}</div>
        <div class="kpi-sub">${pn.bestArtwork ? `<b>+${fmt(pn.bestArtwork.cp)} CP</b> · ${esc(pn.bestArtwork.statsText)}` : '—'}</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Mejor Kinah / CP</span><span class="kpi-icon purple">${icon('coins')}</span></div>
        <div class="kpi-value num small gold">${bestValue ? `${fmt(bestValue.kinahPerCP)} K/CP` : '—'}</div>
        <div class="kpi-sub">${bestValue ? `<b>${esc(bestValue.shortName)}</b> · ${fmt(bestValue.cp)} CP por ${fmtK(bestValue.price)} Kinah · ${priced.length} piezas con precio` : 'Sin precios de Panteón en tu servidor'}</div></div>
    </div>`;

    const deityRows = deities.map((x, i) => `<div class="pn-deity ${x.givesCp ? '' : 'off'}">
      <span class="rank-dot r${Math.min(i + 1, 3)}">${i + 1}</span>
      <div class="pn-deity-main"><div class="pn-deity-name">${esc(x.label)} <span class="muted" style="font-weight:500">· ${esc(x.god)}</span></div><div class="pn-deity-effect">${esc(x.effect)}</div></div>
      <div class="pn-deity-cp"><b class="num ${x.givesCp ? 'green' : 'muted'}">${x.givesCp ? fmt(x.cpPerPoint, 2) + ' CP/punto' : '0 CP en el modelo'}</b><small>${x.givesCp ? 'con tu contexto actual' : 'no lo cuenta el modelo empírico'}</small></div>
    </div>`).join('');

    const tagChip = (x) => {
      if (!x.valueTag) return '';
      const cls = x.valueTag === 'chollo' ? 'green' : x.valueTag === 'buen precio' ? 'blue' : (x.valueTag === 'caro' || x.valueTag === 'sin CP útil') ? 'red' : 'gold';
      return `<span class="chip tiny ${cls}">${esc(x.valueTag)}</span>`;
    };
    const ownChip = (x) => x.owned ? '<span class="chip tiny green">Ya lo tienes</span>' : '';
    const ownBtn = (x) => (x.type === 'artwork' && !x.bound)
      ? `<button class="btn tiny ghost" data-action="pantheon-owned" data-id="${x.id}" data-owned="${x.owned ? '0' : '1'}" title="${x.owned ? 'Quitar la marca: volverá a recomendarse' : 'Marcar como que ya tienes este cuadro: dejará de recomendarse en Compras y Qué hacer ahora'}">${x.owned ? 'Quitar marca' : 'Ya lo tengo'}</button>`
      : '';
    const kpcRows = priced.map((x, i) => `<tr class="${x.owned ? 'owned-row' : ''}">
      <td class="num">${i + 1}</td>
      <td><b>${esc(x.shortName)}</b> <span class="muted" style="font-size:11px">· ${esc(x.gradeEs)}</span></td>
      <td class="muted" style="font-size:11.5px">${esc(x.statsText)}</td>
      <td class="right num"><b class="green">+${fmt(x.cp)}</b></td>
      <td class="right num">${x.price != null ? fmtK(x.price) : '—'}</td>
      <td class="right num"><b class="gold">${x.kinahPerCP != null ? fmt(x.kinahPerCP) : '—'}</b> <span class="muted" style="font-size:10.5px">K/CP</span></td>
      <td>${tagChip(x)}</td>
      <td>${ownChip(x)} ${ownBtn(x)}</td>
    </tr>`).join('');
    const kpcTable = priced.length ? `<div class="table-wrap pn-scroll"><table class="caps-table pn-table"><thead><tr><th class="num">#</th><th>Cuadro</th><th>Stats divinos</th><th class="right">CP</th><th class="right">Precio</th><th class="right">Kinah/CP</th><th>Valoración</th><th>Tengo</th></tr></thead><tbody>${kpcRows}</tbody></table></div>` : `<div class="note-box">${icon('info')} No hay cuadros de Panteón con precio en el mercado de tu servidor ahora mismo.</div>`;

    const type = cfg.type || 'all';
    const sort = cfg.sort || 'cp';
    let list = items.filter(x => (type === 'all' || x.type === type) && (!cfg.pricedOnly || x.price != null));
    const cmp = {
      cp: (a, b) => b.cp - a.cp || (a.kinahPerCP ?? Infinity) - (b.kinahPerCP ?? Infinity),
      price: (a, b) => (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price) || b.cp - a.cp,
      kpc: (a, b) => (a.kinahPerCP == null ? Infinity : a.kinahPerCP) - (b.kinahPerCP == null ? Infinity : b.kinahPerCP) || b.cp - a.cp,
    }[sort];
    list = [...list].sort(cmp);
    const typePill = (id, label) => { const n = id === 'all' ? items.length : ((pn.typeCounts && pn.typeCounts[id]) || 0); return `<button class="pill ${type === id ? 'active' : ''}" data-action="pn-type" data-type="${id}">${label} <span class="n">${n}</span></button>`; };
    const sortPill = (id, label) => `<button class="pill ${sort === id ? 'active' : ''}" data-action="pn-sort" data-sort="${id}">${label}</button>`;
    const compRows = list.map((x, i) => `<tr class="${x.owned ? 'owned-row' : ''}">
      <td class="num">${i + 1}</td>
      <td><b>${esc(x.shortName)}</b>${x.bound ? ' <span class="chip tiny">vinculado</span>' : ''}</td>
      <td>${esc(x.typeLabel)} <span class="muted" style="font-size:11px">· ${esc(x.gradeEs)}</span></td>
      <td class="muted" style="font-size:11.5px">${esc(x.statsText)}</td>
      <td class="right num"><b class="green">+${fmt(x.cp)}</b></td>
      <td class="right num">${x.price != null ? fmtK(x.price) : '—'}</td>
      <td class="right num">${x.kinahPerCP != null ? fmt(x.kinahPerCP) + ' K/CP' : '—'}</td>
      <td>${tagChip(x)}</td>
      <td>${ownChip(x)} ${ownBtn(x)}</td>
    </tr>`).join('');
    const compTable = list.length ? `<div class="table-wrap pn-scroll"><table class="caps-table pn-table"><thead><tr><th class="num">#</th><th>Pieza</th><th>Tipo</th><th>Stats divinos</th><th class="right">CP</th><th class="right">Precio</th><th class="right">Kinah/CP</th><th>Valoración</th><th>Tengo</th></tr></thead><tbody>${compRows}</tbody></table></div>` : `<div class="empty-state"><b>Sin piezas con esos filtros</b>Prueba con «Todos» o quita «Solo con precio».</div>`;

    return `
      ${pantheonOdySection(d)}
      <div class="pn-legacy-sep"><span>Modelo propio (Questlog) · comparativa anterior</span></div>
      ${kpis}
      <section class="card section-gap">
        <div class="card-head"><div><div class="card-title">${icon('star')} Mejores stats divinos para tu personaje</div><div class="card-sub">Modelo propio: CP que vale cada punto de stat divino para tu personaje (según tu ofensiva/guardia y tus totales). Los cuadros, esculturas y colosos dan puntos de estos stats: fíjate en los primeros al elegir pieza. El CP de cada pieza de abajo ya usa estos valores.</div></div></div>
        <div class="pn-deities">${deityRows}</div>
        <div class="plan-note" style="margin-top:8px">El modelo empírico de CP no cuenta <b>Destino</b> (MP/Aguante) ni <b>Espacio</b> (velocidad de movimiento/bloqueo): dan 0 CP en la estimación, aunque en el juego aportan utilidad. Por eso los cuadros con Destino suelen tener peor Kinah/CP.</div>
      </section>
      <section class="card section-gap pn-kpc-card">
        <div class="card-head"><div><div class="card-title">${icon('coins')} Kinah por CP · qué cuadros merecen la pena</div><div class="card-sub">Precios del mercado de tu servidor (Questlog). Ordenado de mejor a peor Kinah/CP: los primeros son los que más CP dan por cada Kinah; los últimos son los caros. Mediana: <b>${pn.medianKpc ? fmt(pn.medianKpc) + ' K/CP' : '—'}</b>. «Chollo» = ≤60 % de la mediana; «caro» = &gt;160 %. Marca <b>«Ya lo tengo»</b> en los cuadros que ya poseas: dejan de recomendarse (y de contar en la mediana).</div></div><span class="chip tiny gold">${priced.length} con precio</span></div>
        ${kpcTable}
        <div class="plan-note" style="margin-top:10px">Los cuadros con <b>Destino</b> dan 0 CP en el modelo (por eso aparecen al final con Kinah/CP altísimo). Las esculturas y colosos no se venden (vinculados). El Kinah/CP usa el CP de la pieza con tu contexto: cuanto más alto tu factor ofensivo/guardia, más CP da cada punto y mejor sale el ratio.</div>
      </section>
      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('layers')} Comparativa de piezas: cuadros, esculturas y colosos</div><div class="card-sub">Todas las piezas del Panteón del catálogo con sus stats divinos, CP, precio y Kinah/CP. ${list.length} de ${items.length} piezas mostradas.</div></div>
        </div>
        <div class="pn-filters">
          <div class="pill-tabs" style="margin:0">${typePill('all', 'Todos')}${typePill('artwork', 'Cuadros')}${typePill('statue', 'Esculturas')}${typePill('colossus', 'Colosos')}</div>
          <div class="pill-tabs" style="margin:0">${sortPill('cp', 'Ordenar por CP')}${sortPill('kpc', 'Ordenar por Kinah/CP')}${sortPill('price', 'Ordenar por precio')}<button class="pill ${cfg.pricedOnly ? 'active' : ''}" data-action="pn-priced" title="Ver solo piezas con precio en el mercado de tu servidor">Solo con precio</button></div>
        </div>
        ${compTable}
      </section>`;
  };

  VIEW_RENDER.contenido = (d) => {
    const c = d.character, content = d.content, cl = content.checklist, gates = content.gates, farm = d.farm;
    const guidedPending = cl.pending.filter(t => t.guided);
    const unguidedPending = cl.pending.filter(t => !t.guided);

    const pendingHtml = (c.custom ? `<div class="empty-state"><b>Personaje importado solo con API oficial</b>No hay checklist ni runs locales de Questlog para este personaje. Las mazmorras y el checklist aparecerán automáticamente si es un personaje tuyo que juegas con Questlog abierto.</div>` : guidedPending.map(t => taskRow(t)).join('') || `<div class="empty-state"><b>Sin tareas guiadas pendientes</b>Buen trabajo: Questlog las tiene registradas.</div>`);
    const doneHtml = cl.done.map(t => `<span class="chip tiny green" title="Registrado ×${fmt(t.value)}">✓ ${esc(t.label)}${t.value > 1 ? ' ×' + fmt(t.value) : ''}</span>`).join('');
    const unguidedHtml = unguidedPending.length ? `<div class="divider"></div><div class="muted" style="font-size:11.5px;margin-bottom:6px">Otras actividades sin actividad registrada esta semana:</div><div class="done-chips">${unguidedPending.map(t => `<span class="chip tiny" title="${esc(t.key)}">${esc(t.label)}</span>`).join('')}</div>` : '';

    const gateHtml = gates.map(g => `<div class="gate-row ${g.unlocked ? '' : 'locked'}">
        <span class="gate-il num" title="Poder de Combate requerido">${fmt(g.combatPower)} CP</span>
        <span class="gate-name">${esc(g.area)}${g.difficulty ? ` <small>· ${esc(g.difficulty)}</small>` : ''}${g.estimated ? ' <small>· est.</small>' : ''}${g.note ? ` <small title="${esc(g.note)}">· referencia de jugadores</small>` : ''}</span>
        <span class="gate-status ${g.unlocked ? 'green' : 'muted'}">${icon(g.unlocked ? 'check' : 'lock')} ${g.unlocked ? 'Desbloqueado' : 'Bloqueado'}</span>
      </div>`).join('');
    const _gCaps = d.guide && d.guide.raidCaps;
    const raidCapsHtml = !!(_gCaps && Array.isArray(_gCaps.rows) && _gCaps.rows.length);

    const lb = content.loot || {};
    const ph = lb.perHour || {};
    const odyleHour = [610610013, 610610014, 610610015, 610610016].reduce((n, id) => n + (Number(ph[id]) || 0), 0);
    const lootHtml = `
      <div class="loot-grid">
        <div class="loot-item"><div class="l">Horas registradas</div><div class="v num">${fmt(lb.hours || 0, 1)} h</div><div class="s">${fmt(lb.sessions || 0)} sesiones de loot</div></div>
        <div class="loot-item"><div class="l">Piedras de mejora / h</div><div class="v num gold">${ph[930100023] ? fmtK(ph[930100023]) : '—'}</div><div class="s">${lb.totals?.[930100023] ? 'Total ' + fmtK(lb.totals[930100023]) : 'Sin datos'}</div></div>
        <div class="loot-item"><div class="l">Kinah / h</div><div class="v num">${ph[930100031] ? fmtK(ph[930100031]) : '—'}</div><div class="s">${lb.totals?.[930100031] ? 'Total ' + fmtK(lb.totals[930100031]) : 'Solo drops registrados'}</div></div>
        <div class="loot-item"><div class="l">Odyles / h</div><div class="v num green">${odyleHour ? fmtK(odyleHour) : '—'}</div><div class="s">Todos los niveles sumados</div></div>
      </div>`;

    const checklistSection = `<div class="grid-2 section-gap">
        <section class="card">
          <div class="card-head">
            <div><div class="card-title">${icon('calendar')} Checklist de la semana</div><div class="card-sub">Progreso registrado por Questlog para <b>${esc(c.name)}</b>${cl.period ? ` · periodo actual desde ${fmtDate(cl.period)}` : ''}. Las tareas con prioridad alta son las que más alimentan tus sistemas de mejora.</div></div>
            <span class="chip ${guidedPending.length ? 'red' : 'green'}">${guidedPending.length ? guidedPending.length + ' pendientes' : 'Al día'}</span>
          </div>
          <div class="task-list">${pendingHtml}</div>
          ${unguidedHtml}
          ${doneHtml ? `<div class="divider"></div><div class="muted" style="font-size:11.5px;margin-bottom:6px">Registrado esta semana:</div><div class="done-chips">${doneHtml}</div>` : ''}
        </section>
        <section class="card">
          <div class="card-head">
            <div><div class="card-title">${icon('clock')} Tus sesiones de farmeo</div><div class="card-sub">Media por hora de tus sesiones de loot guardadas en Questlog (todos los personajes de la cuenta). Sirve como referencia de cuánto material entra por hora.</div></div>
          </div>
          ${lootHtml}
          <div class="divider"></div>
          <div class="card-title" style="font-size:13px;margin-bottom:8px">${icon('target')} Siguiente objetivo de Poder de Combate</div>
          ${nextGateNote(c, gates)}
        </section>
      </div>`;

    if (!farm) {
      return `<div class="note-box warn">${icon('alert')} No se pudo calcular el plan de contenido eficiente (revisa el registro del servidor). El checklist y los desbloqueos siguen disponibles.</div>
        ${checklistSection}
        <section class="card section-gap"><div class="card-head"><div><div class="card-title">${icon('shieldCheck')} Desbloqueos por Poder de Combate</div><div class="card-sub">Desde el 16-dic-2026 las Expediciones, Trascendencia y el Santuario piden Poder de Combate (CP) en lugar de nivel de objeto. Tu CP: ${fmt(c.combatPower)}.</div></div></div><div class="gate-list">${gateHtml}</div></section>`;
    }

    const sv = farm.summary?.bestValue, sp = farm.summary?.bestProgress, sr = farm.summary?.bestRaid, sPet = farm.summary?.bestPet;
    const sAw = farm.summary?.awaken;
    const guideMap = new Map((farm.materialGuides || []).map(g => [Number(g.id), g]));
    // Contenido del catálogo que aún no ha salido en Global (o cuyo evento ya terminó): fuera de tablas y recomendaciones.
    const unavail = farm.unavailable || [];
    const unavailRaids = unavail.filter(u => u.kind === 'raid');
    const unavailTxt = unavail.map(u => `${esc(u.name)} (${u.status === 'ended' ? 'evento finalizado: ' : u.status === 'mode' ? 'no disponible: ' : 'previsto: '}${esc(u.date || 'sin fecha')})`).join(' · ');
    const unavailRaidTxt = unavailRaids.map(u => `${esc(u.name)} (${u.status === 'ended' ? 'evento finalizado' : 'aún no disponible'}, ${esc(u.date || 'sin fecha')})`).join(' · ');
    const relAsOf = farm.globalReleaseAsOf ? new Date(farm.globalReleaseAsOf + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : 'hoy';
    const en = farm.energy || {};
    const energyHtml = `<div class="note-box" style="margin-bottom:12px">${icon('bolt')} <b>Energía Odyle (Temporada 2):</b> ${en.known ? `tienes <b>${fmt(en.current)} E</b> (${fmt(en.currentCubes40)} cubos de 40 E ahora mismo) · ` : ''}regenera <b>${fmt(en.regenPerDay)} E/día</b> (+15 cada 3 h · ${fmt(en.regenPerWeek)} E/semana) · tope ${fmt(en.capBase)} E (${fmt(en.capMembership)} con membresía) · cada cubo de nivel 45 cuesta <b>${fmt(en.defaultCubeCost)} E</b> (≈ ${fmt(en.claimsPerDayAt40)} cubos/día; Exploración temprana 20/30 E). Referencia: ${fmtK(en.shopKinahPer40)} Kinah por 40 E en el Mercader de la Brisa → <b>${fmt(en.kinahPerEnergy)} Kinah/E</b>; los valores «netos» descuentan ese coste de oportunidad. Límite de Kina al 100 % semanal por servidor: ${fmt(en.fullKinahWeeklyClears?.exploration)} claros Exploración · ${fmt(en.fullKinahWeeklyClears?.conquest)} Conquest/Hard · ${fmt(en.fullKinahWeeklyClears?.transcendence)} Trascendencia. Desde el 16-dic-2026 sin membresía: 1 inyección por cubo; con membresía: hasta 2 (80 E).</div>`;

    const recCards = `<div class="rec-grid">
        <div class="rec-card">
          <div class="rec-kicker">${icon('chart')} Mazmorra repetible más rentable</div>
          ${sv ? `<div class="rec-title">${esc(sv.title)}</div>
            <div class="rec-main">≈ <b>${fmtK(sv.perHour)} Kinah/h netos</b> tras energía (<b>${fmtK(sv.perRun)} por cubo</b>; bruto ${fmtK(sv.grossPerRun)} − ${fmtK(sv.energyValuePerRun)} de ${fmt(sv.energyPerRun)} E). Clear ${fmt(sv.clearMin, 1)} min ${sv.clearObserved ? 'observado' : 'estimado'}${sv.runsObserved ? ` · ${fmt(sv.runsObserved)} runs tuyos` : ''}.${sv.ties > 1 ? ` Empata en valor/h con ${esc(sv.tieTitles.join(', '))}.` : ''}</div>
            <div class="rec-foot"><span class="chip tiny green">Repetible</span><span class="chip tiny gold">⚡ ${fmt(sv.energyPerRun)} E/cubo · ${fmt(sv.claimsPerDay)} cubos/día · neto ${fmtK(sv.perDay)}/día</span>${sv.kinahNetPerHour != null ? `<span class="chip tiny gold">${fmtK(sv.kinahNetPerHour)} Kinah/h netos</span>` : ''}${sv.enhanceStonesPerHour ? `<span class="chip tiny">${fmtK(sv.enhanceStonesPerHour)} P. mejora/h</span>` : ''}${sv.shardsPerHour ? `<span class="chip tiny purple">${fmt(sv.shardsPerHour, 1)} fragmentos/h</span>` : ''}${sv.progressPerHour ? `<span class="chip tiny blue">Avance ${fmt(sv.progressPerHour, 1)}%/h</span>` : ''}</div>`
            : `<div class="rec-title">Sin datos suficientes</div><div class="rec-main">Juega unas cuantas mazmorras con Questlog abierto para medir tu eficiencia real.</div>`}
        </div>
        <div class="rec-card green">
          <div class="rec-kicker">${icon('target')} Mazmorra que más avanza tus mejoras</div>
          ${sp ? `<div class="rec-title">${esc(sp.title)}</div>
            <div class="rec-main">Cubre <b>${fmt(sp.progressPerDay, 1)}%</b> de tus materiales pendientes por día de energía (<b>${fmt(sp.progressPerHour, 1)}%/h</b> de juego): ${sp.usefulDrops?.map(u => `${esc(shortMat(u.name))} <b>${fmt(u.perHour, 1)}/h</b>${u.runsForNeed ? ` (${fmt(u.runsForNeed)} runs)` : ''}`).join(' · ') || 'sin materiales directos'}. Además rinde ≈ <b>${fmtK(sp.perDay)} Kinah/día netos</b> (${fmtK(sp.perHour)}/h) tras energía.${sp.ties > 1 ? ` Empata con ${esc(sp.tieTitles.join(', '))}.` : ''}</div>
            <div class="rec-foot"><span class="chip tiny green">Repetible · ${fmt(sp.progressPerDay, 1)}%/día</span><span class="chip tiny gold">⚡ ${fmt(sp.energyPerRun)} E/run · ${fmt(sp.claimsPerDay)} cubos/día</span><span class="chip tiny">Sobre tus próximas mejoras + sistemas</span></div>`
            : `<div class="rec-title">Sin materiales pendientes</div><div class="rec-main">Tus próximas mejoras ya están cubiertas por inventario o no hay pasos con coste.</div>`}
        </div>
        <div class="rec-card blue">
          <div class="rec-kicker">${icon('calendar')} Raid semanal (no repetible)</div>
          ${sr ? `<div class="rec-title">${esc(sr.title)}</div>
            <div class="rec-main">≈ <b>${fmtK(sr.perRun)} Kinah</b> netos por clear tras ${fmt(sr.energyPerRun)} E de energía (bruto ${fmtK(sr.grossPerRun)})${sr.progressPerRun > 0 ? ` y cubre <b>${fmt(sr.progressPerRun, 1)}%</b> de tus materiales por clear` : ''}. <b>Es una raid semanal</b>${sr.membersTxt ? ` de ${esc(sr.membersTxt)} jugadores` : ''}: se hace una vez por reset semanal, no se puede farmear en bucle como las mazmorras.${sr.ties > 1 ? ` Empata con ${esc(sr.tieTitles.join(', '))} en valor y avance por clear.` : ''}</div>
            <div class="rec-foot"><span class="chip tiny purple">Raid semanal</span>${sr.gateCombatPower != null ? `<span class="chip tiny ${sr.gateEstimated ? 'gold' : 'green'}" title="${esc(sr.gateNote || 'Requisito de CP de la Temporada 2')}">✓ CP ${fmt(sr.gateCombatPower)}${sr.gateEstimated ? ' (est.)' : ''}</span>` : ''}<span class="chip tiny gold">⚡ ${fmt(sr.energyPerRun)} E/clear</span>${sr.kinahPerRun > 0 ? `<span class="chip tiny gold">${fmtK(sr.kinahPerRun)} Kinah netos/clear</span>` : ''}${sr.clearMin ? `<span class="chip tiny">Clear ${fmt(sr.clearMin, 1)} min ${sr.clearObserved ? 'obs.' : 'est.'}</span>` : ''}${sr.usefulDrops?.slice(0, 2).map(u => `<span class="chip tiny">${esc(farmChipName(u.name))} ${fmt(u.expected, 2)}/clear${u.coveragePerRunPct > 0 ? ` (${fmt(u.coveragePerRunPct, 1)}%)` : ''}</span>`).join('') || ''}</div>`
            : `<div class="rec-title">Sin raid semanal disponible</div><div class="rec-main">No hay ninguna raid semanal desbloqueada ahora mismo para tu CP (${fmt(d.character.combatPower)} CP).${unavailRaidTxt ? ` No se recomiendan las raids no disponibles en Global: ${unavailRaidTxt}.` : ''} Ludra pide ~180k CP en Normal y ~235k en Hard (referencia de jugadores; NC no publicó el CP).</div>`}
        </div>
        <div class="rec-card purple">
          <div class="rec-kicker">${icon('star')} Mascotas, almas y apariencias</div>
          ${sPet ? `<div class="rec-title">${esc(sPet.title)}</div>
            <div class="rec-main">≈ <b>${fmt(sPet.totalPerRun, 2)} almas/mascotas por run</b> en los runs de tu cuenta registrados en Questlog (${fmt(sPet.runs)} runs). La más habitual: <b>${esc(petShortName(sPet.topName || ''))}</b> (${esc(sPet.topKind || '')}) con ${fmt(sPet.topPct, 0)}% de aparición y ${fmt(sPet.topAvg, 2)}/run.</div>
            <div class="rec-foot"><span class="chip tiny purple">Colección ${farm.petFarming.collectionSource === 'cuenta-local' ? 'cuenta Questlog ' : ''}${fmt(farm.petFarming.ownedCount)}/${fmt(farm.petFarming.totalPets)} (${fmt(farm.petFarming.completionPct, 1)}%)</span>${farm.petFarming.missingObtainableCount ? `<span class="chip tiny gold">${farm.petFarming.missingObtainableCount} obtenibles por farmeo</span>` : `<span class="chip tiny">${fmt(farm.petFarming.missingOther?.length || farm.petFarming.missingCount)} especiales de evento/tienda</span>`}</div>`
            : `<div class="rec-title">Aún sin drops observados</div><div class="rec-main">Cuando Questlog registre runs con almas o apariencias, verás aquí las mazmorras que más mascotas dan.</div>`}
        </div>
      </div>`;

    const kpiCards = `<div class="kpi-grid section-gap">
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Valor neto / hora (tras energía)</span><span class="kpi-icon gold">${icon('compass')}</span></div>
          <div class="kpi-value num gold">${sv ? fmtK(sv.perHour) + ' /h' : '—'}</div><div class="kpi-sub">${sv ? `<b>${esc(sv.title)}</b> · ${fmtK(sv.perRun)} netos/cubo · ${fmtK(sv.perDay)} netos/día con ${fmt(sv.claimsPerDay)} cubos de ${fmt(sv.energyPerRun)} E${sv.kinahNetPerHour != null ? ' · ' + fmtK(sv.kinahNetPerHour) + ' Kinah/h netos' : ''}${sv.enhanceStonesPerHour ? ' · ' + fmtK(sv.enhanceStonesPerHour) + ' P. mejora/h' : ''}${sv.shardsPerHour ? ' · ' + fmt(sv.shardsPerHour, 1) + ' fragmentos/h' : ''}` : 'Sin datos'}</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Avance en mazmorras / día de energía</span><span class="kpi-icon green">${icon('target')}</span></div>
          <div class="kpi-value num green">${sp ? fmt(sp.progressPerDay, 1) + ' %/día' : '—'}</div><div class="kpi-sub">${sp ? `<b>${esc(sp.title)}</b> · ${fmt(sp.progressPerHour, 1)}%/h de juego · ${fmt(sp.energyPerRun)} E/run (${fmt(sp.claimsPerDay)} cubos/día) · clear ${fmt(sp.clearMin || 0, 1)} min` : 'Sin materiales pendientes o sin mazmorras desbloqueadas'}</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Raid semanal recomendada</span><span class="kpi-icon purple">${icon('calendar')}</span></div>
          <div class="kpi-value num small">${sr ? esc(sr.title) : '—'}</div><div class="kpi-sub">${sr ? `<b>${fmtK(sr.perRun)} Kinah netos/clear</b> tras ${fmt(sr.energyPerRun)} E${sr.progressPerRun > 0 ? ` · cubre ${fmt(sr.progressPerRun, 1)}% de materiales por clear` : ''} · 1 clear por semana, no repetible` : 'Sin raid semanal disponible ahora mismo (revisa tu CP para Ludra)'}</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Despertar (garantizado)</span><span class="kpi-icon">${icon('shieldCheck')}</span></div>
          <div class="kpi-value num small">${sAw ? esc(sAw.name) : (farm.awakenRows?.[0]?.baseName || '—')}</div><div class="kpi-sub">${sAw ? `<b>${fmt(sAw.stones)} P. mejora</b> + <b>${fmt(sAw.shards)} fragmentos</b> + cofres de mascota/ascenso por clear` : 'Sin datos'}</div></div>
      </div>`;

    // ----- Próximas mejoras: cómo conseguirlas -----
    const targetsHtml = (farm.targets || []).length
      ? `<div class="ft-grid">${farm.targets.map(t => farmTargetCard(t, guideMap)).join('')}</div>`
      : `<div class="empty-state"><b>Sin próximas mejoras con coste</b>No hay pasos pendientes con materiales rastreados.</div>`;

    // ----- Guías de materiales -----
    const guidesHtml = (farm.materialGuides || []).length
      ? `<div class="mg-grid">${farm.materialGuides.map(materialGuideCard).join('')}</div>`
      : `<div class="empty-state"><b>Sin materiales pendientes</b>No hay materiales que farmear para tus próximas mejoras.</div>`;

    // ----- Tablas de contenido: mazmorras repetibles y raids semanales -----
    const allRows = farm.contentRows || [];
    const partyRows = allRows.filter(r => r.cadence !== 'weekly');
    const weeklyRows = allRows.filter(r => r.cadence === 'weekly');
    const matChipsForParty = (r) => {
      const chips = [];
      if (r.enhanceStonesPerHour > 0) chips.push(`<span class="odyle-chip" title="Piedra de mejora: ${fmt(r.enhanceStones)} por run">P. mejora <b>${fmtK(r.enhanceStonesPerHour)}/h</b></span>`);
      if (r.shardsPerHour > 0) chips.push(`<span class="odyle-chip" title="Fragmento de Piedra de superación: ${fmt(r.shards, 2)} por run">Fragmentos <b>${fmt(r.shardsPerHour, 1)}/h</b></span>`);
      if (r.soulStones > 0) chips.push(`<span class="odyle-chip" title="Piedra filosofal: Revelación: ${fmt(r.soulStones, 3)} por run">P. filosofal <b>${fmt(r.soulStoneChancePct, 1)}%</b>/run</span>`);
      if (r.magicStonesPerHour > 0) chips.push(`<span class="odyle-chip" title="Piedras de maná: ${fmt(r.magicStones, 1)} por run">P. maná <b>${fmt(r.magicStonesPerHour, 1)}/h</b></span>`);
      if (r.potentialStones > 0) chips.push(`<span class="odyle-chip">P. potencial <b>${fmt(r.potentialStones, 2)}/run</b></span>`);
      return (chips.slice(0, 3).join('') + (chips.length > 3 ? ` <span class="muted" style="font-size:10px">+${chips.length - 3}</span>` : '')) || '<span class="muted">—</span>';
    };
    const matChipsForRaid = (r) => {
      const chips = [];
      if (r.enhanceStones > 0) chips.push(`<span class="odyle-chip">P. mejora <b>${fmt(r.enhanceStones)}/clear</b></span>`);
      if (r.shards > 0) chips.push(`<span class="odyle-chip">Fragmentos <b>${fmt(r.shards, 2)}/clear</b></span>`);
      if (r.soulStones > 0) chips.push(`<span class="odyle-chip" title="Piedra filosofal: Revelación: ${fmt(r.soulStones, 3)} por clear">P. filosofal <b>${fmt(r.soulStoneChancePct, 1)}%</b>/clear</span>`);
      if (r.magicStones > 0) chips.push(`<span class="odyle-chip">P. maná <b>${fmt(r.magicStones, 1)}/clear</b></span>`);
      if (r.potentialStones > 0) chips.push(`<span class="odyle-chip">P. potencial <b>${fmt(r.potentialStones, 2)}/clear</b></span>`);
      return (chips.slice(0, 3).join('') + (chips.length > 3 ? ` <span class="muted" style="font-size:10px">+${chips.length - 3}</span>` : '')) || '<span class="muted">—</span>';
    };
    const farmRowHtml = (r, weekly) => {
      const gateChip = r.gateCombatPower == null ? '' : `<span class="chip tiny ${r.unlocked ? (r.gateEstimated ? 'gold' : 'green') : 'red'}" title="${esc(r.gateNote || 'Poder de Combate requerido (Temporada 2)')}">${r.unlocked ? '✓' : icon('lock')} CP ${fmt(r.gateCombatPower)}${r.gateEstimated ? ' (est.)' : ''}</span>`;
      const energyChip = `<span class="chip tiny gold" title="Energía Odyle que consume abrir el cubo de recompensa">⚡ ${fmt(r.energyPerRun)} E/${weekly ? 'clear' : 'run'}</span>`;
      const variantChip = r.variants > 1 ? `<span class="chip tiny" title="Variantes del catálogo: ${esc((r.variantIds || []).join(', '))}">${r.variants} variantes</span>` : '';
      const cadenceChip = weekly ? `<span class="chip tiny purple">Raid semanal</span>` : '';
      const usefulList = r.usefulDrops || [];
      const useful = weekly
        ? usefulList.slice(0, 1).map(u => `<span class="odyle-chip" title="${esc(u.name)}${u.viaConversion ? ' (vía fragmento, ref. 1:1)' : ''} · ${fmt(u.expected, 2)} por clear · cubre ${fmt(u.coveragePerRunPct, 1)}% de lo que falta">${esc(farmChipName(u.name))} <b>${fmt(u.expected, 2)}/clear</b>${u.coveragePerRunPct > 0 ? ` · ${fmt(u.coveragePerRunPct, 1)}%` : ''}</span>`).join('') + (usefulList.length > 1 ? ` <span class="muted" style="font-size:10px" title="${esc(usefulList.slice(1).map(u => `${farmChipName(u.name)} ${fmt(u.expected, 2)}/clear (${fmt(u.coveragePerRunPct, 1)}%)`).join(' · '))}">+${usefulList.length - 1} más</span>` : '')
        : usefulList.slice(0, 1).map(u => `<span class="odyle-chip" title="${esc(u.name)}${u.viaConversion ? ' (vía fragmento, ref. 1:1)' : ''} · ${fmt(u.perHour, 2)}/h · cubre ${fmt(u.coveragePerHourPct, 1)}%/h de lo que falta">${esc(farmChipName(u.name))} <b>${fmt(u.perHour, 1)}/h</b>${u.runsForNeed ? ` · ${fmt(u.runsForNeed)} runs` : ''}</span>`).join('') + (usefulList.length > 1 ? ` <span class="muted" style="font-size:10px" title="${esc(usefulList.slice(1).map(u => `${farmChipName(u.name)} ${fmt(u.perHour, 1)}/h`).join(' · '))}">+${usefulList.length - 1} más</span>` : '');
      const obs = (r.observedDrops || []).slice(0, 2).map(o => `<span class="odyle-chip" title="${esc(o.name)} · ${fmt(o.avgPerRun, 2)}/run">${esc(petShortName(o.name))} <b>${fmt(o.observedPct, 0)}%</b></span>`).join('');
      const clearCell = `<td class="right num">${fmt(r.clearMin, 1)} min<div class="cell-item-sub">${r.clearObserved ? 'observado' : 'estimado'}${r.runsObserved ? ' · ' + fmt(r.runsObserved) + ' runs' : ''}</div></td>`;
      if (weekly) {
        return `<tr class="${r.unlocked ? '' : 'locked-row'}">
          <td><div class="cell-item-name">${esc(r.title)} ${gateChip} ${energyChip}</div><div class="cell-item-sub">${esc(r.catEs)}${r.membersTxt ? ' · ' + esc(r.membersTxt) + ' pers.' : ''}${r.bosses.length ? ' · ' + esc(r.bosses.slice(0, 2).join(', ')) : ''} ${cadenceChip}${variantChip}</div></td>
          <td class="right"><span class="k-ratio num purple">${r.progressPerRun ? fmt(r.progressPerRun, 1) + '%' : '—'}</span><div class="cell-item-sub">${r.progressPerRun ? 'de lo que falta / clear' : ''}</div><div class="odyle-chips left" style="margin-top:4px">${useful}</div></td>
          <td class="right"><span class="k-ratio num">${fmtK(r.marketValueNetPerRun)}</span><div class="cell-item-sub">neto/clear (bruto ${fmtK(r.marketValuePerRun)} − ${fmtK(r.energyValuePerRun)} de ${fmt(r.energyPerRun)} E)${r.observedOdyle ? ' · incl. Odyles obs.' : ''}</div></td>
          <td class="right num">${r.kinahNetPerRun ? fmtK(r.kinahNetPerRun) + ' /clear' : '—'}<div class="cell-item-sub">neto tras energía (bruto ${fmtK(r.kinah)})</div></td>
          <td><div class="odyle-chips left">${matChipsForRaid(r)}</div></td>
          ${clearCell}
          <td><div class="odyle-chips left">${obs || '<span class="muted">—</span>'}</div></td>
        </tr>`;
      }
      return `<tr class="${r.unlocked ? '' : 'locked-row'}">
        <td><div class="cell-item-name">${esc(r.title)} ${gateChip} ${energyChip}</div><div class="cell-item-sub">${esc(r.catEs)}${r.membersTxt ? ' · ' + esc(r.membersTxt) + ' pers.' : ''}${r.bosses.length ? ' · ' + esc(r.bosses.slice(0, 2).join(', ')) : ''} ${cadenceChip}${variantChip} · ${fmt(r.claimsPerDay)} cubos/día máx. por regeneración</div></td>
        <td class="right"><span class="k-ratio num">${r.progressPerHour ? fmt(r.progressPerHour, 1) + '%' : '—'}</span><div class="cell-item-sub">${r.progressPerHour ? `de lo que falta / h · ${fmt(r.progressPerDay, 1)}%/día de energía` : ''}</div><div class="odyle-chips left" style="margin-top:4px">${useful}</div></td>
        <td class="right"><span class="k-ratio num">${fmtK(r.marketValueNetPerHour)}</span><div class="cell-item-sub">neto/h · ${fmtK(r.marketValueNetPerDay)}/día · ${fmtK(r.marketValueNetPerRun)}/run neto (bruto ${fmtK(r.marketValuePerRun)} − ${fmtK(r.energyValuePerRun)} de ${fmt(r.energyPerRun)} E)${r.observedOdyle ? ' · incl. Odyles obs.' : ''}</div></td>
        <td class="right num">${r.kinahNetPerHour ? fmtK(r.kinahNetPerHour) : '—'}<div class="cell-item-sub">${r.kinahNetPerRun ? fmtK(r.kinahNetPerRun) + '/run neto · bruto ' + fmtK(r.kinah) : ''}</div></td>
        <td><div class="odyle-chips left">${matChipsForParty(r)}</div></td>
        ${clearCell}
        <td><div class="odyle-chips left">${obs || '<span class="muted">—</span>'}</div></td>
      </tr>`;
    };
    const partyTableRows = partyRows.map(r => farmRowHtml(r, false)).join('');
    const raidTableRows = weeklyRows.map(r => farmRowHtml(r, true)).join('');

    // ----- Diarias y Despertar -----
    const awakenGroups = [];
    for (const r of farm.awakenRows || []) {
      let g = awakenGroups.find(x => x.base === r.baseName);
      if (!g) { g = { base: r.baseName, rows: [], rewards: r.rewards }; awakenGroups.push(g); }
      g.rows.push(r);
    }
    const awakenHtml = awakenGroups.length ? `<div class="special-grid">${awakenGroups.map(g => `<div class="special-card">
        <div class="special-head"><b>${esc(g.base)}</b><span class="chip tiny">${g.rows.length} dificultades</span></div>
        <div class="special-rewards">${g.rewards.map(rewardChip).join('')}</div>
        <div class="done-chips">${g.rows.map(r => `<span class="chip tiny">${esc(r.diffLabel || r.name)}</span>`).join('')}</div>
      </div>`).join('')}</div>` : `<div class="muted">Sin datos de Despertar.</div>`;
    const dailyHtml = (farm.dailyRows || []).length ? `<div class="special-grid" style="margin-top:12px">${farm.dailyRows.map(r => `<div class="special-card">
        <div class="special-head"><b>${esc(r.name)}</b>${r.level ? `<span class="chip tiny">Nv. ${r.level}</span>` : ''}</div>
        <div class="special-rewards">${r.rewards.map(rewardChip).join('')}</div>
        ${r.valuePerRun ? `<div class="cell-item-sub">Valor de mercado aprox. ${fmtK(r.valuePerRun)} Kinah por clear</div>` : ''}
      </div>`).join('')}</div>` : '';

    // ----- Mascotas, almas y apariencias -----
    const pf = farm.petFarming || {};
    const petDungeonRows = (pf.petDungeons || []).map(pd => `<tr>
        <td><div class="cell-item-name">${esc(pd.title)} ${pd.cadence === 'weekly' ? '<span class="chip tiny purple">Raid semanal</span>' : ''}</div><div class="cell-item-sub">${pd.medianClearMin ? 'Clear ' + fmt(pd.medianClearMin, 1) + ' min' : '—'}</div></td>
        <td class="right num">${fmt(pd.runs)}</td>
        <td class="right num">${fmt(pd.totalPerRun, 2)}<div class="cell-item-sub">almas/mascotas por run</div></td>
        <td><div class="pet-chips">${(pd.drops || []).map(dd => `<span class="odyle-chip" title="${esc(dd.name)} · ${esc(dd.kind)}${dd.owned === true ? ' · la tienes' : dd.owned === false ? ' · te falta' : ''}">${esc(petShortName(dd.name))} <b>${fmt(dd.observedPct, 0)}%</b>${dd.owned === true ? ' ✓' : dd.owned === false ? ' <span class="gold">nueva</span>' : ''}</span>`).join('')}</div></td>
      </tr>`).join('');
    const petDropRows = (pf.topDrops || []).slice(0, 20).map(pd => `<tr>
        <td><div class="cell-item-name">${esc(petShortName(pd.name))}</div><div class="cell-item-sub">${esc(pd.kind)}${pd.family ? ' · ' + esc(pd.family) : ''}</div></td>
        <td>${pd.petName ? `${esc(pd.petName)}${pd.owned === true ? ' <span class="chip tiny green">✓ tienes</span>' : pd.owned === false ? ' <span class="chip tiny gold">te falta</span>' : ''}` : '—'}</td>
        <td>${esc(pd.title)}</td>
        <td class="right num">${fmt(pd.runs)}</td>
        <td class="right num">${fmt(pd.observedPct, 1)}%</td>
        <td class="right num">${fmt(pd.avgPerRun, 2)}</td>
        <td class="right num">${pd.perHour != null ? fmt(pd.perHour, 2) : '—'}</td>
        <td class="right num">${pd.db ? fmt(pd.db.chancePct, 2) + '%' : '—'}</td>
      </tr>`).join('');

    const petsSection = `<section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('star')} Mascotas, almas y apariencias: dónde farmearlas</div><div class="card-sub">Drops observados en <b>todos los runs de tu cuenta</b> registrados por Questlog (cualquier personaje). El % es la proporción de runs en los que cayó al menos una unidad; la media/run cuenta todas las unidades. La columna del catálogo muestra la probabilidad del enemigo que las suelta cuando Questlog DB la conoce. Las <b>raids semanales</b> se marcan como tales: sus almas solo se pueden conseguir una vez por reset semanal.</div></div>
          <span class="chip purple">${pf.collectionSource === 'cuenta-local' ? 'Cuenta Questlog · ' : ''}Colección ${fmt(pf.ownedCount)}/${fmt(pf.totalPets)} · ${fmt(pf.completionPct, 1)}%</span>
        </div>
        <div class="loot-grid" style="margin-bottom:14px">
          <div class="loot-item"><div class="l">${pf.collectionSource === 'cuenta-local' ? 'Mascotas en la cuenta Questlog' : 'Mascotas en colección'}</div><div class="v num">${fmt(pf.ownedCount)} / ${fmt(pf.totalPets)}</div><div class="s">${fmt(pf.completionPct, 1)}% completada${pf.collectionSource === 'cuenta-local' ? ' · personaje importado sin lista propia' : ''}</div></div>
          <div class="loot-item"><div class="l">Faltantes</div><div class="v num gold">${fmt(pf.missingCount)}</div><div class="s">${pf.missingObtainableCount ? `${fmt(pf.missingObtainableCount)} con fuente de farmeo conocida` : 'Todas especiales de evento/tienda'}</div></div>
          <div class="loot-item"><div class="l">Mejor contenido de almas</div><div class="v num" style="font-size:14px">${esc(sPet?.title || '—')}</div><div class="s">${sPet ? `${fmt(sPet.totalPerRun, 2)} almas/mascotas por run · ${fmt(sPet.runs)} runs${sPet.cadence === 'weekly' ? ' · raid semanal' : ''}` : 'Sin datos'}</div></div>
          <div class="loot-item"><div class="l">Dónde aparecen</div><div class="v num green">${(pf.petDungeons || []).length}</div><div class="s">mazmorras y raids con almas o apariencias registradas</div></div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Mazmorra</th><th class="right">Runs</th><th class="right">Almas / run</th><th>Almas, mascotas y apariencias observadas</th></tr></thead>
            <tbody>${petDungeonRows || `<tr><td colspan="4"><div class="empty-state"><b>Sin drops de mascotas registrados</b>Cuando tus runs incluyan almas de mascota o apariencias aparecerán aquí.</div></td></tr>`}</tbody>
          </table>
        </div>
        ${pf.missingOther?.length ? `<div class="divider"></div><div class="muted" style="font-size:11.5px;margin-bottom:6px">Mascotas que no tienes y que el catálogo no asocia a ninguna fuente de farmeo (normalmente evento, tienda o logros):</div><div class="done-chips">${pf.missingOther.map(n => `<span class="chip tiny">${esc(n)}</span>`).join('')}</div>` : ''}
        ${(pf.missingPets || []).length ? `<div class="divider"></div><div class="muted" style="font-size:11.5px;margin-bottom:6px">Mascotas faltantes con fuente conocida:</div><div class="done-chips">${pf.missingPets.map(p => `<span class="chip tiny gold">${esc(p.name)}${p.drop ? ' · ' + esc(p.drop.title) + ' ' + fmt(p.drop.observedPct, 0) + '%' : ''}</span>`).join('')}</div>` : ''}
        <div class="divider"></div>
        <div class="card-title" style="font-size:13px;margin-bottom:8px">${icon('search')} Top almas, mascotas y apariencias por media de drops</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Objeto</th><th>Mascota</th><th>Mazmorra</th><th class="right">Runs</th><th class="right">% runs</th><th class="right">Media / run</th><th class="right">Media / h</th><th class="right">Catálogo (enemigo)</th></tr></thead>
            <tbody>${petDropRows || `<tr><td colspan="8"><div class="empty-state"><b>Sin datos</b>Juega con Questlog abierto para registrar drops.</div></td></tr>`}</tbody>
          </table>
        </div>
        <div class="note-box" style="margin-top:12px">${icon('info')} Los cofres de mascota de progreso del Despertar (20 por clear) dan mascotas adicionales, pero el catálogo no detalla qué mascota contiene cada cofre. La conversión de fragmentos de superación tampoco tiene ratio publicado: las cifras marcadas como «ref. 1:1» son orientativas.</div>
      </section>`;

    return `
      ${energyHtml}
      ${recCards}
      ${kpiCards}

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('target')} Tus próximas mejoras: cómo conseguir lo que falta</div><div class="card-sub">Para cada mejora de tu ranking (coste total = Kinah + materiales) se muestra cuánto tienes, cuánto falta y en qué contenido se farmea. Las horas son estimaciones de <b>tiempo de juego</b> con mazmorras repetibles (se pueden solapar); además se calcula la <b>energía Odyle</b> necesaria (cada cubo cuesta 40 E) y los <b>días de regeneración</b> a 120 E/día. Las <b>raids semanales</b> se listan aparte por clears/semanas (1 clear por semana), sin mezclarlas con el farmeo repetible.</div></div>
          <span class="chip">${(farm.targets || []).length} mejoras</span>
        </div>
        ${targetsHtml}
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('material')} Fuentes para tus materiales</div><div class="card-sub">Dónde cae cada material que necesitan tus próximas mejoras y sistemas: mazmorras repetibles (con % por run, runs, horas y energía Odyle), <b>raids semanales</b> (marcadas como «Raid semanal», con clears y semanas a 1 clear/semana), recompensas garantizadas, jefes que lo sueltan, cofres/paquetes, misiones y logros. Ordenado por lo que más te falta.</div></div>
          <span class="chip">${(farm.materialGuides || []).length} materiales</span>
        </div>
        ${guidesHtml}
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('compass')} Mazmorras repetibles y raids semanales</div><div class="card-sub">Las <b>mazmorras en grupo</b> se pueden repetir, pero <b>reclamar el cubo de recompensa gasta Energía Odyle</b> (40 E en nivel 45; 20/30 E en Exploración temprana). La energía regenera 120 E/día (3 cubos de 40 E), así que los rankings usan el <b>valor neto</b> tras descontar la energía a 2.500 Kinah/E (100.000 Kinah por 40 E en el Mercader de la Brisa) y el <b>avance por día de energía</b>. <b>Valor bruto</b> = Kinah + Odyles observados en tus runs + objetos comerciables a precio de mercado de Kaisinel (esperanza según probabilidades del catálogo; no incluye objetos ligados). Las <b>raids de 10 jugadores</b> (Forja Abismal: Ludra; Cáliz de Muspel y Purificatorio de Erosión no están disponibles) son <b>semanales</b>: se muestran aparte por clear. El clear es tu mediana observada si tienes runs; si no, una estimación.</div></div>
          <span class="chip">${partyRows.length} mazmorras · ${weeklyRows.length} raids</span>
        </div>
        <div class="card-title" style="font-size:13px;margin-bottom:8px">${icon('compass')} Mazmorras repetibles <span class="muted" style="font-weight:500;font-size:11.5px">· valores netos por hora (bruto − energía) y por día de energía</span></div>
        <div class="table-wrap">
          <table class="data-table farm-table">
            <thead><tr><th>Mazmorra</th><th class="right">Avance</th><th class="right">Valor neto</th><th class="right">Kinah neto</th><th>Materiales</th><th class="right">Clear</th><th>Botín observado</th></tr></thead>
            <tbody>${partyTableRows || `<tr><td colspan="7"><div class="empty-state"><b>Sin datos de mazmorras</b>No se pudo cargar el catálogo de mazmorras.</div></td></tr>`}</tbody>
          </table>
        </div>
        <div class="divider"></div>
        <div class="card-title" style="font-size:13px;margin-bottom:8px">${icon('calendar')} Raids semanales <span class="muted" style="font-weight:500;font-size:11.5px">· 10 jugadores · 1 clear por reset semanal · valores netos por clear (descontando su energía)</span></div>
        <div class="table-wrap">
          <table class="data-table farm-table">
            <thead><tr><th>Raid</th><th class="right">Avance / clear</th><th class="right">Valor neto / clear</th><th class="right">Kinah neto / clear</th><th>Materiales / clear</th><th class="right">Clear</th><th>Botín observado</th></tr></thead>
            <tbody>${raidTableRows || `<tr><td colspan="7"><div class="empty-state"><b>Sin raids en el catálogo</b></div></td></tr>`}</tbody>
          </table>
        </div>
        ${unavail.length ? `<div class="note-box" style="margin-top:12px">${icon('info')} <b>Fuera de tablas, guías y recomendaciones por no estar disponibles en Global (${esc(relAsOf)}):</b> ${unavailTxt}. Se añadirán automáticamente cuando salgan (o cuando vuelva su evento).</div>` : ''}
        <div class="note-box" style="${unavail.length ? '' : 'margin-top:12px'}">${icon('info')} Los valores de mercado son esperanzas matemáticas: drops raros de mucho valor (por ejemplo alas selladas) suben la media aunque no caigan en la mayoría de runs. Los requisitos de acceso son de <b>Poder de Combate</b> (tabla oficial de la Temporada 2, 16-dic-2026); tu CP es <b>${fmt(c.combatPower)}</b>. El CP de Ludra es una referencia estimada de jugadores (NC no lo publicó). Si el catálogo tiene varias entradas con el mismo nombre y dificultad se muestra la mejor y se indica el número de variantes. Las zonas por fases (Base de Investigación Deus, Arkanis Fragmentado, Templo Divino de Vida Hundido, Espejo de Deseo Rojo, Caverna del Cuerno Abismal) no tienen Fácil/Normal/Hard: se muestran como «Fase N» con su requisito de CP. El «techo» del catálogo (cubos hasta la elección garantizada) no es un límite semanal: las raids son semanales por su tipo de contenido.</div>
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('bolt')} Diarias y Despertar con recompensa garantizada</div><div class="card-sub">Estas entradas no tienen probabilidad en el catálogo: sus recompensas son fijas por clear (Piedra de mejora, fragmentos de superación, cofres de mascota de progreso, cofres de vinculación de ascenso y Kinah). Perfectas para acumular materiales ligados que no se compran en el mercado. El juego puede limitar cuántas veces se hacen al día o a la semana.</div></div>
          <span class="chip green">${awakenGroups.length} zonas · ${(farm.dailyRows || []).length} diarias</span>
        </div>
        <div class="card-title" style="font-size:13px;margin-bottom:8px">${icon('layers')} Despertar</div>
        ${awakenHtml}
        ${dailyHtml ? `<div class="divider"></div><div class="card-title" style="font-size:13px;margin-bottom:8px">${icon('calendar')} Diarias</div>${dailyHtml}` : ''}
      </section>

      ${petsSection}

      ${checklistSection}

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('shieldCheck')} Desbloqueos por Poder de Combate (Temporada 2)</div><div class="card-sub">Desde el 16-dic-2026 las Expediciones, Trascendencia y el Santuario piden <b>Poder de Combate</b> (tabla oficial del parche). Tu CP: <b>${fmt(c.combatPower)}</b>. El CP de Ludra no fue publicado por NC: se usa una referencia de jugadores marcada como estimada.</div></div>
        </div>
        <div class="gate-list">${gateHtml}</div>
      </section>
      ${raidCapsHtml ? `<section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('target')} Requisitos de Accuracy y Crítico por raid <span class="chip tiny blue">Guía PvE</span></div><div class="card-sub">${esc((d.guide && d.guide.raidCaps && d.guide.raidCaps.note) || '')}</div></div>
          <span class="chip tiny">Kanonxo</span>
        </div>
        <div class="table-wrap"><table class="caps-table"><thead><tr><th>Raid</th><th>Jefe</th><th class="num">Accuracy</th><th class="num">Crítico</th><th>Nota</th></tr></thead><tbody>${((d.guide && d.guide.raidCaps && d.guide.raidCaps.rows) || []).map(r => `<tr><td><b>${esc(r.raid)}</b></td><td>${esc(r.boss || '')}</td><td class="num"><b class="num blue">${r.accuracy != null ? fmt(r.accuracy) : '—'}</b></td><td class="num"><b class="num green">${r.crit != null ? fmt(r.crit) : '—'}</b></td><td class="muted" style="font-size:11.5px">${esc(r.note || '')}</td></tr>`).join('')}</tbody></table></div>
      </section>` : ''}
    `;
  };

  function nextGateNote(c, gates) {
    const cp = Number(c.combatPower || 0);
    const locked = gates.find(g => !g.unlocked);
    if (!locked) return `<div class="note-box">${icon('check')} Con <b>${fmt(cp)} CP</b> tienes acceso a todos los tramos verificados de la Temporada 2 (Exploración/Normal/Hard, Deus y Arkanis Fases 1-2, Templo Divino Fases 1-2 y Ludra). A partir de aquí, el progreso depende de materiales y de seguir subiendo CP.</div>`;
    const prev = gates.filter(g => g.unlocked).slice(-1)[0];
    const diff = Math.max(0, locked.combatPower - cp);
    return `<div class="note-box warn">${icon('target')} Te faltan <b>${fmt(diff)} CP</b> para desbloquear <b>${esc(locked.area)}${locked.difficulty ? ' · ' + esc(locked.difficulty) : ''}</b> (${fmt(locked.combatPower)} CP${locked.estimated ? ', estimado' : ''}). ${prev ? `Tu último tramo desbloqueado es ${esc(prev.area)} · ${esc(prev.difficulty || '')}.` : ''} Usa el planificador de mejoras para ver la ruta más barata.</div>`;
  }

  // ===== MERCADO =====
  VIEW_RENDER.mercado = (d) => {
    const m = d.market, ex = m.exchange;
    const priceCards = (m.items || []).map((it, idx) => {
      const ch = it.change24h;
      const chHtml = ch === null || ch === undefined ? '' : `<span class="change-badge ${ch >= 0 ? 'up' : 'down'}">${fmtSign(ch * 100, 1)} 24h</span>`;
      return `<div class="price-card">
        <div class="price-card-head"><span class="price-name">${esc(it.name)}</span><span class="price-tier">T${idx + 1}</span></div>
        <div class="price-value num">${fmt(it.price)}<small>Kinah</small></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${chHtml}<span class="chip tiny">${fmt(it.listings)} anuncios</span></div>
        <div class="sparkline-wrap">${sparkline(it.spark, '#f2b84b')}</div>
        <div class="price-meta">
          <span>Mínimo: <b>${fmt(it.minPrice)}</b></span><span>Mediana 7d: <b>${it.median7d != null ? fmt(it.median7d) : '—'}</b></span>
          <span>Cambio 7d: <b class="${(it.change7d || 0) >= 0 ? 'green' : 'red'}">${it.change7d != null ? fmtSign(it.change7d * 100, 1) : '—'}</b></span><span>Precio usado: <b>${fmt(it.price)}</b></span>
        </div>
      </div>`;
    }).join('') || `<div class="empty-state"><b>Sin precios</b>No se pudieron cargar los listings.</div>`;
    const kinahPerQuna = ex?.kinahPerQuna;
    const trend = ex?.trend || [];
    const exChart = sparkline(trend, '#5aa9ff', true);
    const avg = trend.length ? trend.reduce((a, b) => a + b, 0) / trend.length : null;
    const last = trend.length ? trend[trend.length - 1] : null;
    return `
      <section class="card">
        <div class="card-head">
          <div><div class="card-title">${icon('coins')} Tipo de cambio Kinah / Quna</div><div class="card-sub">Mercado de ${esc(d.character.serverName)} (servidor ${esc(m.serverId)}). El precio sombra de los Quna te ayuda a valorar recompensas y packs.</div></div>
          <span class="chip ${m.priceSource === 'live' ? 'green' : 'gold'}">${m.priceSource === 'live' ? 'En vivo · Questlog' : 'Guardado'}</span>
        </div>
        ${ex ? `<div class="exchange-card">
          <div class="exchange-main"><div class="exchange-value num">${fmt(kinahPerQuna)} <span style="font-size:15px;color:var(--text-2);font-weight:600">Kinah por Quna</span></div><div class="exchange-sub">${last && avg ? `Último registro de la serie: ${fmt(last)} · media de la serie: ${fmt(Math.round(avg))}` : 'Serie de precios de Questlog'}</div></div>
          <div class="exchange-chart">${exChart}</div>
        </div>` : `<div class="empty-state">No se pudo cargar el tipo de cambio.</div>`}
      </section>

      <section class="section-gap">
        <div class="card-head" style="margin-bottom:10px;padding:0 2px">
          <div><div class="card-title">${icon('store')} Odyles en el mercado</div><div class="card-sub">Precios de los cuatro niveles de Odyle en ${esc(d.character.serverName)}. El «precio usado» es el mismo criterio que usa Questlog para valorar loot: el menor entre el mínimo actual y el doble de la mediana de 7 días.</div></div>
        </div>
        <div class="market-cards">${priceCards}</div>
      </section>

      ${(m.materials || []).length ? `<section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('material')} Materiales de mejora en el mercado</div><div class="card-sub">Precios reales de los materiales comerciables que usa el ranking: el coste total de una mejora suma el Kinah directo más el valor de mercado de estos materiales. Las piedras de mejora, pergaminos y materiales ligados no salen en subasta y se muestran aparte como cantidad necesaria.</div></div>
          <span class="chip ${m.priceSource === 'live' ? 'green' : 'gold'}">${m.priceSource === 'live' ? 'En vivo · Questlog' : 'Guardado'}</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Material</th><th class="right">Precio usado</th><th class="right">Mínimo</th><th class="right">Mediana 7d</th><th class="right">24h</th><th class="right">Anuncios</th></tr></thead>
            <tbody>${m.materials.map(x => `<tr>
              <td><b>${esc(x.name)}</b><div class="cell-item-sub">#${x.id}</div></td>
              <td class="right"><span class="k-ratio num">${fmt(x.price)}</span></td>
              <td class="right num">${fmt(x.minPrice)}</td>
              <td class="right num">${x.median7d != null ? fmt(x.median7d) : '—'}</td>
              <td class="right"><span class="change-badge ${(x.change24h || 0) >= 0 ? 'up' : 'down'}">${x.change24h != null ? fmtSign(x.change24h * 100, 1) : '—'}</span></td>
              <td class="right num">${x.listings != null ? fmt(x.listings) : '—'}</td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </section>` : ''}

      <section class="card section-gap">
        <div class="card-head"><div><div class="card-title">${icon('info')} Cómo se usan estos precios</div></div></div>
        <div class="source-grid">
          <div class="source-card"><h4>${icon('compass')} Valor y avance: mazmorras, energía Odyle y raids semanales</h4><p>La pestaña <b>Contenido eficiente</b> calcula el <b>valor neto/hora</b> y el <b>avance/día de energía</b> de las <b>mazmorras repetibles</b> (en grupo): Kinah del catálogo + Odyles observados en tus runs + objetos comerciables a precio de mercado, multiplicado por las probabilidades publicadas en Questlog DB, menos el coste de oportunidad de la <b>Energía Odyle</b> que consume abrir el cubo (40 E de nivel 45; 20/30 E en Exploración temprana). La energía regenera +15 cada 3 h (120/día, 840/semana) y se valora a 2.500 Kinah/E (100.000 Kinah por 40 E en el Mercader de la Brisa). Es una esperanza matemática: los drops raros valiosos suben la media aunque no caigan siempre. Las <b>raids de 10 jugadores disponibles</b> son <b>semanales</b>: se muestran aparte <b>por clear</b> (valor neto y % de materiales por clear, con 1 clear por semana), sin extrapolar a por hora. <b>No entran el contenido que aún no ha salido en Global</b> (p. ej. Cáliz de Muspel, prevista para el 27 ene 2027) <b>ni eventos ya finalizados</b> (Purificatorio de Erosión, cerrado el 15 dic 2026) <b>ni modos inexistentes en Global</b> (Exploración de Cuna de la Nada): se excluyen de tablas, guías y recomendaciones y se listan como «no disponibles».</p></div>
          <div class="source-card"><h4>${icon('gem')} Materiales comerciables vs. ligados</h4><p>Las <b>Piedras de superación</b>, <b>piedras de maná</b>, <b>piedras de alma</b> y similares se valoran a precio de mercado y se suman al <b>coste total</b>. Las <b>Piedras de mejora</b>, pergaminos de runa/cinturón/amuleto, <b>Piedras de potencial de Abismo</b> o <b>Piedra filosofal</b> son ligadas: se muestra cuántas necesitas y cuántas tienes en el inventario de Questlog, sin inventarles un precio.</p></div>
          <div class="source-card"><h4>${icon('material')} Fuentes y contenido</h4><p>Los catálogos <code>dungeonsDb.json.gz</code> y <code>sources.json.gz</code> salen de la base de datos pública de Questlog (<code>dungeon.get</code> e <code>item.get</code>): recompensas, probabilidades, jefes, misiones, logros, pase Daeva, suministros, cofres y recolección. Se actualizan con <code>npm run update-database</code>. El clear sin runs tuyos es una estimación; las recompensas de Despertar y Diarias figuran como garantizadas porque el catálogo no les asigna probabilidad. El «techo» del catálogo (<code>ceilingCount</code>) son los cubos tras los que se garantiza una elección, no un límite semanal. La conversión de fragmento a Piedra de superación se muestra como referencia 1:1 porque el juego no publica el ratio.</p></div>
          <div class="source-card"><h4>${icon('star')} Mascotas, almas y conversión</h4><p>Los % de almas, mascotas y apariencias salen de tus runs registrados por Questlog (todos los personajes de la cuenta). La Piedra de superación (único) se obtiene convirtiendo «Pedazo de Piedra de superación (único)»; como el juego no publica el ratio, las cifras de mazmorra para ese material se muestran como referencia 1:1. Las mascotas especiales sin fuente en el catálogo suelen ser de evento o tienda.</p></div>
        </div>
        <div class="divider"></div>
        <div class="muted" style="font-size:11.5px">Última actualización del mercado: <b>${fmtDate(m.updatedAt)}</b>${m.totalListings ? ` · ${fmt(m.totalListings)} anuncios analizados en el servidor` : ''}${m.marketError ? ` · Aviso: ${esc(m.marketError)}` : ''}.</div>
      </section>
    `;
  };

  // ===== COMPRAS (cosas que comprar en el mercado para subir CP) =====
  async function setPantheonOwned(id, owned) {
    const key = state.charKey; if (!key) return;
    try {
      await api('/api/pantheon-owned', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, id: Number(id), owned: !!owned }) });
      const fresh = await api('/api/overview?character=' + encodeURIComponent(key));
      if (state.charKey !== key) return;
      state.data = fresh;
      state.pantheonOdy = null;
      renderView();
      toast(owned ? 'Marcado como tuyo: ya no se recomienda' : 'Marca quitada: vuelve a recomendarse', 'good');
    } catch (e) { toast('No se pudo guardar la marca: ' + e.message, 'warn'); }
  }
  VIEW_RENDER.compras = (d) => {
    const sh = d && d.shopping;
    if (!sh) return `<div class="empty-state"><b>Sin datos de compras</b>No se pudo calcular qué merece la pena comprar en el mercado para este personaje.</div>`;
    const c = d.character || {};
    const serverName = sh.serverName || c.serverName || 'tu servidor';
    const live = sh.priceSource === 'live';
    const purchases = sh.purchases || [];
    const best = purchases[0] || null;
    const wingTile = (w, listed) => {
      const dng = Array.isArray(w.obtainableDungeons) ? w.obtainableDungeons : [];
      const where = listed ? '' : (w.obtainable ? (dng.length ? `Se consigue en: ${dng.slice(0, 2).join(', ')}${dng.length > 2 ? '…' : ''}` : 'Se consigue en Global') : 'No confirmada en Global');
      return `<div class="shop-wing ${listed ? 'listed' : ''}">
      <span class="shop-wing-ico">${gicon(w.icon, w.name, w.grade || '', 'md')}</span>
      <div class="shop-wing-main">
        <div class="shop-wing-name">${esc(w.name)}${w.owned ? ' <span class="chip tiny green">Ya la tienes</span>' : ''}</div>
        <div class="shop-wing-meta">${listed ? `${esc(w.gradeEs || '')} · <b class="num gold">${fmtK(w.price)} Kinah</b> · ${fmt(w.kinahPerCP)} K/CP${w.listings != null ? ` · ${fmt(w.listings)} anuncios` : ''}` : `<span class="gold">${esc(where)}</span>`}</div>
      </div>
      <div class="shop-wing-cp"><b class="num green">+${fmt(w.gainIfBought)}</b><small>CP</small></div>
    </div>`;
    };
    const wings = sh.wings || { available: false };
    const listedWings = (wings.listed || []).slice(0, 6);
    const topWings = (wings.top || []).filter(w => !w.listed && !w.owned).slice(0, 6);
    const wmat = sh.upgrades.materials || { rows: [], count: 0, buyCost: 0 };
    const upgs = sh.upgrades.rows || [];
    const pans = sh.pantheon.rows || [];
    const goldChip = (tag) => tag ? `<span class="chip tiny ${tag === 'chollo' ? 'green' : (tag === 'caro' ? 'red' : 'gold')}">${esc(tag)}</span>` : '';
    return `
      <section class="shop-hero">
        <div class="shop-hero-id">
          <span class="shop-hero-ico">${icon('bag')}</span>
          <div>
            <div class="shop-hero-kicker">${icon('store')} Mercado de ${esc(serverName)} · servidor ${esc(sh.serverId != null ? sh.serverId : '—')}</div>
            <div class="shop-hero-title">Cosas a comprar</div>
            <div class="shop-hero-sub">Qué merece la pena comprar en tu mercado para subir CP · precios ${live ? 'en vivo' : 'guardados'} (Questlog) · ${fmtAgo(sh.marketUpdatedAt ? new Date(sh.marketUpdatedAt).getTime() : 0)}</div>
          </div>
        </div>
        <div class="shop-hero-stats">
          <div class="shop-hero-stat"><small>Compras directas con CP</small><b class="num">${fmt(purchases.length)}</b></div>
          <div class="shop-hero-stat"><small>Mejor Kinah / CP</small><b class="num">${best ? fmt(best.kinahPerCP) + ' K/CP' : '—'}</b></div>
          <div class="shop-hero-stat"><small>Materiales a comprar</small><b class="num gold">${fmtK(wmat.buyCost || 0)} Kinah</b></div>
        </div>
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('star')} Compras que dan CP directamente</div><div class="card-sub">Alas a la venta y cuadros de Panteón con precio en ${esc(serverName)}: cuánto CP te darían y cuánto cuestan. Ordenadas por Kinah por CP. Los cuadros marcados como «Ya lo tengo» no se recomiendan.</div></div>
          <span class="chip tiny green">${fmt(purchases.length)} opciones</span>
        </div>
        ${purchases.length
          ? `<div class="shop-buy-grid">${purchases.slice(0, 8).map(shopItemRow).join('')}</div>`
          : `<div class="note-box">${icon('info')} Ahora mismo no hay alas ni cuadros de Panteón con precio en el mercado de ${esc(serverName)}. Pulsa <b>Actualizar</b> para refrescar los precios.</div>`}
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('layers')} Alas: cuánto CP te daría comprarlas</div><div class="card-sub">${wings.available ? `Ala equipada: <b>${esc(wings.currentName || '—')}</b> · ${wings.catalogCount} alas de tu facción en el catálogo · <b>${fmt(wings.obtainableCount || 0)} obtenibles</b> que aún no tienes · <b>${fmt(wings.listedCount)} a la venta</b> ahora en ${esc(serverName)}. CP estimado al comprarla y equiparla (efecto equipado + colección al nivel 0).` : 'Sin datos de alas para este personaje (solo los personajes locales de Questlog las incluyen).'}</div></div>
          <button class="card-link" data-action="goto" data-view="sistemas">Ver sistema de alas ${icon('arrow')}</button>
        </div>
        ${!wings.available ? '' : (listedWings.length
          ? `<div class="shop-wing-grid">${listedWings.map(w => wingTile(w, true)).join('')}</div>${topWings.length ? `<div class="shop-subhead">${icon('layers')} Alas que puedes conseguir en Global y aún no tienes</div><div class="shop-wing-grid">${topWings.map(w => wingTile(w, false)).join('')}</div>` : ''}`
          : (topWings.length
            ? `<div class="note-box">${icon('info')} No hay alas en venta en tu servidor ahora mismo. Estas son las alas que puedes conseguir en Global y que aún no tienes (según las mazmorras del catálogo y la guía PvE), con el CP que te darían:</div><div class="shop-wing-grid">${topWings.map(w => wingTile(w, false)).join('')}</div>`
            : `<div class="note-box">${icon('info')} No hay alas en venta en tu servidor y tampoco quedan alas obtenibles pendientes en el catálogo: ya tienes las mejores disponibles.</div>`))}
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('material')} Lista de la compra para tus próximas mejoras</div><div class="card-sub">Materiales para el próximo paso de cada pieza (${fmt(sh.upgrades.count)} mejoras, +${fmt(sh.upgrades.totalCp)} CP). ${sh.upgrades.inventoryKnown ? 'Descontando lo que ya tienes en el inventario.' : 'No se pudo leer tu inventario: se muestra la cantidad total que necesitas, no lo que te falta.'}</div></div>
          <div class="shop-mat-tot"><small>Comprar en el mercado</small><b class="num gold">${fmtK(wmat.buyCost || 0)} Kinah</b></div>
        </div>
        ${(wmat.rows || []).length ? `<div class="shop-mats">${wmat.rows.map(m => `<div class="shop-mat ${m.bound ? 'bound' : ''}">
          <span class="shop-mat-ico">${gicon(m.icon, m.name, '', 'sm')}</span>
          <div class="shop-mat-main"><div class="shop-mat-name">${esc(shortMat(m.name))}</div><div class="shop-mat-meta">${m.bound ? 'No sale en subasta (ligado)' : `${fmt(m.price)} Kinah c/u${m.listings != null ? ` · ${fmt(m.listings)} anuncios` : ''}`} · para ${fmt(m.upgrades)} mejora(s)</div></div>
          <div class="shop-mat-qty num">×${fmt(m.buy)}<small>necesitas ${fmt(m.need)}${m.have != null ? ` · tienes ${fmt(m.have)}` : ''}</small></div>
          <div class="shop-mat-cost num">${m.cost != null ? fmtK(m.cost) + ' Kinah' : '—'}</div>
        </div>`).join('')}</div>
        ${wmat.count > (wmat.rows || []).length ? `<div class="muted" style="font-size:11px;margin-top:6px">y ${fmt(wmat.count - wmat.rows.length)} material(es) más…</div>` : ''}` : `<div class="note-box">${icon('info')} No hay materiales pendientes para tus próximas mejoras.</div>`}
        <div class="divider"></div>
        <div class="shop-upg-list">${upgs.map(u => `<div class="shop-upg">
          <span class="shop-upg-ico">${gicon(u.icon, u.itemName, u.grade || '', 'md')}</span>
          <div class="shop-upg-main">
            <div class="shop-upg-top"><b>${esc(u.itemName)}</b> <span class="muted">· ${esc(u.slotLabel || '')} · ${esc(u.fromLabel || '')} → ${esc(u.toLabel || '')}</span></div>
            <div class="shop-upg-mats">${(u.materials || []).map(m => `<span class="shop-mat-chip ${m.bound ? 'bound' : ''}" title="${esc(m.name)}">${m.icon ? `<img src="${esc(m.icon)}" alt="">` : ''}×${fmt(m.need)} ${esc(shortMat(m.name))}${m.bound ? ' <i>(ligado)</i>' : (m.price != null ? ` <i>· ${fmt(m.price)} c/u</i>` : '')}</span>`).join('')}</div>
            <div class="shop-upg-foot">Kinah directo <b class="num">${fmtK(u.kinah || 0)}</b>${u.buyCost ? ` + materiales a comprar <b class="num">${fmtK(u.buyCost)}</b>` : ''} · coste total <b class="num">${fmtK(u.totalCost || 0)} Kinah</b> · ${fmt(u.kinahPerCP)} K/CP${u.estimated ? ' <span class="chip tiny gold">estimado</span>' : ''}</div>
          </div>
          <div class="shop-upg-side"><b class="num green">+${fmt(u.cpDelta)} <small>CP</small></b><button class="card-link" data-action="goto" data-view="mejoras" style="padding:0;font-size:10.5px">Ver en Mejoras ${icon('arrow')}</button></div>
        </div>`).join('')}</div>
      </section>

      <section class="card section-gap">
        <div class="card-head">
          <div><div class="card-title">${icon('trophy')} Cuadros de Panteón a la venta</div><div class="card-sub">${fmt(sh.pantheon.count)} cuadros con precio en ${esc(serverName)} · ordenados por Kinah/CP (mediana ${sh.pantheon.medianKpc ? fmt(sh.pantheon.medianKpc) + ' K/CP' : '—'}). «Chollo» = por debajo del 60 % de la mediana. Marca <b>«Ya lo tengo»</b> en los cuadros que ya poseas: dejan de recomendarse (en Compras, Resumen y Qué hacer ahora).</div></div>
          <button class="card-link" data-action="goto" data-view="panteon">Ver Panteón ${icon('arrow')}</button>
        </div>
        ${pans.length ? `<div class="table-wrap"><table class="data-table">
          <thead><tr><th>Cuadro</th><th>Stats</th><th class="right">CP</th><th class="right">Precio</th><th class="right">K/CP</th><th></th><th></th></tr></thead>
          <tbody>${pans.map(p => `<tr>
            <td><div class="shop-tbl-name"><span class="shop-tbl-ico">${gicon(p.icon, p.name, shopGradeClass(p.gradeEs), 'sm')}</span><b>${esc(p.name)}</b></div></td>
            <td class="muted">${esc(p.statsText || '')}</td>
            <td class="right num green">+${fmt(p.cp)}</td>
            <td class="right num">${fmtK(p.price)}</td>
            <td class="right num">${fmt(p.kinahPerCP)}</td>
            <td>${goldChip(p.tag)}</td>
            <td class="right"><button class="btn tiny ghost shop-own-btn" data-action="pantheon-owned" data-id="${p.id}" data-owned="1" title="Márcalo si ya tienes este cuadro: dejará de recomendarse">${icon('check')} Ya lo tengo</button></td>
          </tr>`).join('')}</tbody>
        </table></div>` : `<div class="note-box">${icon('info')} No hay cuadros de Panteón con precio en tu servidor ahora mismo.</div>`}
        ${(sh.pantheon.ownedRows || []).length ? `<details class="shop-owned-details">
          <summary>${icon('check')} Ya tienes ${fmt(sh.pantheon.ownedCount || sh.pantheon.ownedRows.length)} cuadro(s) marcados como tuyos <span class="chip tiny green">no se recomiendan</span></summary>
          <div class="shop-owned-list">${sh.pantheon.ownedRows.map(p => `<div class="shop-owned-row">
            <span class="shop-wing-ico">${gicon(p.icon, p.name, shopGradeClass(p.gradeEs), 'sm')}</span>
            <b>${esc(p.name)}</b><span class="muted">+${fmt(p.cp)} CP · ${fmtK(p.price)} Kinah</span>
            <button class="btn tiny ghost" data-action="pantheon-owned" data-id="${p.id}" data-owned="0" title="Quitar la marca: volverá a recomendarse">Quitar marca</button>
          </div>`).join('')}</div>
        </details>` : ''}
      </section>

      <section class="card section-gap">
        <div class="card-head"><div><div class="card-title">${icon('info')} Cómo se calcula</div></div></div>
        <div class="source-grid">
          <div class="source-card"><h4>${icon('store')} Precios de tu servidor</h4><p>El mercado de Aion 2 es por servidor: los precios salen de los anuncios públicos de Questlog para <b>${esc(serverName)}</b> (servidor ${esc(sh.serverId != null ? sh.serverId : '—')}) con el criterio de precio usado (el menor entre el mínimo actual y el doble de la mediana de 7 días). Se actualizan al pulsar <b>Actualizar</b>.</p></div>
          <div class="source-card"><h4>${icon('layers')} Alas</h4><p>${wings.available ? `Solo se tienen en cuenta las alas de tu facción (Elyos/Asmodian) y se excluyen las que ya posees. Se compara el efecto equipado + el efecto de colección (nivel 0) de cada ala con el efecto equipado de tu ala actual (<b>${esc(wings.currentName || '—')}</b>). Si hay anuncios en tu servidor se muestran con su precio; las alas sin anuncios solo se listan si hay constancia de que se pueden conseguir en Global (las «Alas selladas» que sueltan las mazmorras del catálogo o las que menciona la guía PvE), indicando de qué mazmorra salen. Las variantes no confirmadas en Global no se recomiendan.` : 'Este personaje no tiene datos de alas (solo los personajes locales de Questlog las incluyen).'}</p></div>
          <div class="source-card"><h4>${icon('material')} Materiales y Panteón</h4><p>Los materiales salen del catálogo oficial de mejora (probabilidad, intentos esperados y cantidad necesaria); los comerciables se valoran a precio de mercado y los ligados se indican sin inventarles precio. ${sh.upgrades.inventoryKnown ? 'Se descuenta lo que ya tienes en el inventario.' : 'Sin inventario disponible (personajes en vivo): se muestra la cantidad total necesaria.'} Los cuadros de Panteón valen el CP de sus stats divinos con tu contexto; los que marcas como «Ya lo tengo» se excluyen de las recomendaciones y de la mediana de Kinah/CP.</p></div>
        </div>
        <div class="muted" style="font-size:11px;margin-top:8px">Última actualización del mercado: <b>${fmtDate(sh.marketUpdatedAt)}</b>${sh.totalListings ? ` · ${fmt(sh.totalListings)} anuncios analizados` : ''} · ${fmt(sh.priceCount)} objetos con precio.</div>
      </section>`;
  };

  function sparkline(values, color = '#f2b84b', area = false) {
    const vals = (values || []).map(Number).filter(v => Number.isFinite(v) && v > 0);
    if (vals.length < 2) return `<div class="muted" style="font-size:11px;padding:8px 0">Sin serie histórica</div>`;
    const w = 240, h = 44, pad = 4;
    const min = Math.min(...vals), max = Math.max(...vals);
    const span = max - min || 1;
    const pts = vals.map((v, i) => {
      const x = pad + (i / (vals.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return [x, y];
    });
    const line = pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const areaPath = `${pts[0][0].toFixed(1)},${h - pad} ` + pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ` ${pts[pts.length - 1][0].toFixed(1)},${h - pad}`;
    return `<svg class="sparkline" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      ${area ? `<polygon points="${areaPath}" fill="${color}" opacity="0.1"/>` : ''}
      <polyline points="${line}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="2.6" fill="${color}"/>
    </svg>`;
  }

  // ===== FUENTES =====
  VIEW_RENDER.fuentes = (d) => {
    const c = d.character, m = d.market, u = d.upgrades, seed = d.seedGeneratedAt;
    const isLive = (c.sources.profile || '').startsWith('live');
    const weightRows = (d.cpWeights || []).map(w => `<tr><td>${esc(w.label)}</td><td>${w.perUnitText}</td></tr>`).join('');
    return `
      <div class="source-grid">
        <div class="source-card"><h4>${icon('database')} 1 · Tu personaje y tu equipo</h4><p>Los personajes se añaden por nombre con la <b>API oficial de NC</b> o se detectan automáticamente con la <b>captura propia</b> del tráfico de Aion 2 (Npcap). El equipo, los stats, el título y el CP se leen de la API oficial; la app no lee archivos locales de Questlog ni necesita tenerlo instalado.</p></div>
        <div class="source-card"><h4>${icon('shieldCheck')} 2 · API oficial de NC (Aion 2 Global)</h4><p>Perfil del personaje (CP, nivel de objeto, título, tableros Daevanion) y estadísticas reales de cada objeto en cada nivel de mejora/ampliación. Se usa para calcular el ΔCP de cada paso y para detectar cambios de equipo. Estado actual: <b>${esc(c.sources.profile)}</b>.</p></div>
        <div class="source-card"><h4>${icon('store')} 3 · Mercado público (Questlog)</h4><p>Precios de Odyles y tipo de cambio Kinah/Quna del servidor ${esc(m.serverId)} vía los endpoints públicos de Questlog. Estado actual: <b>${esc(m.priceSource === 'live' ? 'en vivo' : 'guardado')}</b> · última actualización: <b>${fmtDate(m.updatedAt)}</b>.</p></div>
        <div class="source-card"><h4>${icon('trend')} 4 · Costes y materiales (catálogos incluidos + Atool)</h4><p>El coste esperado por paso (Kinah directo, <b>materiales</b>, intentos y probabilidad) sale de los catálogos públicos incluidos en la app: mejora, ampliación, potencial de Abismo y línea de alma, incluidas runas, cinturón, amuleto y pulseras. Atool queda como respaldo. Los materiales comerciables se valoran a precio de mercado y los ligados se muestran como cantidad necesaria.</p></div>
        <div class="source-card"><h4>${icon('material')} 5 · Líneas de alma (soulbind) y «Qué hacer ahora»</h4><p>El CP de las líneas de alma sale de la tabla <b>«Soulbind Stat Scaling»</b> (hoja Combined: CP GAIN por ranura y etapa de engranaje —86, 86/98/110/126 IL mejorado— para la tirada máxima, más el Chance % de cada línea), incluida en <code>data/soulbind-stats.json</code>. Cada pieza elige su columna por nivel de objeto y mejora (interpolando IL intermedias); las estadísticas que no están en la tabla no suman CP y las piezas fuera de tabla (pulseras, IL &lt; 86) usan el modelo empírico. <b>Qué hacer ahora</b> combina las mejoras con CP (equipo y sistemas) y el contenido eficiente: % de mejora = ΔCP ÷ CP actual; % de Kinah = coste ÷ el Kinah actual que indiques; el contenido para CP usa la cobertura de materiales de tus próximas mejoras y el de Kinah el Kinah neto tras la energía Odyle.</p></div>
      </div>

      <div class="grid-2 section-gap">
        <section class="card">
          <div class="card-head"><div><div class="card-title">${icon('chart')} Modelo de CP estimado</div><div class="card-sub">NC no publica la fórmula oficial de CP. Usamos el modelo empírico público de <b>atreia.app</b> (ajustado semanalmente sobre miles de personajes Global) aplicado a los cambios reales de stats de la API oficial de NC.</div></div><span class="chip gold">Estimación</span></div>
          <div class="note-box" style="margin-bottom:12px">${icon('info')} Cada estadística tiene un peso base por punto (o por 1 %). El CP escala con el <b>nivel de objeto</b> (<code>Scale = 1 + 0,08 × (IL − 2500) / 1000</code>) y los porcentajes ofensivos se multiplican por el <b>factor de ofensiva</b> (<code>clamp(Ofensiva / 170 000, 0,05–1,5)</code>); los defensivos por el <b>factor de guardia</b> (<code>clamp(Guardia / 15 700, 0,05–1,5)</code>). Las líneas «share» (Might, Destrucción, Precisión, PV %…) valen un % del total correspondiente. Subir una pieza también sube el CP por el nivel de objeto ganado (se muestra como «Nivel de objeto» en el detalle del paso).${d.cpModelInfo ? ` Tu contexto: IL ${fmt(d.cpModelInfo.itemLevel)} · Scale ${fmt(d.cpModelInfo.scale, 4)} · factor ofensiva ${fmt(d.cpModelInfo.percentFactor, 3)} · factor guardia ${fmt(d.cpModelInfo.guardFactor, 3)}${d.cpModelInfo.source === 'frame' ? ' · stats reales de Questlog' : ' · equipo+sistemas estimado'}.` : ''}</div>
          ${weightRows ? `<table class="mini-table"><tbody>${weightRows}</tbody></table>` : ''}
          <div class="muted" style="font-size:11.5px;margin-top:10px">Valores marginales calculados para tu personaje (${fmt(c.combatPower)} CP, ${fmt(c.itemLevel)} IL). Los porcentajes ofensivos valen más cuanto mayor es tu Ofensiva; los defensivos, cuanto mayor es tu Guardia (PV + Defensa). Las líneas de «share» usan el total actual de tu personaje. El modelo tiene un error medio ~1,9 % en el CP total y mucho menor en diferencias de una pieza. No es la fórmula oficial de NC.</div>
        </section>

        <div style="display:flex;flex-direction:column;gap:18px;min-width:0">
          <section class="card">
            <div class="card-head"><div><div class="card-title">${icon('database')} Estado de los datos</div></div></div>
            <div class="status-line"><span class="status-dot ${isLive ? '' : 'warn'}"></span><span>Perfil oficial NC</span><span class="val">${esc(c.sources.profile)}</span></div>
            <div class="status-line"><span class="status-dot ${m.priceSource === 'live' ? '' : 'warn'}"></span><span>Precios Questlog</span><span class="val">${esc(m.priceSource)} · ${fmtAgo(m.updatedAt ? new Date(m.updatedAt).getTime() : 0)}</span></div>
            <div class="status-line"><span class="status-dot ${m.exchange ? '' : 'warn'}"></span><span>Tipo de cambio Kinah/Quna</span><span class="val">${m.exchange?.kinahPerQuna ? fmt(m.exchange.kinahPerQuna) + ' Kinah' : '—'}</span></div>
            <div class="status-line"><span class="status-dot"></span><span>Seed de equipo y costes</span><span class="val">${fmtDate(seed)}</span></div>
            <div class="status-line"><span class="status-dot"></span><span>Pasos con coste (sin runas) / totales</span><span class="val">${u.summary.totalSteps} / ${u.all.length}</span></div>
            <div class="status-line"><span class="status-dot"></span><span>Versión de la app</span><span class="val">v${esc(d.appVersion || '1.1.0')} · auto-actualización cada 5 min</span></div>
            <div class="divider"></div>
            <div class="card-sub" style="margin-top:0">Pulsa <b>Actualizar</b> para comprobar si cambió tu equipo (se reconstruye solo si detecta cambios) y refrescar perfil, precios y monedas. La app revisa cambios automáticamente cada 5 minutos. Los personajes nuevos se añaden con <b>Añadir</b> en la barra lateral.</div>
          </section>
          <section class="card">
            <div class="card-head"><div><div class="card-title">${icon('alert')} Límites y avisos</div></div></div>
            <ul style="margin:0;padding-left:18px;color:var(--muted);font-size:12px;line-height:1.7">
              <li><b>Equipo:</b> el CP es una <b>estimación</b> con el modelo empírico de atreia.app (pesos por estadística, factor de ofensiva/guardia y nivel de objeto); el coste es el <b>valor esperado</b> con las probabilidades del catálogo (la suerte real puede variar). El coste total suma Kinah directo + materiales comerciables a precio de mercado; los materiales ligados se muestran aparte.</li>
              <li><b>Sistemas:</b> piedras de maná, arcanas, Daevanion, títulos, alas, Genus y PvP usan estadísticas reales de catálogo con los mismos pesos estimados; las líneas de alma usan la tabla de soulbind (tabla «Soulbind Stat Scaling», por ranura y etapa de engranaje). Los «márgenes» son techos teóricos (mejor opción/valor posible), no medias garantizadas.</li>
              <li><b>Sin CP cuantificable:</b> habilidades/estigmas (nivel), Panteón, monolitos y Colección de apariencias no tienen fórmula pública fiable; se muestran como estado y recomendaciones cualitativas.</li>
              <li><b>Planificador:</b> con «usar mis materiales» solo suma al presupuesto el Kinah directo y lo que falte comprar; si un material ligado no alcanza, el paso se descarta. Sin esa opción valora todos los materiales comerciables a mercado.</li>
              <li>Los precios pueden variar rápido o sufrir manipulación de listados; se usa el criterio de Questlog (mínimo actual vs. 2× mediana 7d). Esta herramienta es local y no automatiza nada dentro del juego.</li>
            </ul>
          </section>
        </div>
      </div>

      ${(() => {
        const g = d.guide || {};
        const sp = g.statPriority || {};
        const gm = g.meta || {};
        if (!sp.tldrDamageGlobal && !sp.tldrAttack) return '';
        const list = (items) => `<ol style="margin:4px 0 0;padding-left:20px;color:var(--text-2);font-size:12px;line-height:1.65">${(items || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
        return `<section class="card section-gap">
          <div class="card-head">
            <div><div class="card-title">${icon('star')} Guía PvE de Kanonxo: prioridades de estadísticas y fórmula de daño</div>
            <div class="card-sub">Referencia de la guía PvE de <b>${esc(gm.author || 'Kanonxo')}</b> (actualizada el ${esc(gm.docUpdated || '—')}; Global). El CP de la app es una estimación aparte: estas prioridades son de <b>daño</b>, no de CP. <span class="chip tiny blue">Guía PvE</span></div></div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card-title" style="font-size:13px;margin-bottom:4px">${icon('trend')} Prioridad de daño (Global)</div>
              ${list(sp.tldrDamageGlobal)}
              <div class="card-title" style="font-size:13px;margin:10px 0 4px">${icon('swords')} Prioridad de ataque</div>
              ${list(sp.tldrAttack)}
            </div>
            <div>
              <div class="card-title" style="font-size:13px;margin-bottom:4px">${icon('info')} Notas de estadísticas</div>
              <ul style="margin:0;padding-left:18px;color:var(--text-2);font-size:12px;line-height:1.6">${(sp.notes || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
          </div>
          <div class="note-box" style="margin-top:12px">${icon('star')} <b>Fórmula de daño de la guía (resumen):</b> [[[((Ataque puro × Amp. de arma) × Multi-Hit × Poder de fragmento) + Ataque adicional) × Aum. de ataque % + Ataque PvE + Ataque a jefes + Ataque de especie + Ataque frontal/trasero] × Coef. de habilidad] + Daño adicional − [(Defensa − Penetración) × 0,1] × (Amp. de daño + Daño PvE + Daño a jefes + Daño de especie) × Amp. de crítico × Doble × Amp. frontal/trasera × Especialidad = Daño final. En PvP el multiplicador de Defensa−Penetración es 0,01 en vez de 0,1. «Ataque puro» = arma + guardia + accesorios + líneas/manastones de Ataque + Closet (se multiplica por Amp. de arma). La colocación de Multi-Hit es lo único pendiente de confirmar.</div>
          <div class="muted" style="font-size:11.5px;margin-top:8px">Fuente: <a href="${esc(gm.sourceUrl || '#')}" target="_blank" rel="noopener" style="color:var(--blue)">${esc(gm.source || 'Guía PvE de Kanonxo')}</a>.</div>
        </section>`;
      })()}

      <section class="card section-gap">
        <div class="card-head"><div><div class="card-title">${icon('list')} Pasos sin coste público incluidos en Mi equipo</div><div class="card-sub">Aparecen con su ΔCP estimado, pero no se ordenan por Kinah/CP porque la calculadora pública no tiene su tabla de costes.</div></div></div>
        <div class="done-chips">${(u.summary.unsupportedExamples || []).map(x => `<span class="chip tiny">${esc(x)}</span>`).join('') || '<span class="muted">Ninguno</span>'}</div>
      </section>
    `;
  };

  // ===== EN VIVO (Questlog: Party Finder, solicitudes con equipo y DPS) =====
  const LIVE_POS_LABELS = {
    'top-left': 'Arriba izquierda', 'left': 'Izquierda centro', 'bottom-left': 'Abajo izquierda',
    'top-right': 'Arriba derecha', 'right': 'Derecha centro', 'bottom-right': 'Abajo derecha',
    'top-center': 'Arriba centro', 'center': 'Centro',
  };
  function liveWinCfg() {
    const st = state.liveSettings;
    const cfg = {
      dps: (st && st.dps) || { visible: true, position: 'left', x: null, y: null, width: 640, opacity: 0.96, alwaysOnTop: true, layout: 'horizontal', editing: false },
      applicants: (st && st.applicants) || { visible: true, position: 'top-left', x: null, y: null, width: 380, opacity: 0.96, alwaysOnTop: true, editing: false },
      positions: (st && st.positions) || Object.entries(LIVE_POS_LABELS).map(([id, label]) => ({ id, label })),
    };
    const widths = ((st && st.widths) || [320, 340, 360, 380, 440, 560, 640, 720, 800]).slice();
    for (const k of ['dps', 'applicants']) { const w = Number(cfg[k].width); if (w && !widths.includes(w)) widths.push(w); }
    widths.sort((a, b) => a - b);
    cfg.widths = widths;
    return cfg;
  }
  function liveBridgeLabel(b) {
    if (!b) return { text: 'Captura inactiva', cls: 'red' };
    if (b.connected) return { text: 'En vivo', cls: 'green' };
    switch (b.status) {
      case 'connecting': return { text: 'Iniciando captura…', cls: 'gold' };
      case 'waiting': return { text: 'Esperando al juego', cls: 'gold' };
      case 'disconnected': return { text: 'Sin señal del juego', cls: 'gold' };
      case 'no-npcap': return { text: 'Falta Npcap', cls: 'red' };
      case 'no-adapter': return { text: 'Sin adaptador de red', cls: 'red' };
      case 'error': return { text: 'Error de captura', cls: 'red' };
      case 'stopped': return { text: 'Captura detenida', cls: 'red' };
      default: return { text: 'Sin captura', cls: 'red' };
    }
  }
  function liveBridgeHelp(b) {
    if (b && b.connected) return 'Capturando los paquetes de Aion 2 con Npcap (sin Questlog): grupo, Party Finder y DPS se leen directamente del tráfico del juego.';
    if (b && b.status === 'connecting') return 'Abriendo los adaptadores de red con Npcap…';
    if (b && b.status === 'waiting') return 'Escuchando el tráfico de red. Entra en el juego (o cambia de zona) para detectar la conexión del servidor y empezar a leer grupo, Party Finder y DPS.';
    if (b && b.status === 'disconnected') return 'El flujo del juego dejó de responder. Si cerraste el juego o cambiaste de servidor, entra de nuevo y la app volverá a engancharse sola.';
    if (b && b.status === 'no-npcap') return 'Falta Npcap (el controlador de captura de paquetes). Instálalo gratis desde npcap.com en modo compatible con WinPcap y reinicia la app.' + (b.error ? ' (' + b.error + ')' : '');
    if (b && (b.status === 'no-adapter' || b.status === 'error')) return 'No se pudo capturar el tráfico de red: ' + (b.error || 'sin adaptadores disponibles') + '. Comprueba que Npcap está instalado y que hay conexión de red.';
    return 'La app lee el tráfico del juego por su cuenta con Npcap, sin depender de Questlog. Al entrar en el juego detecta tu personaje, tu grupo, el Party Finder y el DPS.';
  }
  function liveSelect(id, opts, value) {
    return `<select id="${esc(id)}" class="live-select">${opts.map(o => `<option value="${esc(o.value)}" ${String(o.value) === String(value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
  }
  // Controles rápidos del Mini DPS siempre visibles en la barra superior del programa principal:
  // ocultar/mostrar el medidor, desbloquear/bloquear su movimiento y elegir orientación horizontal o vertical.
  function hudQuickHtml() {
    if (!window.desktopLive) return '';
    const d = liveWinCfg().dps || {};
    const visible = d.visible !== false;
    const editing = !!d.editing;
    const layout = d.layout === 'vertical' ? 'vertical' : 'horizontal';
    return `<span class="hud-quick-title">Mini DPS</span>
      <button class="hud-qbtn toggle ${visible ? '' : 'off'}" type="button" data-action="hud-dps-toggle" aria-pressed="${!visible}" title="${visible ? 'Ocultar el Mini DPS: la ventanita desaparece de la pantalla y puedes volver a mostrarla con este mismo botón (o Ctrl+Mayús+D)' : 'Volver a mostrar el Mini DPS (también Ctrl+Mayús+D)'}">${icon(visible ? 'eyeOff' : 'eye')}<span>${visible ? 'Ocultar DPS' : 'Mostrar DPS'}</span></button>
      ${visible ? `<span class="hud-qsep"></span>
      <button class="hud-qbtn edit ${editing ? 'on' : ''}" type="button" data-action="hud-dps-edit" aria-pressed="${editing}" title="${editing ? 'Bloquear el movimiento del Mini DPS: vuelve a quedar fijo y no clicable' : 'Desbloquear el movimiento del Mini DPS para arrastrarlo con el ratón desde su barra azul'}">${icon(editing ? 'lock' : 'move')}<span>${editing ? 'Bloquear movimiento' : 'Desbloquear movimiento'}</span></button>
      <span class="hud-qsep"></span>
      <span class="hud-qseg" role="group" aria-label="Orientación del Mini DPS">
        <button class="hud-qbtn seg ${layout === 'horizontal' ? 'on' : ''}" type="button" data-action="hud-dps-layout" data-layout="horizontal" aria-pressed="${layout === 'horizontal'}" title="Mini DPS horizontal: tira fina con una columna por jugador y ancho automático">Horizontal</button>
        <button class="hud-qbtn seg ${layout === 'vertical' ? 'on' : ''}" type="button" data-action="hud-dps-layout" data-layout="vertical" aria-pressed="${layout === 'vertical'}" title="Mini DPS vertical: lista compacta de jugadores">Vertical</button>
      </span>` : ''}`;
  }
  function updateHudQuick(force = false) {
    const slot = $('#hud-quick-slot'); if (!slot) return;
    const d = liveWinCfg().dps || {};
    const sig = [!!window.desktopLive, d.visible !== false ? 'on' : 'off', !!d.editing, d.layout === 'vertical' ? 'v' : 'h'].join('|');
    if (!force && sig === state._hudQuickSig) return;
    state._hudQuickSig = sig;
    setHtml(slot, hudQuickHtml());
  }
  function liveWinColHtml(kind, title, hint, cfg) {
    const s = cfg[kind];
    const isCustom = s.position === 'custom' || (s.x !== null && s.x !== undefined && s.y !== null && s.y !== undefined);
    const positions = cfg.positions.map(p => ({ value: p.id, label: p.label }));
    if (isCustom) positions.unshift({ value: 'custom', label: 'Personalizada (arrastrada)' });
    const widths = cfg.widths.map(w => ({ value: w, label: w + ' px' }));
    const opac = [1, 0.96, 0.85, 0.7].map(v => ({ value: v, label: Math.round(v * 100) + ' %' }));
    const on = s.visible !== false;
    const editing = !!s.editing;
    const autoWidth = kind === 'dps' && (s.layout || 'horizontal') === 'horizontal';
    const posVal = isCustom ? 'custom' : (s.position || (kind === 'dps' ? 'left' : 'top-left'));
    return `<div class="live-win-col ${editing ? 'editing' : ''}">
      <div class="live-win-head">
        <div><div class="live-win-title">${esc(title)}</div><div class="live-win-hint">${esc(hint)}</div></div>
        <div class="live-win-actions">
          <button class="live-toggle edit ${editing ? 'on' : ''}" data-action="live-win-edit" data-kind="${kind}">${editing ? 'Bloquear' : 'Mover'}</button>
          <button class="live-toggle ${on ? 'on' : ''}" data-action="live-win-toggle" data-kind="${kind}">${on ? 'Visible' : 'Oculto'}</button>
        </div>
      </div>
      ${editing ? `<div class="live-win-editing">${icon('move')} <span>Arrastra la ventanita desde su barra azul «Arrastra para mover» y pulsa <b>Bloquear</b> (aquí o en la propia ventanita) para que vuelva a ser no clicable. La posición se guarda automáticamente.</span></div>` : ''}
      <div class="live-win-fields">
        ${kind === 'dps' ? `<label><span>Orientación</span>${liveSelect('live-dps-layout', [{ value: 'horizontal', label: 'Horizontal (Loa Logs)' }, { value: 'vertical', label: 'Vertical (lista)' }], s.layout || 'horizontal')}</label>` : ''}
        <label><span>Posición</span>${liveSelect('live-' + kind + '-pos', positions, posVal)}</label>
        ${autoWidth
          ? `<label><span>Ancho</span><span class="live-auto-w" title="El ancho se ajusta solo al número de jugadores (tira fina)">Automático</span></label>`
          : `<label><span>Ancho</span>${liveSelect('live-' + kind + '-width', widths, s.width)}</label>`}
        <label><span>Opacidad</span>${liveSelect('live-' + kind + '-opacity', opac, s.opacity || 0.96)}</label>
      </div>
    </div>`;
  }
  function liveControlsHtml() {
    const snap = state.live;
    const b = snap && snap.bridge ? snap.bridge : null;
    const badge = liveBridgeLabel(b);
    const p = snap && snap.party ? snap.party : null;
    const pfActive = !!(p && p.active);
    const apps = pfActive ? (p.applicants || []).length : 0;
    const pfShowWin = pfActive && (!!p.isLeader || apps > 0);
    const f = snap && snap.fight ? snap.fight : null;
    const selfTxt = snap && snap.self ? `${snap.self.name} · ${snap.self.serverId ? 'Srv. ' + snap.self.serverId : ''}` : (b && b.connected ? 'Aún no detectado' : '—');
    const fightTxt = !b || !b.connected ? 'Sin señal' : (!f ? 'En espera de combate' : (f.active && !f.ended ? (f.paused ? 'En pausa · mismo combate' : 'En combate') : 'Último combate guardado'));
    const partyTxt = `${apps} solicitud${apps === 1 ? '' : 'es'}`;
    const cfg = liveWinCfg();
    const windowsHtml = window.desktopLive
      ? `<div class="live-win-grid${pfShowWin ? '' : ' solo'}">
          ${liveWinColHtml('dps', 'Mini DPS', 'Tira fina estilo Loa Logs (ancho automático según jugadores), siempre encima. Pulsa Mover para arrastrarlo y Bloquear para dejarlo fijo y no clicable (Ctrl+Mayús+E). Para ocultarlo o volver a mostrarlo usa «Ocultar/Mostrar DPS» en la barra superior (Ctrl+Mayús+D).', cfg)}
          ${pfShowWin ? liveWinColHtml('applicants', 'Mini solicitudes', 'Aparece automáticamente solo cuando tienes un Party Finder activo (buscando gente o recibiendo solicitudes); si no, queda oculta. Pulsa Mover para colocarla y Bloquear para fijarla (Ctrl+Mayús+A la oculta).', cfg) : ''}
        </div>`
      : `<div class="live-win-browser">${icon('monitor')} Las ventanitas superpuestas sobre el juego (mini DPS y mini solicitudes, no clicables) sólo están disponibles en la app de escritorio. Abre la app con <b>Iniciar.bat</b>.</div>`;
    const facts = [
      `<div class="live-fact"><span class="live-fact-k">Captura Npcap</span><span class="live-fact-v">${b && b.connected ? 'Conectada' + (b.capture && b.capture.port ? ' · puerto ' + b.capture.port : '') : esc(badge.text)}</span></div>`,
      `<div class="live-fact"><span class="live-fact-k">Tu personaje</span><span class="live-fact-v">${esc(selfTxt)}</span></div>`,
      ...(pfActive ? [`<div class="live-fact"><span class="live-fact-k">Party Finder</span><span class="live-fact-v">${esc(partyTxt)}</span></div>`] : []),
      `<div class="live-fact"><span class="live-fact-k">Medidor DPS</span><span class="live-fact-v">${esc(fightTxt)}</span></div>`,
    ];
    return `<section class="card live-top-card">
      <div class="card-head">
        <div>
          <div class="card-title">${icon('activity')} En vivo · captura propia (sin Questlog)</div>
          <div class="card-sub">${esc(liveBridgeHelp(b))}</div>
        </div>
        <span class="chip ${badge.cls}"><i class="live-dot ${b && b.connected ? 'on' : ''}"></i>${esc(badge.text)}</span>
      </div>
      <div class="live-facts${facts.length >= 4 ? ' live-facts-4' : ''}">${facts.join('')}</div>
      ${windowsHtml}
    </section>`;
  }
  function liveMemberChip(m) {
    const hex = classHex(m.class);
    const meta = `${classEs(m.class, m.className)}${m.level ? ' · Nv. ' + fmt(m.level) : ''}`;
    return `<span class="live-mchip">
      <span class="live-cls-dot" style="background:${hex}"></span>
      <b>${esc(m.name)}</b>${m.self ? '<em>tú</em>' : ''}${m.leader ? '<em class="leader">líder</em>' : ''}
      <span class="live-mchip-meta">${esc(meta)}</span>
      <span class="live-mchip-cp num">${fmt(m.combatPower)} <small>CP</small></span>
    </span>`;
  }
  function liveApplicantCard(a, selfCp) {
    const hex = classHex(a.class || (a.armory && a.armory.classId));
    const cp = Number(a.combatPower) || 0, gs = Number(a.gearScore) || 0, lvl = Number(a.level) || 0;
    const srv = a.serverName || (a.armory && a.armory.serverName) || (a.server ? 'Servidor ' + a.server : '');
    const cls = classEs(a.class || (a.armory && a.armory.classId), a.armory && a.armory.className);
    const armBtn = `<button class="btn ghost small live-arm-btn" data-action="live-armory" data-name="${esc(a.name)}" data-server="${esc(a.server)}">${icon('refresh')} Actualizar equipo</button>`;
    let relHtml = '';
    if (selfCp > 0 && cp > 0) {
      const ratio = cp / selfCp; const pct = Math.round(ratio * 100);
      const rcls = ratio >= 1 ? 'good' : ratio >= 0.85 ? 'mid' : 'low';
      relHtml = `<div class="live-rel ${rcls}"><div class="live-rel-bar"><span style="width:${Math.max(4, Math.min(100, pct))}%"></span></div><span class="num">${pct}% de tu CP</span></div>`;
    }
    const st = a.armoryStatus || 'idle';
    let gearHtml = '';
    if (st === 'loading' || st === 'idle') {
      gearHtml = `<div class="live-gear-state"><span class="live-spinner"></span> Consultando equipo en la armadura oficial de NC…</div>`;
    } else if (st === 'missing') {
      gearHtml = `<div class="live-gear-state err">No se encontró una ficha pública de <b>${esc(a.name)}</b> en la armadura oficial. ${armBtn}</div>`;
    } else if (st === 'error' && !a.armory) {
      gearHtml = `<div class="live-gear-state err">No se pudo consultar la armadura oficial ahora mismo${a.armoryError ? ' (' + esc(a.armoryError) + ')' : ''}. ${armBtn}</div>`;
    } else if (a.armory) {
      const eq = Array.isArray(a.armory.equipment) ? a.armory.equipment : [];
      const items = eq.map(it => {
        const gc = gradeHex(it.grade);
        const initial = esc((it.name || '?').trim().slice(0, 1).toUpperCase());
        const tip = `${it.slotLabel || ''}: ${it.name}${it.enchant ? ' +' + it.enchant : ''}${it.exceed ? ' (superación +' + it.exceed + ')' : ''} · ${GRADE_ES[it.grade] || it.gradeLabel || it.grade || ''}`;
        const iconHtml = it.icon ? `<img src="${esc(it.icon)}" alt="" loading="lazy">` : '';
        return `<div class="live-gear-item" title="${esc(tip)}">
          <span class="live-gear-icon g-${esc(it.grade || 'Common')}" style="--gc:${gc}"><span class="fb">${initial}</span>${iconHtml}</span>
          <span class="live-gear-main"><b>${esc(it.name)}${it.enchant ? ` <em>+${it.enchant}</em>` : ''}${it.exceed ? ` <small>sup. +${it.exceed}</small>` : ''}</b><small>${esc(it.slotLabel || '')} · ${esc(GRADE_ES[it.grade] || it.gradeLabel || it.grade || '')}</small></span>
        </div>`;
      }).join('');
      const n = eq.length;
      const ench = eq.filter(it => it.enchant > 0);
      const avg = ench.length ? Math.round(ench.reduce((s, it) => s + it.enchant, 0) / ench.length) : 0;
      const summary = `${fmt(n)} pieza${n === 1 ? '' : 's'}${avg ? ' · encantamiento medio +' + avg : ''}${a.armory.partial ? ' · equipo parcial' : ''}${a.armory.titleName ? ' · Título: ' + esc(a.armory.titleName) : ''}`;
      gearHtml = `<div class="live-gear-sum"><span>${summary}</span>${armBtn}</div>${n ? `<div class="live-gear-grid">${items}</div>` : `<div class="live-gear-state">La armadura oficial no devolvió piezas de equipo para este personaje.</div>`}`;
    }
    const meta = `<span style="color:${hex};font-weight:700">${esc(cls)}</span><span class="sep">·</span><span>Nv. ${fmt(lvl)}</span><span class="sep">·</span><span>GS ${fmt(gs)}</span>${srv ? `<span class="sep">·</span><span>${esc(srv)}</span>` : ''}`;
    return `<div class="live-app-card">
      <div class="live-app-head">
        <span class="live-cls-dot" style="background:${hex};box-shadow:0 0 10px ${hexRgba(hex, 0.7)}"></span>
        <span class="live-app-name">${esc(a.name)}</span>
        <span class="chip tiny gold">Solicitante</span>
        ${a.ready ? '<span class="chip tiny green">Listo</span>' : '<span class="chip tiny">Pendiente</span>'}
        <span class="live-app-cp num">${fmt(cp)} <small>CP</small></span>
      </div>
      <div class="live-app-meta">${meta}</div>
      ${relHtml}
      <div class="live-app-gear">${gearHtml}</div>
    </div>`;
  }
  function livePartyHtml(snap) {
    const p = (snap && snap.party) || { active: false, applicants: [], groupMembers: [] };
    const frames = (snap && snap.partyFrames && snap.partyFrames.members) || [];
    // Party Finder solo aparece cuando hay un Party Finder activo (buscando gente o dentro de una sala).
    // Si no, no se muestra nada de Party Finder: como mucho, tu grupo actual si estás en un grupo normal.
    if (!p.active) {
      if (!frames.length) return '';
      return `<section class="card live-party-card">
        <div class="card-head">
          <div><div class="card-title">${icon('users')} Tu grupo actual</div><div class="card-sub">Miembros de tu grupo leídos del tráfico del juego.</div></div>
          <span class="chip">${frames.length}</span>
        </div>
        <div class="live-mchips">${frames.map(liveMemberChip).join('')}</div>
      </section>`;
    }
    const selfCp = Number(p.self && p.self.combatPower) || 0;
    const gMembers = p.groupMembers || [];
    const leader = gMembers.find(m => m.id === p.leader) || gMembers.find(m => m.leader);
    const apps = p.applicants || [];
    const appsHtml = apps.length
      ? `<div class="live-apps">${apps.map(a => liveApplicantCard(a, selfCp)).join('')}</div>`
      : `<div class="empty-state small"><b>${p.isLeader ? 'Grupo publicado · esperando solicitudes' : 'No diriges este grupo'}</b>${p.isLeader ? 'En cuanto alguien se postule verás aquí su CP y su equipo (se consulta en la armadura oficial de NC).' : 'Las solicitudes solo las recibe el líder del Party Finder; aquí ves los miembros del grupo y su equipo.'}</div>`;
    const inner = `<div class="live-group-head">
        <div class="live-group-id"><span class="live-group-tag">Party Finder</span><b>${esc(leader ? leader.name : (p.self && p.self.name) || 'Tu grupo')}</b>${p.isLeader ? '<span class="chip tiny gold">Tú diriges</span>' : ''}</div>
        <div class="muted">${gMembers.length} en grupo · ${apps.length} solicitud${apps.length === 1 ? '' : 'es'}</div>
      </div>
      <div class="live-mchips">${gMembers.map(liveMemberChip).join('')}</div>
      <div class="live-subhead">${icon('users')} Solicitudes recibidas <span class="chip tiny blue">${apps.length}</span><span class="live-subhead-note">CP y equipo consultados en la armadura oficial de NC</span></div>
      ${appsHtml}`;
    return `<section class="card live-party-card">
      <div class="card-head">
        <div><div class="card-title">${icon('users')} Party Finder · Solicitudes</div><div class="card-sub">Quién se está postulando a tu grupo, con CP, nivel de equipo, clase y equipo completo de la armadura oficial. Se actualiza en directo.</div></div>
        <span class="chip ${apps.length ? 'blue' : 'gold'}">${apps.length} solicitud${apps.length === 1 ? '' : 'es'}</span>
      </div>
      ${inner}
    </section>`;
  }
  function bossStatusInfo(b) {
    const pct = b.hpPercent != null ? Number(b.hpPercent) : (b.hpPct != null ? Number(b.hpPct) * 100 : null);
    const est = !!b.hpMaxEstimated;
    const pctTxt = pct != null ? `${est ? '~' : ''}${pct.toLocaleString('es-ES', { maximumFractionDigits: 1 })} %` : '—';
    const dead = !!b.dead, enraged = !!b.enraged;
    const hasEnrage = b.enrageSeconds != null && Number(b.enrageSeconds) > 0;
    const enrIn = b.enrageInSeconds != null ? Math.max(0, Number(b.enrageInSeconds)) : 0;
    const kill = b.killTimeSeconds != null ? Math.max(0, Number(b.killTimeSeconds)) : null;
    let state = 'alive', chip = '', verdict = '', vcls = '', detail = '';
    if (dead) {
      state = 'dead';
      if (b.willMake === false) { chip = 'Rage superado'; verdict = 'Derrotado después del rage'; vcls = 'warn'; detail = 'El jefe se enfureció antes de morir.'; }
      else if (b.willMake === true) { chip = 'Derrotado'; verdict = 'Derrotado antes del rage' + (b.marginSeconds != null ? ' (+' + fmtTime(b.marginSeconds) + ' de margen)' : ''); vcls = 'ok'; }
      else { chip = 'Derrotado'; verdict = 'Jefe derrotado'; vcls = 'ok'; }
    } else if (enraged) {
      state = 'enraged'; chip = 'ENRAGED'; verdict = 'El jefe se ha enfurecido · no llegáis'; vcls = 'bad';
    } else {
      chip = hasEnrage ? ('Rage en ' + fmtTime(enrIn)) : 'Sin rage';
      if (hasEnrage && b.willMake === true) { state = 'make'; verdict = '✓ Llegas antes del rage' + (b.marginSeconds != null ? ' (+' + fmtTime(b.marginSeconds) + ')' : ''); vcls = 'ok'; }
      else if (hasEnrage && b.willMake === false) { state = 'fail'; verdict = '✗ No llegas con este DPS' + (b.marginSeconds != null ? ' (faltan ' + fmtTime(Math.abs(b.marginSeconds)) + ')' : ''); vcls = 'bad'; }
      else if (hasEnrage) { state = 'fail'; verdict = 'Sin DPS sobre el jefe'; vcls = 'bad'; }
      else { verdict = 'Sin tiempo de rage para este jefe'; vcls = 'none'; }
    }
    if (hasEnrage && !dead && !enraged) {
      detail = (b.requiredDps ? `DPS necesario para matarlo antes del rage: ${fmtK(b.requiredDps)}/s` : '')
        + (b.dpsGap ? ` · te faltan ${fmtK(b.dpsGap)}/s` : (b.requiredDps ? ' · vais sobrados' : ''));
    }
    const killTxt = dead ? 'Derrotado' : (kill != null ? 'Muere en ' + fmtTime(kill) : 'Sin DPS al jefe');
    return { pct, pctTxt, dead, enraged, hasEnrage, enrIn, kill, state, chip, verdict, vcls, detail, killTxt, est };
  }
  function liveBossHtml(b) {
    if (!b) return '';
    const i = bossStatusInfo(b);
    const est = !!b.hpMaxEstimated;
    const tip = [`${b.name}${b.dungeon ? ' · ' + b.dungeon : ''}`, `${fmt(b.hp)} / ${est ? '~' : ''}${fmt(b.hpMax)} PV (${i.pctTxt})`, `DPS al jefe: ${fmtK(b.dps)}/s`];
    if (est) tip.push('Vida máxima estimada: el spawn del jefe no llegó a la captura');
    if (i.hasEnrage) tip.push(`Tiempo de rage: ${fmtTime(b.enrageSeconds)} · restante ${fmtTime(i.enrIn)}`);
    if (i.kill != null) tip.push(`Tiempo estimado de muerte: ${fmtTime(i.kill)}`);
    if (b.requiredDps) tip.push(`DPS necesario: ${fmtK(b.requiredDps)}/s`);
    // v1.7.5 — barra blanca encima de la vida del jefe (estilo Questlog): tira superior + línea vertical
    // en el borde; ambas avanzan de derecha a izquierda según baja el tiempo de rage restante.
    const showEnrage = i.hasEnrage && !i.dead && !i.enraged && b.enrageInSeconds != null;
    const enrPct = showEnrage ? (Math.max(0, Math.min(1, Number(b.enrageInSeconds) / Number(b.enrageSeconds))) * 100).toFixed(2) : '0';
    const enrageBar = showEnrage ? `<div class="live-boss-enrage" aria-hidden="true"><span style="width:${enrPct}%"></span></div>` : '';
    const enrageLine = showEnrage ? `<span class="live-boss-enrage-line" aria-hidden="true" style="left:${enrPct}%"></span>` : '';
    return `<div class="live-boss ${i.state}" title="${esc(tip.join(' · '))}">
      ${enrageBar}
      <div class="live-boss-bar">
        <div class="live-boss-fill" style="width:${i.pct != null ? i.pct : 100}%"></div>
        ${enrageLine}
        <span class="live-boss-name">${esc(b.name)}${b.dungeon ? `<small>${esc(b.dungeon)}</small>` : ''}</span>
        <span class="live-boss-timer num">${icon('clock')} ${esc(i.chip)}</span>
        <span class="live-boss-pct num">${i.pctTxt}</span>
      </div>
      <div class="live-boss-meta">
        <span class="live-boss-hp num">${fmtK(b.hp)} / ${est ? '~' : ''}${fmtK(b.hpMax)} PV</span>
        <span class="live-boss-kill num">${i.killTxt}</span>
        <span class="live-boss-verdict ${i.vcls}">${esc(i.verdict)}</span>
      </div>
      ${i.detail ? `<div class="live-boss-detail">${esc(i.detail)}</div>` : ''}
    </div>`;
  }
  function liveFightHtml(snap) {
    const b = (snap && snap.bridge) || {};
    const f = snap && snap.fight;
    const head = `<div class="card-head"><div><div class="card-title">${icon('swords')} DPS del combate</div><div class="card-sub">Daño y DPS por jugador calculados con la captura propia de los paquetes de combate de Aion 2 (sin Questlog).</div></div>`;
    if (!b.connected) {
      const badge = liveBridgeLabel(b);
      return `<section class="card live-dps-card">${head}<span class="chip">${esc(badge.text)}</span></div>
        <div class="empty-state"><b>Sin señal del juego</b>${b.status === 'no-npcap' ? 'Instala Npcap desde npcap.com y reinicia la app para medir el DPS.' : b.status === 'waiting' ? 'Entra en el juego (o cambia de zona) para que la captura detecte la conexión y empiece a medir el combate.' : 'Cuando la captura reciba el tráfico de combate de Aion 2 verás aquí el DPS en directo, igual que en el mini medidor.'}</div></section>`;
    }
    if (!f) {
      return `<section class="card live-dps-card">${head}<span class="chip">En espera</span></div>
        <div class="empty-state"><b>Sin combate todavía</b>Cuando empieces un combate (jefe, mazmorra, mundo abierto…) aparecerán aquí el DPS y el daño de cada jugador, y el mini medidor se encenderá solo.</div></section>`;
    }
    const parts = f.participants || [];
    const active = !!(f.active && !f.ended);
    const top = parts.length ? Math.max(1, Number(parts[0].damage) || 0) : 1;
    const rows = parts.map((p, i) => {
      const hex = classHex(p.class);
      const fill = Math.max(4, Math.min(100, Math.round((Number(p.damage) || 0) / top * 100)));
      const meta = `${classEs(p.class)}${p.level ? ' · Nv. ' + fmt(p.level) : ''}${p.dead ? ' · caído' : ''}`;
      const pct = (Math.max(0, Number(p.share) || 0) * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 });
      return `<div class="live-dps-row ${p.self ? 'self' : ''}">
        <div class="live-dps-fill" style="width:${fill}%;background:linear-gradient(90deg, ${hexRgba(hex, 0.36)}, ${hexRgba(hex, 0.06)})"></div>
        <span class="live-dps-rank num">${i + 1}</span>
        <span class="live-dps-name">${classIcon(p.class)}<b>${esc(p.name)}</b>${p.self ? '<em>tú</em>' : ''}<small>${esc(meta)}</small></span>
        <span class="live-dps-cp num">${p.combatPower ? fmt(p.combatPower) : '—'}</span>
        <span class="live-dps-val num"><b>${fmtK(p.dps)}<small>/s</small></b><small>${pct} % · ${fmtK(p.damage)}</small></span>
      </div>`;
    }).join('');
    const paused = !!(f.active && !f.ended && f.paused);
    const statusTxt = active ? (paused ? 'En pausa' : 'En combate') : 'Último combate';
    return `<section class="card live-dps-card">
      ${head}<span class="chip ${paused ? 'gold' : (active ? 'green' : '')}"><i class="live-dot ${active && !paused ? 'on' : ''}"></i>${statusTxt}</span></div>
      ${paused ? `<div class="live-pause-note">${icon('clock')} Sin daño contabilizado desde hace ${Math.max(1, Math.round(Number(f.idleSeconds) || 0))} s · el combate sigue abierto y se reanudará con el siguiente golpe (con jefe vivo aguanta hasta 5 min sin daño para no resetear por mecánicas; sin jefe se cierra a los 25 s).</div>` : ''}
      ${f.boss ? liveBossHtml(f.boss) : ''}
      <div class="live-fight-stats">
        <div class="live-fs"><span>DPS del grupo</span><b class="num gold">${fmtK(f.dps)}<small>/s</small></b></div>
        <div class="live-fs"><span>Daño total</span><b class="num">${fmtK(f.damage)}</b></div>
        <div class="live-fs"><span>Duración</span><b class="num">${fmtTime(f.durationSeconds)}</b></div>
        <div class="live-fs"><span>Jugadores</span><b class="num">${parts.length}</b></div>
      </div>
      <div class="live-dps-head"><span></span><span>Jugador</span><span>CP</span><span>DPS · % · daño</span></div>
      <div class="live-dps-list">${rows || '<div class="empty-state small">Sin participantes registrados.</div>'}</div>
    </section>`;
  }
  function liveControlsSig() {
    const b = (state.live && state.live.bridge) || {};
    const p = state.live && state.live.party;
    const f = state.live && state.live.fight;
    const cfg = liveWinCfg();
    const selfSig = state.live && state.live.self ? state.live.self.name + '@' + state.live.self.serverId : '';
    const fightState = f ? (!f.active || f.ended ? 'e' : (f.paused ? 'p' : 'a')) : 'n';
    return JSON.stringify([!!window.desktopLive, b.connected, b.status, selfSig, p ? p.active : null, p ? !!p.isLeader : null, p ? p.applicants.length : 0, fightState, cfg.dps, cfg.applicants]);
  }
  function refreshLiveControls(force = false) {
    const sig = liveControlsSig();
    if (!force && sig === state._liveCtlSig) return;
    state._liveCtlSig = sig;
    const slot = $('#live-controls-slot');
    if (slot) setHtml(slot, liveControlsHtml());
  }
  function livePartySig(snap) {
    const b = snap && snap.bridge ? snap.bridge : {};
    const p = snap && snap.party ? snap.party : {};
    const frames = (snap && snap.partyFrames && snap.partyFrames.members) || [];
    return JSON.stringify([
      !!b.connected, !!p.active, p.leader || null, !!p.isLeader, Number(p.self && p.self.combatPower) || 0,
      (p.members || []).map(m => [m.id, m.applicant ? 1 : 0, m.ready ? 1 : 0, m.combatPower, m.gearScore, m.level, m.class, m.leader ? 1 : 0, m.self ? 1 : 0, m.armoryStatus, m.armory && m.armory.equipment ? m.armory.equipment.length : 0, m.armory ? m.armory.at : 0, m.armoryError || '', m.serverName || '']),
      frames.map(m => [m.id, m.name, m.combatPower, m.gearScore, m.class, m.leader ? 1 : 0, m.self ? 1 : 0, m.dead ? 1 : 0, m.online ? 1 : 0]),
    ]);
  }
  function liveDpsSig(snap) {
    const b = snap && snap.bridge ? snap.bridge : {};
    const f = snap && snap.fight;
    const bossSig = f && f.boss ? [f.boss.name, f.boss.npcId, Math.round(Number(f.boss.hp) || 0), Math.round(Number(f.boss.hpMax) || 0), f.boss.hpMaxEstimated ? 1 : 0, f.boss.enrageInSeconds != null ? Math.round(Number(f.boss.enrageInSeconds)) : -1, f.boss.killTimeSeconds != null ? Math.round(Number(f.boss.killTimeSeconds)) : -1, f.boss.willMake === true ? 1 : f.boss.willMake === false ? 0 : 2, f.boss.enraged ? 1 : 0, f.boss.dead ? 1 : 0, f.boss.status || '', Math.round(Number(f.boss.damage) || 0), Math.round(Number(f.boss.requiredDps) || 0)] : null;
    return JSON.stringify([!!b.connected, f ? [f.active ? 1 : 0, f.ended ? 1 : 0, f.paused ? 1 : 0, Math.round(Number(f.idleSeconds) || 0), f.durationSeconds, f.damage, Math.round(Number(f.dps) || 0), bossSig, (f.participants || []).map(p => [p.entity, p.name, p.damage, Math.round(Number(p.dps) || 0), Math.round((Number(p.share) || 0) * 10000), p.dead ? 1 : 0, p.combatPower, p.class, p.self ? 1 : 0])] : null]);
  }
  function updateLiveBadge() {
    const el = $('#nav-live-badge'); if (!el) return;
    const n = (state.live && state.live.party && state.live.party.applicants && state.live.party.applicants.length) || 0;
    const txt = n > 0 ? String(n) : '';
    if (el.textContent !== txt) el.textContent = txt;
    const disp = n > 0 ? '' : 'none';
    if (el.style.display !== disp) el.style.display = disp;
  }
  function liveSelfMatch(self) {
    if (!self || !self.name || !self.serverId) return null;
    const lower = String(self.name).toLowerCase();
    return state.chars.find(c => Number(c.serverId) === Number(self.serverId) && String(c.name).toLowerCase() === lower) || null;
  }
  async function liveReconcileSelf(self) {
    if (!self || !self.name || !self.serverId) return;
    try {
      await reloadCharacters();
      updateSidebarOnly();
      const m = liveSelfMatch(self);
      if (m && m.built) {
        if (m.key !== state.charKey && !state.job && !state.modal) switchCharacter(m.key, { fromLive: true });
        return;
      }
      // El personaje detectado en el juego se está añadiendo/analizando con la API oficial: esperar y cambiar cuando esté listo.
      let tries = 0;
      const timer = setInterval(async () => {
        tries++;
        if (tries > 60) { clearInterval(timer); return; }
        try {
          await reloadCharacters();
          updateSidebarOnly();
          const hit = liveSelfMatch(self);
          if (hit && hit.built) {
            clearInterval(timer);
            if (hit.key !== state.charKey && !state.job && !state.modal) switchCharacter(hit.key, { fromLive: true });
          } else if (hit && !hit.built && !state.job && !state.modal) {
            clearInterval(timer);
            startBuildForCharacter(hit.key, hit, { silentStart: true });
          }
        } catch {}
      }, 3000);
    } catch {}
  }
  function applyLive(snap) {
    if (!snap || typeof snap !== 'object') return;
    state.live = snap;
    const selfSig = snap.self && snap.self.name ? `${snap.self.name}@${snap.self.serverId}` : '';
    if (selfSig && selfSig !== state._liveSelfSig) {
      state._liveSelfSig = selfSig;
      if (state._bootDone) liveReconcileSelf(snap.self);
    }
    updateLiveBadge();
    refreshLiveControls(false);
    if (state.view === 'vivo') {
      const pSig = livePartySig(snap), dSig = liveDpsSig(snap);
      if (pSig !== state._livePartySig) {
        state._livePartySig = pSig;
        const el = $('#live-party-slot'); if (el) setHtml(el, livePartyHtml(snap));
      }
      if (dSig !== state._liveDpsSig) {
        state._liveDpsSig = dSig;
        const el = $('#live-dps-slot'); if (el) setHtml(el, liveFightHtml(snap));
      }
    } else {
      state._livePartySig = ''; state._liveDpsSig = '';
    }
  }
  function initLive() {
    fetch('/api/live', { cache: 'no-store', headers: authHeaders() }).then(r => r.json()).then(applyLive).catch(() => {});
    try {
      const es = new EventSource(withToken('/api/live/stream'));
      es.onopen = () => { state.liveStreamOk = true; };
      es.onmessage = (ev) => { try { applyLive(JSON.parse(ev.data)); } catch {} };
      es.onerror = () => { state.liveStreamOk = false; };
    } catch { state.liveStreamOk = false; }
    // Respaldo por si el flujo SSE no está disponible en algún entorno.
    setInterval(() => { if (!state.liveStreamOk) fetch('/api/live', { cache: 'no-store', headers: authHeaders() }).then(r => r.json()).then(applyLive).catch(() => {}); }, 2500);
    const dl = window.desktopLive;
    if (dl) {
      dl.getState().then(st => { state.liveSettings = st; refreshLiveControls(true); updateHudQuick(); }).catch(() => {});
      dl.onState((st) => { state.liveSettings = st; refreshLiveControls(true); updateHudQuick(); });
    }
  }
  async function setLiveSetting(kind, patch) {
    const dl = window.desktopLive; if (!dl) return;
    try {
      const st = await dl.set({ [kind]: patch });
      if (st) state.liveSettings = st;
      refreshLiveControls(true);
      updateHudQuick(true);
    } catch (e) { toast('No se pudo cambiar la ventanita: ' + e.message, 'warn'); }
  }
  async function refreshLiveArmory(name, server, btn) {
    if (!name || !server) return;
    const old = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Consultando…'; }
    try {
      const r = await api('/api/live/armory', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, serverId: Number(server), fresh: true }) });
      if (r && r.found) toast(`Equipo actualizado: ${r.name} (${r.equipment ? r.equipment.length : 0} piezas)`, 'good');
      else if (r && r.missing) toast(`No se encontró ficha pública de ${name} en la armadura oficial`, 'warn');
      else toast('No se pudo consultar la armadura oficial: ' + ((r && r.error) || 'error'), 'warn');
      const snap = await api('/api/live');
      applyLive(snap);
      if (btn && document.body.contains(btn)) { btn.disabled = false; btn.innerHTML = `${icon('refresh')} Actualizar equipo`; }
    } catch (e) {
      toast('No se pudo consultar la armadura: ' + e.message, 'warn');
      if (btn) { btn.disabled = false; btn.textContent = old || 'Actualizar equipo'; }
    }
  }

  VIEW_RENDER.vivo = () => {
    state._livePartySig = livePartySig(state.live);
    state._liveDpsSig = liveDpsSig(state.live);
    state._liveCtlSig = liveControlsSig();
    const snap = state.live;
    return `<div id="live-controls-slot">${liveControlsHtml()}</div>
      <div class="live-body">
        <div id="live-party-slot">${livePartyHtml(snap)}</div>
        <div id="live-dps-slot">${liveFightHtml(snap)}</div>
      </div>`;
  };

  // ------------------------------------------------------------------ events
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'modal-backdrop') {
      if (ev.target === el) closeModal();
      return;
    }
    if (action === 'char') {
      const key = el.dataset.key;
      if (!key) return;
      switchCharacter(key);
    } else if (action === 'nav' || action === 'goto') {
      go(el.dataset.view);
    } else if (action === 'refresh') {
      refresh(true);
    } else if (action === 'reload-page') {
      location.reload();
    } else if (action === 'update-check') {
      updateCheckAction();
    } else if (action === 'update-download') {
      updateDownloadAction();
    } else if (action === 'update-install') {
      updateInstallAction();
    } else if (action === 'update-dismiss') {
      updateDismissAction();
    } else if (action === 'update-open-release') {
      if (window.desktopUpdate) window.desktopUpdate.openRelease();
    } else if (action === 'open-add') {
      openAddModal();
    } else if (action === 'close-modal') {
      closeModal();
    } else if (action === 'add-search') {
      runAddSearch();
    } else if (action === 'add-import') {
      const r = state.modal && state.modal.results ? state.modal.results[Number(el.dataset.index)] : null;
      if (r) startImport(r);
    } else if (action === 'add-select') {
      const key = el.dataset.key;
      if (state.modal && !state.modal.importing) { state.modal = null; renderModal(); }
      if (key) switchCharacter(key, { force: true });
    } else if (action === 'remove-char') {
      removeCharacter(el.dataset.key);
    } else if (action === 'restore-char') {
      restoreCharacter(el.dataset.key);
    } else if (action === 'pantheon-owned') {
      setPantheonOwned(Number(el.dataset.id), el.dataset.owned === '1');
    } else if (action === 'sys-soul-split') {
      state.sysSoulSplit = el.dataset.val === '1';
      try { localStorage.setItem('aion2mejora.sysSoulSplit', state.sysSoulSplit ? '1' : '0'); } catch {}
      if (['soul', 'souladd', 'soulroll'].includes(state.sysFilter)) state.sysFilter = 'all';
      if (state.view === 'sistemas') renderView();
    } else if (action === 'sys-filter') {
      const id = el.dataset.sys || 'all';
      state.sysFilter = (id === 'all' || state.sysFilter === id) ? 'all' : id;
      if (state.view === 'sistemas') renderView();
    } else if (action === 'gear-cat') {
      state.gearFilter = el.dataset.cat; renderView();
    } else if (action === 'gear-toggle') {
      const slot = el.dataset.slot;
      if (state.gearOpen.has(slot)) state.gearOpen.delete(slot); else state.gearOpen.add(slot);
      renderView();
    } else if (action === 'upg-mode') {
      state.upgrades.mode = el.dataset.mode; renderView();
    } else if (action === 'upg-cat') {
      state.upgrades.cat = el.dataset.cat; renderView();
    } else if (action === 'wn-sort') {
      state.whatNow.sort = el.dataset.sort === 'kinah' ? 'kinah' : 'mejora'; renderView();
    } else if (action === 'wn-filter') {
      state.whatNow.filter = ['souladd', 'soulroll'].includes(el.dataset.filter) ? el.dataset.filter : 'all'; state.whatNow.showAll = false; renderView();
    } else if (action === 'pn-type') {
      state.pantheon.type = ['artwork', 'statue', 'colossus'].includes(el.dataset.type) ? el.dataset.type : 'all'; renderView();
    } else if (action === 'pn-sort') {
      state.pantheon.sort = ['cp', 'kpc', 'price'].includes(el.dataset.sort) ? el.dataset.sort : 'cp'; renderView();
    } else if (action === 'pn-priced') {
      state.pantheon.pricedOnly = !state.pantheon.pricedOnly; renderView();
    } else if (action === 'pn-ody-refresh') {
      loadPantheonOdy(true);
    } else if (action === 'pn-ody-sort') {
      state.pantheonOdyUi.sort = ['value', 'cp', 'kpc', 'price'].includes(el.dataset.sort) ? el.dataset.sort : 'value'; renderView();
    } else if (action === 'pn-ody-scope') {
      const sc = ['buy', 'ideal', 'all'].includes(el.dataset.scope) ? el.dataset.scope : 'buy';
      state.pantheonOdyUi.scope = sc;
      state.pantheonOdyUi.sort = sc === 'buy' ? 'value' : 'cp';
      renderView();
    } else if (action === 'wn-toggle-all') {
      state.whatNow.showAll = !state.whatNow.showAll; renderView();
    } else if (action === 'budget-preset') {
      state.budget = Number(el.dataset.amount); state.planLoading = true; renderView(); fetchPlan(false);
    } else if (action === 'plan-run') {
      const inp = $('#budget-input');
      if (inp) state.budget = Math.max(0, Math.floor(Number(inp.value) || 0));
      fetchPlan(false);
    } else if (action === 'live-armory') {
      refreshLiveArmory(el.dataset.name, Number(el.dataset.server), el);
    } else if (action === 'live-win-toggle') {
      const kind = el.dataset.kind;
      if (kind === 'dps' || kind === 'applicants') {
        const cfg = liveWinCfg();
        setLiveSetting(kind, { visible: !(cfg[kind].visible !== false) });
      }
    } else if (action === 'live-win-edit') {
      const kind = el.dataset.kind;
      if (kind === 'dps' || kind === 'applicants') {
        const cfg = liveWinCfg();
        setLiveSetting(kind, { editing: !cfg[kind].editing });
      }
    } else if (action === 'hud-dps-toggle') {
      const cfg = liveWinCfg();
      const visible = cfg.dps.visible !== false;
      setLiveSetting('dps', visible ? { visible: false, editing: false } : { visible: true });
    } else if (action === 'hud-dps-edit') {
      const cfg = liveWinCfg();
      setLiveSetting('dps', { editing: !cfg.dps.editing });
    } else if (action === 'hud-dps-layout') {
      const layout = el.dataset.layout === 'vertical' ? 'vertical' : 'horizontal';
      const cfg = liveWinCfg();
      if ((cfg.dps.layout || 'horizontal') !== layout) setLiveSetting('dps', { layout });
    }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el && el.id === 'lang-select') {
      if (window.A2I18n) window.A2I18n.setLang(el.value);
      return;
    }
    if (el && typeof el.id === 'string' && el.id.startsWith('live-') && el.classList && el.classList.contains('live-select')) {
      const m = /^live-(dps|applicants)-(pos|width|opacity|layout)$/.exec(el.id);
      if (m) {
        const kind = m[1], field = m[2];
        const raw = el.value;
        const isText = field === 'pos' || field === 'layout';
        setLiveSetting(kind, { [field === 'pos' ? 'position' : field]: isText ? raw : Number(raw) });
        return;
      }
    }
    if (el.id === 'add-region') {
      if (!state.modal) return;
      const region = el.value;
      state.modal.region = region; state.modal.serverId = ''; state.modal.results = null; state.modal.error = null; state.modal.total = 0;
      state.modal.servers = serverCache[region] || []; state.modal.serversLoading = !serverCache[region]; state.modal.serversError = false;
      renderModal();
      if (!serverCache[region]) loadAddServers(region);
      return;
    }
    if (el.id === 'add-server') {
      if (!state.modal) return;
      state.modal.serverId = el.value || ''; state.modal.results = null; state.modal.error = null; state.modal.total = 0;
      renderModal();
      return;
    }
    if (el.id === 'upg-sort') { state.upgrades.sort = el.value; renderView(); }
    else if (el.id === 'wn-kinah-input') {
      const raw = String(el.value || '').trim();
      const v = raw === '' ? null : Math.max(0, Math.floor(Number(raw) || 0));
      if (state.charKey) persistKinahNow(state.charKey, v);
      renderView();
    }
    else if (el.id === 'budget-input') {
      state.budget = Math.max(0, Math.floor(Number(el.value) || 0));
      fetchPlan(false);
    }
    else if (el.id === 'use-inv-toggle') {
      state.useInventory = !!el.checked;
      try { localStorage.setItem('aion2mejora.useInventory', state.useInventory ? '1' : '0'); } catch {}
      fetchPlan(false);
    }
    else if (el.id === 'inc-runes-toggle' || el.id === 'plan-runes-toggle') {
      state.upgrades.runes = !!el.checked;
      try { localStorage.setItem('aion2mejora.includeRunes', state.upgrades.runes ? '1' : '0'); } catch {}
      fetchPlan(false);
    }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.target && ev.target.id === 'budget-input' && ev.key === 'Enter') {
      state.budget = Math.max(0, Math.floor(Number(ev.target.value) || 0));
      fetchPlan(false);
    }
    if (ev.target && ev.target.id === 'wn-kinah-input' && ev.key === 'Enter') {
      ev.preventDefault(); ev.target.blur();
    }
    if (ev.target && ev.target.id === 'add-query' && ev.key === 'Enter') {
      ev.preventDefault(); runAddSearch();
    }
    if (ev.key === 'Escape' && state.modal) closeModal();
  });
  window.addEventListener('hashchange', () => {
    const v = (location.hash || '').replace('#', '');
    if (VIEWS[v] && v !== state.view) { state.view = v; if (state.data) renderView(); }
  });
  // Sincronizar personaje activo entre la ventana principal y el overlay
  window.addEventListener('storage', (ev) => {
    if (ev.key !== CHAR_STORE_KEY || !ev.newValue) return;
    const key = ev.newValue;
    if (key === state.charKey) return;
    if (state.chars.find(c => c.key === key)) switchCharacter(key, { fromStorage: true });
  });

  init();
})();
