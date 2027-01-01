/* Aion 2 Planner — overlay compacto (siempre encima) */
(() => {
  'use strict';
  const CHAR_STORE_KEY = 'aion2mejora.charKey';
  const PREFS_KEY = 'aion2mejora.overlayPrefs';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('es-ES');
  const fmt = (n, dec = 0) => (n === null || n === undefined || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('es-ES', { maximumFractionDigits: dec }));
  const fmtK = (n) => {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
    const a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' B';
    if (a >= 1e6) return (n / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' M';
    if (a >= 1e4) return (n / 1e3).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' K';
    return fmt(Math.round(n));
  };
  const fmtAgo = (ts) => { if (!ts) return '—'; const s = Math.max(0, Math.round((Date.now() - ts) / 1000)); if (s < 60) return 'hace ' + s + ' s'; if (s < 3600) return 'hace ' + Math.round(s / 60) + ' min'; return 'hace ' + Math.round(s / 3600) + ' h'; };
  const CLASS_ES = { gladiator: 'Gladiador', templar: 'Templario', assassin: 'Asesino', ranger: 'Explorador', sorcerer: 'Hechicero', spiritmaster: 'Elementalista', elementalist: 'Elementalista', cleric: 'Clérigo', chanter: 'Cantor' };
  const classEs = (id, fallback) => CLASS_ES[String(id || '').toLowerCase()] || fallback || id || '—';

  const I = {
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><polyline points="21 3 21 9 15 9"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    minimize: '<line x1="5" y1="12" x2="19" y2="12"/>',
    expand: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="20"/>',
    x: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
    bolt: '<polygon points="13 2 4 14 11 14 9 22 20 10 13 10 13 2"/>',
    trend: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    trend: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5"/><path d="M12 17.5h.01"/>',
    star: '<polygon points="12 2.5 15 8.8 21.8 9.7 16.8 14.5 18 21.3 12 18 6 21.3 7.2 14.5 2.2 9.7 9 8.8 12 2.5"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

  function readPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch { return {}; }
  }
  const state = {
    chars: [], charKey: null, data: null, loading: true, refreshing: false, error: null, job: null,
    lastUpdated: null, showSettings: false, flash: null,
    settings: { compact: false, autoRefreshMin: 5, opacity: 0.95, alwaysOnTop: true, clickThrough: false, width: 400, visible: true, ...readPrefs() },
    _timer: null, _syncAt: 0, _lastHeight: 0, _flashTimer: null,
  };
  const overlayAPI = window.overlayAPI || null;

  // Token de sesión local (/a2-session.js) exigido por la API del servidor.
  const A2_TOKEN = (typeof window !== 'undefined' && window.__A2_TOKEN__) ? String(window.__A2_TOKEN__) : '';
  async function api(path, opts) {
    const o = Object.assign({}, opts || {});
    const h = Object.assign({}, o.headers || {});
    if (A2_TOKEN) h['X-A2-Token'] = A2_TOKEN;
    o.headers = h;
    const res = await fetch(path, o);
    const j = await res.json().catch(() => null);
    if (!res.ok) throw new Error((j && j.error) || ('Error ' + res.status));
    return j;
  }
  window.addEventListener('error', (ev) => {
    const t = ev && ev.target;
    if (t && t.tagName === 'IMG') { try { t.remove(); } catch {} }
  }, true);
  const storedKey = () => { try { return localStorage.getItem(CHAR_STORE_KEY); } catch { return null; } };
  const persistKey = (k) => { try { localStorage.setItem(CHAR_STORE_KEY, k); } catch {} };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  function resize() {
    const root = $('#overlay-root'); if (!root) return;
    const h = Math.ceil(root.getBoundingClientRect().height + 6);
    if (Math.abs(h - state._lastHeight) < 1) return;
    state._lastHeight = h;
    if (overlayAPI) { try { overlayAPI.resize(h); } catch {} }
  }
  function flash(msg) {
    state.flash = msg; clearTimeout(state._flashTimer);
    state._flashTimer = setTimeout(() => { state.flash = null; render(); }, 3500);
  }

  // ------------------------------------------------------------------ data
  async function refreshCharsOnly() {
    try {
      const list = await api('/api/characters');
      state.chars = (list.characters || []).filter(c => c.built);
      return state.chars;
    } catch { return state.chars; }
  }
  async function loadChars() {
    await refreshCharsOnly();
    const list = { active: state.chars[0]?.key };
    const stored = storedKey();
    const chosen = state.chars.find(c => c.key === stored) || state.chars.find(c => c.key === list.active) || state.chars[0];
    if (chosen) {
      state.charKey = chosen.key;
      if (stored !== chosen.key) persistKey(chosen.key);
    }
    return chosen;
  }
  async function loadOverview(refresh = false) {
    if (!state.charKey) { state.loading = false; render(); return; }
    try {
      const data = await api(`/api/overview?character=${encodeURIComponent(state.charKey)}${refresh ? '&refresh=1' : ''}`);
      if (data.character && data.character.key !== state.charKey) return;
      state.data = data; state.error = null; state.lastUpdated = Date.now();
    } catch (e) {
      state.error = e.message;
    } finally {
      state.loading = false; render();
    }
  }
  async function selectChar(key, opts = {}) {
    if (!key || key === state.charKey) return;
    state.charKey = key; if (opts.persist !== false) persistKey(key);
    state.data = null; state.loading = true; state.error = null; render();
    await loadOverview(false);
  }
  async function waitJob(id, onTick) {
    for (let i = 0; i < 900; i++) {
      const j = await api('/api/jobs?id=' + encodeURIComponent(id));
      state.job = j; if (onTick) onTick(j);
      if (j.status === 'done' || j.status === 'error') return j;
      await sleep(800);
    }
    throw new Error('El análisis está tardando demasiado');
  }
  async function syncNow(manual = false) {
    if (state.refreshing || !state.charKey) return;
    if (state._syncAt && Date.now() - state._syncAt < 4000) return;
    state.refreshing = true; state._syncAt = Date.now(); render();
    const key = state.charKey; const oldCP = state.data?.character?.combatPower || 0;
    try {
      const resp = await api('/api/update/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
      if (resp.job) {
        state.job = resp.job; render();
        const final = await waitJob(resp.job.id, () => render());
        if (final.status === 'error') throw new Error(final.error || 'Error al reconstruir el equipo');
        state.job = null;
        await loadChars();
      }
      if (key !== state.charKey) return;
      const data = await api(`/api/overview?character=${encodeURIComponent(key)}${(manual || resp.job) ? '&refresh=1' : ''}`);
      state.data = data; state.error = null; state.lastUpdated = Date.now();
      await refreshCharsOnly();
      const diff = (data.character?.combatPower || 0) - oldCP;
      if (resp.job) flash(`Equipo actualizado: ${fmt(data.character.combatPower)} CP${diff ? ` (${diff > 0 ? '+' : ''}${fmt(diff)})` : ''}`);
      else if (manual) flash('Datos actualizados');
    } catch (e) {
      if (manual) flash('No se pudo actualizar: ' + e.message);
    } finally {
      state.job = null; state.refreshing = false; render();
    }
  }
  function setupTimer() {
    if (state._timer) clearInterval(state._timer);
    const min = Math.max(1, Number(state.settings.autoRefreshMin) || 5);
    state._timer = setInterval(() => {
      if (document.hidden || state.refreshing || state.job || state.loading || state.showSettings) return;
      // Si el personaje activo cambió en la ventana principal, el evento storage ya lo gestiona.
      syncNow(false);
    }, min * 60 * 1000);
  }
  async function applyRemoteState(st) {
    if (!st) return;
    const prevAuto = state.settings.autoRefreshMin;
    state.settings = { ...state.settings, ...st };
    if (state.settings.autoRefreshMin !== prevAuto) setupTimer();
    render();
  }
  async function saveSetting(patch) {
    if (overlayAPI) {
      try {
        const st = await overlayAPI.saveSettings(patch);
        const prevAuto = state.settings.autoRefreshMin;
        state.settings = { ...state.settings, ...st };
        if (state.settings.autoRefreshMin !== prevAuto) setupTimer();
      } catch (e) { flash('No se pudo guardar el ajuste'); }
    } else {
      state.settings = { ...state.settings, ...patch };
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(state.settings)); } catch {}
    }
    render();
  }

  // ------------------------------------------------------------------ render
  function itemIcon(it, size = '') {
    const init = esc((it.name || '?').trim().slice(0, 1).toUpperCase());
    return `<span class="ov-item-icon ${size} g-${esc(it.grade || 'Common')}"><span class="fb">${init}</span>${it.icon ? `<img src="${esc(it.icon)}" alt="" loading="lazy">` : ''}</span>`;
  }
  function renderJobBox() {
    const j = state.job; if (!j || j.status !== 'running') return '';
    const pct = j.total ? Math.min(100, Math.round((j.done / j.total) * 100)) : (j.stage === 'equipment' ? 15 : 5);
    return `<div class="ov-job"><div class="ov-job-top">${icon('refresh')}<span>${esc(j.message || 'Reconstruyendo análisis…')}</span></div><div class="ov-job-bar"><span style="width:${pct}%"></span></div><div class="ov-job-sub">${j.total ? `${fmt(j.done)} / ${fmt(j.total)} piezas` : 'Consultando la API oficial de NC…'}</div></div>`;
  }
  function renderSettings() {
    const s = state.settings;
    return `<div class="ov-settings">
      <div class="ov-set-title">Ajustes del overlay</div>
      ${overlayAPI ? `<div class="ov-set-row"><span>Opacidad</span><input type="range" id="ov-opacity" min="0.45" max="1" step="0.05" value="${Number(s.opacity) || 0.95}" /></div>` : ''}
      <div class="ov-set-row"><span>Auto-actualizar</span><select id="ov-auto">${[1, 2, 5, 10, 15, 30].map(n => `<option value="${n}" ${Number(s.autoRefreshMin) === n ? 'selected' : ''}>${n} min</option>`).join('')}</select></div>
      ${overlayAPI ? `<div class="ov-set-row"><span>Ancho</span><select id="ov-width">${[360, 400, 440, 480, 520].map(n => `<option value="${n}" ${Number(s.width) === n ? 'selected' : ''}>${n} px</option>`).join('')}</select></div>` : ''}
      <div class="ov-set-row"><span>Siempre encima</span><button class="ov-mini-btn ${s.alwaysOnTop ? 'on' : ''}" data-ov="ontop">${s.alwaysOnTop ? 'Activado' : 'Desactivado'}</button></div>
      ${overlayAPI ? `<div class="ov-set-row"><span>Bloquear clic</span><button class="ov-mini-btn ${s.clickThrough ? 'on' : ''}" data-ov="lock">${s.clickThrough ? 'Bloqueado' : 'Desbloqueado'}</button></div>` : ''}
      <div class="ov-set-note">Arrastra el overlay desde la cabecera. Atajos: ${overlayAPI ? '<b>Ctrl+Mayús+O</b> mostrar/ocultar · <b>Ctrl+Mayús+L</b> bloquear clic · ' : ''}<b>Ctrl+Mayús+M</b> panel principal.${overlayAPI ? '' : ' Abre con Iniciar.bat para la ventana overlay de escritorio.'}</div>
    </div>`;
  }
  function render() {
    const root = $('#overlay-root'); if (!root) return;
    const d = state.data, c = d?.character, u = d?.upgrades, content = d?.content, s = state.settings;
    const chars = state.chars.length ? state.chars : (c ? [{ key: c.key, name: c.name }] : []);
    const selectedKey = state.charKey || c?.key;
    const charOptions = chars.map(ch => `<option value="${esc(ch.key)}" ${ch.key === selectedKey ? 'selected' : ''}>${esc(ch.name)}${ch.level ? ' · ' + esc(ch.level) : ''}</option>`).join('');
    let body = '';

    if (state.loading && !d) {
      body = `<div class="ov-loading">Cargando personaje…</div>`;
    } else if (!c) {
      body = `<div class="ov-note">${icon('alert')} ${esc(state.error || 'No hay ningún personaje analizado todavía. Añádelo desde el panel principal.')}</div>`;
    } else {
      const next = u?.next || [];
      const top = next[0];
      const guidedPending = (content?.checklist?.pending || []).filter(t => t.guided);
      const bestDungeon = (content?.dungeons?.rows || []).find(r => r.unlocked && r.valuePerHour > 0);
      const farmS = d?.farm?.summary || null;
      const bestFarm = farmS?.bestValue || null;
      const bestProg = farmS?.bestProgress || null;
      const bestRaidO = farmS?.bestRaid || null;
      const bestPetO = farmS?.bestPet || null;
      let inner = '';
      inner += `<div class="ov-stats">
        <span class="ov-cp num">${fmt(c.combatPower)}<small>CP</small></span>
        <span class="ov-stat-chip gold">IL ${fmt(c.itemLevel)}</span>
        ${!s.compact ? `<span class="ov-stat-chip">GS ${fmt(c.gearScore)}</span>` : ''}
        <span class="ov-class"><span class="ov-dot ${state.refreshing || state.job ? 'busy' : ''}"></span> ${esc(classEs(c.classId, c.className))} · ${esc(c.serverName || '')}</span>
      </div>`;
      inner += renderJobBox();
      if (state.flash) inner += `<div class="ov-toast">${esc(state.flash)}</div>`;
      if (state.error && d) inner += `<div class="ov-job"><div class="ov-job-top">${icon('alert')}<span>${esc(state.error)}</span></div></div>`;

      if (top) {
        const topCost = top.totalCost ?? top.kinah;
        const matText = top.materials && top.materials.length ? top.materials.map(m => { const nm = String(m.name || '').replace(/\s*\(vinculado\)/i, '').replace('Piedra de superación', 'P. superación').replace('Piedra de mejora', 'P. mejora').replace('Piedra de maná', 'P. maná').replace('Piedra filosofal', 'P. filosofal').replace(/^Piedra de /i, 'P. '); return `${Math.ceil(m.expected)}× ${nm.split(' ').slice(0, 3).join(' ')}`; }).join(' + ') : (top.materialShort || '');
        inner += `<div class="ov-section"><div class="ov-label">${icon('bolt')} Mejor mejora ahora <span class="right">${fmt(next.length)} opciones</span></div>
          <div class="ov-top" ${overlayAPI ? 'data-ov="open" title="Abrir panel principal"' : ''}>
            ${itemIcon(top)}
            <div class="ov-top-main"><div class="ov-top-name">${esc(top.itemName)}</div><div class="ov-top-sub">${esc(top.slotLabel)} · ${esc(top.toLabel)}${matText ? ' · ' + esc(matText) : ''}${top.destructive ? ` · <span class="ov-risk">⚠ Se destruye si falla (${fmt(top.baseRate, 0)}% éxito)</span>` : (top.baseRate != null && top.baseRate < 100 ? ` · fallo ${fmt(100 - top.baseRate, 0)}% (no se rompe)` : '')}</div></div>
            <div class="ov-top-gain"><div class="cp num">+${fmt(top.cpDelta)} CP</div><div class="cost num">${fmtK(topCost)} Kinah${top.materialsMarketValue ? ' total' : ''}</div><div class="ratio num">${fmt(top.kinahPerCP)} K/CP · ${fmt(top.cpPerMillion)} CP/M</div></div>
          </div>
        </div>`;
      } else {
        inner += `<div class="ov-section"><div class="ov-note">${icon('check')} Sin mejoras pendientes con coste estimado. <b>${esc(c.titleName || '')}</b></div></div>`;
      }

      if (!s.compact) {
        if (next.length > 1) {
          inner += `<div class="ov-section"><div class="ov-label">${icon('trend')} Más mejoras <span class="right">por coste total / CP</span></div><div class="ov-rows">
            ${next.slice(1, 3).map((o, i) => `<div class="ov-row"><span class="rk">${i + 2}</span>${itemIcon(o, 'sm')}<div class="main"><div class="nm">${esc(o.itemName)}</div><div class="sb">${esc(o.slotLabel)} · ${esc(o.toLabel)}</div></div><div class="gain num">+${fmt(o.cpDelta)} CP</div><div class="cost num">${fmtK(o.kinah)} K<br>${fmt(o.kinahPerCP)} K/CP</div></div>`).join('')}
          </div></div>`;
        }
        if (!c.custom) {
          inner += `<div class="ov-section"><div class="ov-label">${icon('calendar')} Pendientes esta semana <span class="right">${guidedPending.length ? guidedPending.length + ' tareas' : 'al día'}</span></div>`;
          if (guidedPending.length) {
            inner += `<div class="ov-tasks">${guidedPending.slice(0, 2).map(t => `<div class="ov-task"><span class="tdot ${t.priority <= 1 ? '' : 'p2'}"></span><span class="tname">${esc(t.label)}</span><span class="tbadge">${t.priority <= 1 ? 'Alta' : 'Media'}</span></div>`).join('')}</div>`;
          } else {
            inner += `<div class="ov-task"><span class="tdot" style="background:var(--green);box-shadow:none"></span><span class="tname">Checklist guiada completada</span></div>`;
          }
          inner += `</div>`;
        }
        if (bestFarm) {
          const petTxt = bestPetO ? `<div class="ov-dungeon" style="margin-top:5px;background:rgba(180,139,255,0.08);border-color:rgba(180,139,255,0.2)">${icon('star')}<div class="dn">${esc(bestPetO.title)} <span style="color:var(--muted);font-weight:500">· almas/mascotas</span></div><div class="dv num">${fmt(bestPetO.totalPerRun, 2)}/run<small>${esc(String(bestPetO.topName || '').replace(/^Alma:\s*/i, '').replace(/\s*\(vinculado\)/i, ''))} ${fmt(bestPetO.topPct, 0)}%</small></div></div>` : '';
          const enS = d?.farm?.energy || {};
          const enLabel = enS.known ? `${fmt(enS.current)} E · ${fmt(enS.currentCubes40)} cubos` : `${fmt(enS.regenPerDay || 120)} E/día`;
          inner += `<div class="ov-section"><div class="ov-label">${icon('compass')} Farmeo recomendado <span class="right">neto tras energía · ${esc(enLabel)}</span></div>
            <div class="ov-dungeon">${icon('compass')}<div class="dn">${esc(bestFarm.title)} <span style="color:var(--muted);font-weight:500">· repetible</span></div><div class="dv num">${fmtK(bestFarm.perHour)}/h<small>${fmtK(bestFarm.perRun)}/cubo neto · ${fmt(bestFarm.energyPerRun)} E/cubo (${fmt(bestFarm.claimsPerDay)}/día) · clear ${fmt(bestFarm.clearMin, 1)}m ${bestFarm.clearObserved ? 'obs.' : 'est.'}</small></div></div>
            ${bestProg ? `<div class="ov-dungeon" style="margin-top:5px;background:rgba(63,211,146,0.08);border-color:rgba(63,211,146,0.22)">${icon('trend')}<div class="dn">${esc(bestProg.title)} <span style="color:var(--muted);font-weight:500">· más avance</span></div><div class="dv num">${fmt(bestProg.progressPerDay, 1)}%/día<small>${fmt(bestProg.progressPerHour, 1)}%/h de juego · ${fmt(bestProg.energyPerRun)} E/run${bestProg.usefulDrops?.length ? ' · ' + esc(bestProg.usefulDrops.slice(0, 1).map(u => String(u.name).replace(/\s*\(vinculado\)/i, '').replace(/^Pedazo de Piedra de superación.*$/i, 'Fragmento superación').replace(/^Alma:\s*/i, '') + ' ' + fmt(u.perHour, 1) + '/h').join('')) : ''}</small></div></div>` : ''}
            ${bestRaidO ? `<div class="ov-dungeon" style="margin-top:5px;background:rgba(180,139,255,0.08);border-color:rgba(180,139,255,0.22)">${icon('calendar')}<div class="dn">${esc(bestRaidO.title)} <span style="color:var(--muted);font-weight:500">· raid semanal</span></div><div class="dv num">${fmtK(bestRaidO.perRun)}/clear<small>neto tras ${fmt(bestRaidO.energyPerRun)} E${bestRaidO.progressPerRun > 0 ? ' · ' + fmt(bestRaidO.progressPerRun, 1) + '% de materiales por clear' : ''} · 1 vez/semana</small></div></div>` : ''}
            ${s.compact ? '' : petTxt}
          </div>`;
        } else if (bestDungeon) {
          inner += `<div class="ov-section"><div class="ov-label">${icon('compass')} Contenido más rentable</div>
            <div class="ov-dungeon">${icon('compass')}<div class="dn">${esc(bestDungeon.title)}</div><div class="dv num">${fmtK(bestDungeon.valuePerHour)}/h<small>${fmtK(bestDungeon.valuePerRun)} Odyle/run</small></div></div>
          </div>`;
        }
        const arcSys = (d.systems?.systems || []).find(x => x.id === 'arcanas');
        const arcAdv = arcSys?.meta?.advisor, arcRec = arcAdv?.recommendedPve;
        if (arcRec) {
          const swapTxt = (arcRec.changes || []).slice(0, 2).map(p => p.change === 'swap' ? `${p.current?.name || ''} → ${p.name}` : p.change === 'upgrade-card' ? `mejorar a ${p.name}` : p.change === 'upgrade-level' ? `${p.name} a +${p.level}` : `añadir ${p.name}`).join(' · ') || 'mantener las cartas actuales';
          inner += `<div class="ov-section"><div class="ov-label">${icon('layers')} Set de cartas recomendado <span class="right">${esc(arcAdv.roleLabel || '')} · +${fmt(arcRec.deltaCp)} CP</span></div>
            <div class="ov-dungeon" style="background:rgba(242,184,75,0.07);border-color:rgba(242,184,75,0.2)">${icon('layers')}<div class="dn">${esc(arcRec.countsText)} <span style="color:var(--muted);font-weight:500">· ${esc((arcRec.bonuses || []).map(b => `${b.setName} ${b.piece}pc`).join(' · ') || 'sin pasivas')}</span></div><div class="dv num">+${fmt(arcRec.totalCp)} CP<small>${esc(swapTxt)}</small></div></div>
          </div>`;
        }
        const sysTop = (d.systems && d.systems.topOpportunities || []).slice(0, 2);
        if (sysTop.length) {
          inner += `<div class="ov-section"><div class="ov-label">${icon('star')} Otros sistemas <span class="right">${fmt(d.systems.totalPotentialCp)} CP de margen</span></div><div class="ov-rows">
            ${sysTop.map((s, i) => `<div class="ov-row"><span class="rk">${i + 1}</span><div class="main"><div class="nm">${esc(s.name)}</div><div class="sb">${esc(s.summary || '')}</div></div><div class="gain num">+${fmt(s.potentialCp)} CP</div></div>`).join('')}
          </div></div>`;
        }
      }
      if (state.showSettings) inner += renderSettings();
      if (c.custom && !s.compact) inner += `<div class="ov-section"><div class="ov-note" style="padding:6px 8px;font-size:10px">Personaje importado solo con API oficial: sin checklist ni runs de Questlog.</div></div>`;
      body = `<div class="ov-body">${inner}</div>`;
    }

    const foot = `<div class="ov-foot"><span class="ov-dot ${state.refreshing || state.job ? 'busy' : ''}"></span><span class="grow">${state.refreshing || state.job ? 'Actualizando…' : (state.lastUpdated ? 'Actualizado ' + fmtAgo(state.lastUpdated) : 'Sin actualizar')} · Auto ${Math.max(1, Number(s.autoRefreshMin) || 5)} min</span>${s.clickThrough ? '<span class="ov-locknote">Clic bloqueado · Ctrl+Mayús+L</span>' : ''}</div>`;

    const html = `<div class="ov-card">
      <div class="ov-head">
        <div class="ov-logo">A2</div>
        <select id="ov-char" class="ov-char-select" title="Cambiar personaje">${charOptions || '<option value="">Sin personajes</option>'}</select>
        <div class="ov-actions">
          <button class="ov-ico-btn ${s.compact ? 'active' : ''}" id="ov-compact" title="${s.compact ? 'Ampliar overlay' : 'Modo compacto'}">${icon(s.compact ? 'expand' : 'minimize')}</button>
          <button class="ov-ico-btn ${state.showSettings ? 'active' : ''}" id="ov-settings-btn" title="Ajustes del overlay">${icon('gear')}</button>
          <button class="ov-ico-btn ${state.refreshing || state.job ? 'active' : ''}" id="ov-refresh" title="Actualizar ahora">${icon('refresh')}</button>
          ${overlayAPI ? `<button class="ov-ico-btn" id="ov-panel" title="Abrir panel principal (Ctrl+Mayús+M)">${icon('panel')}</button><button class="ov-ico-btn danger" id="ov-hide" title="Ocultar overlay (Ctrl+Mayús+O)">${icon('x')}</button>` : ''}
        </div>
      </div>
      ${body}
      ${foot}
    </div>`;
    // Parcheo en sitio: evita recrear toda la tarjeta (y recargar iconos) en cada refresco.
    if (root._srcHtml !== html) {
      root._srcHtml = html;
      if (typeof window.a2Morph === 'function') { try { window.a2Morph(root, html); } catch { root.innerHTML = html; } }
      else root.innerHTML = html;
    }
    requestAnimationFrame(resize);
  }

  // ------------------------------------------------------------------ eventos
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('button, [data-ov]');
    if (!t) return;
    if (t.id === 'ov-compact') { saveSetting({ compact: !state.settings.compact }); return; }
    if (t.id === 'ov-settings-btn') { state.showSettings = !state.showSettings; render(); return; }
    if (t.id === 'ov-refresh') { syncNow(true); return; }
    if (t.id === 'ov-panel' || t.dataset.ov === 'open') { if (overlayAPI) overlayAPI.openMain(); return; }
    if (t.id === 'ov-hide') { if (overlayAPI) overlayAPI.hide(); return; }
    if (t.dataset.ov === 'lock') { saveSetting({ clickThrough: !state.settings.clickThrough }); return; }
    if (t.dataset.ov === 'ontop') { saveSetting({ alwaysOnTop: !state.settings.alwaysOnTop }); return; }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.id === 'ov-char') { selectChar(el.value); }
    else if (el.id === 'ov-auto') { saveSetting({ autoRefreshMin: Number(el.value) || 5 }); }
    else if (el.id === 'ov-width') { saveSetting({ width: Number(el.value) || 400 }); }
    else if (el.id === 'ov-opacity') { saveSetting({ opacity: Number(el.value) || 0.95 }); }
  });
  window.addEventListener('storage', async (ev) => {
    if (ev.key === CHAR_STORE_KEY && ev.newValue && ev.newValue !== state.charKey) {
      await refreshCharsOnly();
      if (state.chars.find(c => c.key === ev.newValue)) selectChar(ev.newValue, { persist: false });
      else render();
    }
  });
  window.addEventListener('resize', () => requestAnimationFrame(resize));

  async function init() {
    if (overlayAPI) {
      try {
        const st = await overlayAPI.getState();
        state.settings = { ...state.settings, ...st };
        overlayAPI.onState((s) => { applyRemoteState(s); });
      } catch {}
    }
    try {
      await loadChars();
      setupTimer();
      try { new ResizeObserver(() => resize()).observe($('#overlay-root')); } catch {}
      await loadOverview(false);
      setTimeout(() => { if (!document.hidden && !state.showSettings && !document.getElementById('ov-char')?.matches(':focus')) syncNow(false); }, 3500);
    } catch (e) {
      state.loading = false; state.error = e.message; render();
    }
  }
  init();
})();
