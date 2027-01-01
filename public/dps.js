/* Aion 2 Planner — Mini medidor de DPS (captura propia; horizontal o vertical; bloqueado = no clicable) */
(() => {
  'use strict';
  const A2_TOKEN = (typeof window !== 'undefined' && window.__A2_TOKEN__) ? String(window.__A2_TOKEN__) : '';
  const liveAuth = () => (A2_TOKEN ? { 'X-A2-Token': A2_TOKEN } : {});
  const liveStreamUrl = () => '/api/live/stream' + (A2_TOKEN ? '?token=' + encodeURIComponent(A2_TOKEN) : '');
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => (n === null || n === undefined || Number.isNaN(Number(n)) ? '—' : Math.round(Number(n)).toLocaleString('es-ES'));
  const fmtK = (n) => {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
    const a = Math.abs(Number(n));
    if (a >= 1e9) return (n / 1e9).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' B';
    if (a >= 1e6) return (n / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' M';
    if (a >= 1e4) return (n / 1e3).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' K';
    return fmt(n);
  };
  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const r = s % 60;
    const p = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`;
  };
  const CLASS_ES = { gladiator: 'Gladiador', templar: 'Templario', assassin: 'Asesino', ranger: 'Explorador', sorcerer: 'Hechicero', spiritmaster: 'Elementalista', elementalist: 'Elementalista', cleric: 'Clérigo', chanter: 'Cantor', fighter: 'Luchador' };
  const CLASS_HEX = { gladiator: '#3fc7eb', templar: '#4b8df8', assassin: '#aad372', ranger: '#43b39a', sorcerer: '#c06be8', spiritmaster: '#f48cba', elementalist: '#f48cba', cleric: '#f2e36b', chanter: '#ff8c2e', fighter: '#e0564f' };
  const otherHex = '#8fa1bd';
  const classEs = (id) => CLASS_ES[String(id || '').toLowerCase()] || (id ? String(id) : 'Aventurero');
  const classHex = (id) => CLASS_HEX[String(id || '').toLowerCase()] || otherHex;
  // Mini iconos de clase (SVG propios, se tiñen con el color de la clase)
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
  const FALLBACK_CLASS_ICON = '<path d="M12 2l10 10-10 10L2 12 12 2Z"/>';
  const classIcon = (id) => {
    const key = String(id || '').toLowerCase();
    const svg = CLASS_ICON[key] || FALLBACK_CLASS_ICON;
    return `<span class="cls-ico" style="--cc:${classHex(id)}" title="${esc(classEs(id))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg></span>`;
  };
  const hexToRgba = (hex, a) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return `rgba(143,161,189,${a})`;
    const n = parseInt(m[1], 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const SVG_SWORDS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="m5 14 5 5"/><path d="m7 12-4 4"/></svg>';
  const SVG_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';
  const SVG_GRIP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>';

  const state = { snap: null, sig: '', connected: false, editing: false, layout: 'horizontal' };
  // Parámetros de vista previa (?layout=vertical&edit=1) sólo para pruebas visuales fuera de Electron.
  try { const q = new URLSearchParams(location.search); if (q.get('layout') === 'vertical') state.layout = 'vertical'; if (q.get('edit') === '1') state.editing = true; } catch {}

  function statusInfo(snap) {
    const b = snap && snap.bridge ? snap.bridge : {};
    if (b.connected) return { mode: 'ok' };
    const st = b.status || 'idle';
    let text = 'Esperando al juego…';
    if (st === 'consent') text = 'Captura desactivada · actívala en la app (En vivo)';
    else if (st === 'no-npcap') text = 'Falta Npcap · instálalo desde npcap.com';
    else if (st === 'no-adapter' || st === 'error') text = 'No se pudo capturar el tráfico del juego';
    else if (st === 'connecting' || st === 'starting') text = 'Iniciando captura de paquetes…';
    else if (st === 'disconnected') text = 'Sin señal del juego · esperando reconexión';
    else if (st === 'stopped' || st === 'idle') text = 'Captura detenida';
    return { mode: 'offline', text };
  }

  function editBarInnerHtml() {
    return `${SVG_GRIP}<span class="edit-text">Arrastra para mover · <b>DPS</b></span>
      <button class="edit-done" type="button" data-edit-done="1">Bloquear</button>`;
  }

  function idleHtml(snap, offline, text) {
    return `<div class="dps-mini ${offline ? 'offline' : ''}">
      <span class="dps-mini-mark">${SVG_SWORDS}</span>
      <span class="dps-mini-label">DPS</span>
      <span class="dps-mini-text ${offline ? 'offline' : ''}">${esc(offline ? text : 'En espera de combate')}</span>
      <span class="pulse"></span>
    </div>`;
  }

  /* ---------- barra de vida del jefe + tiempo de rage (estilo Questlog) ---------- */
  function bossPct(b) {
    if (b.hpPercent != null) return Math.max(0, Math.min(100, Number(b.hpPercent)));
    if (b.hpPct != null) return Math.max(0, Math.min(100, Number(b.hpPct) * 100));
    return null;
  }
  function bossStripHtml(b) {
    if (!b) return '';
    const pct = bossPct(b);
    const est = !!b.hpMaxEstimated; // vida máxima estimada (no llegó el Spawn_NT del jefe; se usa primera vida vista / vida + daño)
    const pctTxt = pct != null ? `${est ? '~' : ''}${pct.toLocaleString('es-ES', { maximumFractionDigits: 1 })}%` : '—';
    const dead = !!b.dead, enraged = !!b.enraged;
    const hasEnrage = b.enrageSeconds != null && Number(b.enrageSeconds) > 0;
    const enrIn = b.enrageInSeconds != null ? Math.max(0, Number(b.enrageInSeconds)) : 0;
    const kill = b.killTimeSeconds != null ? Math.max(0, Number(b.killTimeSeconds)) : null;
    let fillCls = 'alive', stateCls = '';
    if (dead) { fillCls = 'dead'; stateCls = enraged ? 'dead enraged' : 'dead'; }
    else if (enraged) { fillCls = 'enraged'; stateCls = 'enraged'; }
    else if (hasEnrage && b.willMake === true) stateCls = 'make';
    else if (hasEnrage && b.willMake === false) stateCls = 'fail';
    let timerHtml = '', subKill = '', verdict = '', vcls = '';
    if (dead) {
      timerHtml = 'DERROTADO';
      subKill = b.willMake === false ? 'derrotado tras el rage' : 'jefe derrotado';
      if (b.willMake === true && b.marginSeconds != null) { verdict = `+${fmtTime(b.marginSeconds)}`; vcls = 'ok'; }
      else if (b.willMake === false) { verdict = 'TARDE'; vcls = 'bad'; }
    } else if (enraged) {
      timerHtml = 'ENRAGED'; subKill = 'jefe enfurecido'; verdict = 'NO LLEGAS'; vcls = 'bad';
    } else {
      timerHtml = hasEnrage ? `${SVG_CLOCK}<span>${fmtTime(enrIn)}</span>` : '';
      subKill = kill != null ? `Muere en ${fmtTime(kill)}` : 'Sin DPS al jefe';
      if (hasEnrage) {
        if (b.willMake === true) { verdict = b.marginSeconds != null ? `✓ Llegas +${fmtTime(b.marginSeconds)}` : '✓ Llegas'; vcls = 'ok'; }
        else if (b.willMake === false) { verdict = b.marginSeconds != null ? `✗ No llegas (faltan ${fmtTime(Math.abs(b.marginSeconds))})` : '✗ No llegas'; vcls = 'bad'; }
      }
    }
    const hpTxt = b.hpMax ? `${fmtK(b.hp)} / ${est ? '~' : ''}${fmtK(b.hpMax)}` : fmtK(b.hp);
    const tip = [`${b.name}${b.dungeon ? ' · ' + b.dungeon : ''}`, `${fmt(b.hp)} / ${est ? '~' : ''}${fmt(b.hpMax)} PV (${pctTxt})`, `DPS al jefe: ${fmtK(b.dps)}/s`];
    if (est) tip.push('Vida máxima estimada: el spawn del jefe no llegó a la captura');
    if (hasEnrage) tip.push(`Rage: ${fmtTime(enrIn)} restante${b.enrageSeconds ? ' de ' + fmtTime(b.enrageSeconds) : ''}`);
    if (kill != null) tip.push(`Muere en: ${fmtTime(kill)}`);
    if (hasEnrage && b.requiredDps) tip.push(`DPS necesario: ${fmtK(b.requiredDps)}/s`);
    if (hasEnrage && b.dpsGap) tip.push(`Te faltan: ${fmtK(b.dpsGap)}/s`);
    // v1.7.5 — barra blanca encima de la vida del jefe (estilo Questlog): tira superior + línea vertical
    // en el borde; ambas avanzan de derecha a izquierda según baja el tiempo de rage restante.
    const showEnrage = hasEnrage && !dead && !enraged && b.enrageInSeconds != null;
    const enrPct = showEnrage ? (Math.max(0, Math.min(1, Number(b.enrageInSeconds) / Number(b.enrageSeconds))) * 100).toFixed(2) : '0';
    const enrageBar = showEnrage ? `<div class="dps-boss-enrage" aria-hidden="true"><span style="width:${enrPct}%"></span></div>` : '';
    const enrageLine = showEnrage ? `<span class="dps-boss-enrage-line" aria-hidden="true" style="left:${enrPct}%"></span>` : '';
    return `<div class="dps-boss ${fillCls} ${stateCls}" title="${esc(tip.join(' · '))}">
      ${enrageBar}
      <div class="dps-boss-bar">
        <span class="dps-boss-fill" style="width:${pct != null ? pct : 100}%"></span>
        ${enrageLine}
        <span class="dps-boss-name">${esc(b.name)}</span>
        <span class="dps-boss-timer num">${timerHtml}</span>
        <span class="dps-boss-pct num">${pctTxt}</span>
      </div>
      <div class="dps-boss-sub">
        <span class="dps-boss-hp num">${hpTxt}</span>
        <span class="dps-boss-kill">${subKill}</span>
        ${verdict ? `<span class="dps-boss-verdict ${vcls}">${verdict}</span>` : ''}
      </div>
    </div>`;
  }

  /* ---------- diseño vertical (lista) ---------- */
  function fightVerticalHtml(f) {
    const active = !!f.active && !f.ended;
    const paused = active && !!f.paused;
    const parts = Array.isArray(f.participants) ? f.participants : [];
    const top = parts.length ? Math.max(1, Number(parts[0].damage) || 0) : 1;
    const rows = parts.map((p, i) => {
      const hex = classHex(p.class);
      const fill = Math.max(5, Math.min(100, Math.round((Number(p.damage) || 0) / top * 100)));
      const cp = Number(p.combatPower) || 0;
      const meta = `${classEs(p.class)}${cp ? ' · CP ' + fmtK(cp) : ''}${p.dead ? ' · caído' : ''}`;
      return `<div class="dps-row ${p.self ? 'self' : ''} ${p.dead ? 'dead' : ''}">
        <div class="dps-fill" style="width:${fill}%;background:linear-gradient(90deg, ${hexToRgba(hex, 0.46)}, ${hexToRgba(hex, 0.13)})"></div>
        <div class="dps-body">
          <span class="dps-rank num">${i + 1}</span>
          <span class="dps-who">
            <span class="dps-name">${classIcon(p.class)}${esc(p.name)}${p.self ? ' <em>TÚ</em>' : ''}</span>
            <span class="dps-meta">${esc(meta)}</span>
          </span>
          <span class="dps-fig">
            <span class="dps-dps num">${fmtK(p.dps)}<small>/s</small></span>
            <span class="dps-pct num">${(Math.max(0, Number(p.share) || 0) * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 })}% · ${fmtK(p.damage)}</span>
          </span>
        </div>
      </div>`;
    }).join('');
    const alive = parts.filter((p) => !p.dead).length;
    const stateTxt = active ? (paused ? 'EN PAUSA' : 'EN COMBATE') : 'ÚLTIMO COMBATE';
    const stateCls = active ? (paused ? 'paused' : 'live') : 'ended';
    return `<div class="dps-card vertical ${active ? (paused ? 'live paused' : 'live') : 'ended'}">
      <div class="dps-head">
        <div class="dps-brand">
          <span class="dps-mark">${SVG_SWORDS}</span>
          <div class="dps-titles">
            <div class="dps-label">DPS</div>
            <div class="dps-state ${stateCls}"><i class="dot"></i>${stateTxt}</div>
          </div>
        </div>
        <div class="dps-totals">
          <div class="dps-main num">${fmtK(f.dps)}<small>/s</small></div>
          <div class="dps-sub num"><b>${fmtTime(f.durationSeconds)}</b> · <b>${fmtK(f.damage)}</b> daño</div>
        </div>
      </div>
      <div class="dps-rows">${rows || '<div class="dps-empty">Sin participantes registrados</div>'}</div>
      <div class="dps-foot">
        <span><b>${parts.length}</b> jugador${parts.length === 1 ? '' : 'es'}</span>
        <span class="sep">·</span><span><b>${alive}</b> en pie</span>
        <span class="right">${active ? (paused ? 'En pausa · mismo combate' : 'Combate en curso') : 'Combate finalizado'}</span>
      </div>
      ${f.boss ? bossStripHtml(f.boss) : ''}
    </div>`;
  }

  /* ---------- diseño horizontal estilo Loa Logs: tira fina, sin marco, ancho automático ---------- */
  const COL_W = 112, COL_GAP = 3, INFO_W = 300, BOSS_MIN_W = 360;
  function horizontalWidthFor(count, hasBoss = false) {
    const n = Math.min(Math.max(1, count), 6);
    const colsW = n * COL_W + (n - 1) * COL_GAP;
    return Math.max(hasBoss ? BOSS_MIN_W : INFO_W, colsW) + 10; // + margen raíz (4px a cada lado) y 2 de holgura
  }
  function fightHorizontalHtml(f) {
    const active = !!f.active && !f.ended;
    const paused = active && !!f.paused;
    const parts = Array.isArray(f.participants) ? f.participants : [];
    const top = parts.length ? Math.max(1, Number(parts[0].damage) || 0) : 1;
    const cols = parts.map((p, i) => {
      const hex = classHex(p.class);
      const fill = Math.max(4, Math.min(100, Math.round((Number(p.damage) || 0) / top * 100)));
      const cp = Number(p.combatPower) || 0;
      const pct = (Math.max(0, Number(p.share) || 0) * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 });
      const tip = `${i + 1}. ${classEs(p.class)} · ${p.name}${cp ? ' · CP ' + fmt(cp) : ''} · ${fmt(p.damage)} de daño`;
      return `<div class="dps-col ${p.self ? 'self' : ''} ${p.dead ? 'dead' : ''}" title="${esc(tip)}">
        <div class="dps-col-top">
          ${classIcon(p.class)}
          <span class="dps-col-name">${esc(p.name)}</span>${p.self ? '<em class="dps-you">TÚ</em>' : ''}
        </div>
        <div class="dps-col-stats">
          <span class="dps-col-bg" style="background:${hexToRgba(hex, 0.30)}"></span>
          <span class="dps-col-fill" style="width:${fill}%;background:${hexToRgba(hex, 0.62)}"></span>
          <b class="dps-col-dps num">${fmtK(p.dps)}<small>/s</small></b>
          <span class="dps-col-pct num">${pct}%</span>
        </div>
      </div>`;
    }).join('');
    const stateTxt = active ? (paused ? 'EN PAUSA' : 'EN COMBATE') : 'ÚLTIMO COMBATE';
    const stateCls = active ? (paused ? 'paused' : 'live') : 'ended';
    return `<div class="dps-h">
      <div class="dps-hinfo ${stateCls}"${paused ? ' title="Sin daño reciente: el combate sigue abierto y se reanudará con el próximo golpe (con jefe vivo aguanta hasta 5 min sin daño para no resetear por mecánicas; sin jefe se cierra a los 25 s)"' : ''}>
        <span class="hi-left"><i class="dot"></i><b>${stateTxt}</b> · ${fmtTime(f.durationSeconds)} · ${fmtK(f.damage)}</span>
        <span class="hi-right num"><b>${fmtK(f.dps)}</b><small>/s</small></span>
      </div>
      <div class="dps-cols">${cols || '<div class="dps-empty">Sin participantes registrados</div>'}</div>
      ${f.boss ? bossStripHtml(f.boss) : ''}
    </div>`;
  }

  function signature(snap) {
    const b = snap && snap.bridge ? snap.bridge : {};
    if (!b.connected) return 'offline:' + (b.status || '');
    const f = snap.fight;
    if (!f) return 'idle';
    const bs = f.boss ? ['boss', f.boss.name, f.boss.npcId || 0, Math.round(Number(f.boss.hp) || 0), Math.round(Number(f.boss.hpMax) || 0), f.boss.hpMaxEstimated ? 1 : 0, f.boss.enrageInSeconds != null ? Math.round(Number(f.boss.enrageInSeconds)) : -1, f.boss.killTimeSeconds != null ? Math.round(Number(f.boss.killTimeSeconds)) : -1, f.boss.willMake === true ? 1 : f.boss.willMake === false ? 0 : 2, f.boss.enraged ? 1 : 0, f.boss.dead ? 1 : 0, f.boss.status || '', Math.round(Number(f.boss.damage) || 0)].join(':') : '';
    return ['fight', f.active ? 1 : 0, f.ended ? 1 : 0, f.paused ? 1 : 0, f.durationSeconds, f.damage, Math.round(f.dps || 0), bs,
      (f.participants || []).map((p) => `${p.entity}:${p.damage}:${Math.round(p.dps || 0)}:${p.dead ? 1 : 0}:${p.combatPower}`).join('|')].join(';');
  }

  let resizeRaf = 0;
  const lastResize = { h: 0, w: 0 };
  function scheduleResize() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resize(); });
  }
  function resize() {
    const root = $('#dps-root'); if (!root) return;
    const h = Math.ceil(root.getBoundingClientRect().height + 2);
    // En horizontal el ancho es automático: se ajusta al nº de jugadores (tira fina estilo Loa Logs).
    let w = 0;
    if (state.layout === 'horizontal') {
      const b = state.snap && state.snap.bridge; const f = state.snap && state.snap.fight;
      w = (b && b.connected && f) ? horizontalWidthFor((f.participants || []).length, !!f.boss) : (INFO_W + 10);
    }
    // Solo avisar cuando el tamaño cambia de verdad: redimensionar la ventana transparente fuerza repintado.
    const dw = state.layout === 'horizontal' ? w : 0;
    if (Math.abs(h - lastResize.h) < 2 && Math.abs(dw - lastResize.w) < 2) return;
    lastResize.h = h; lastResize.w = dw;
    if (window.liveWindow && typeof window.liveWindow.resize === 'function') {
      try { window.liveWindow.resize(h, w); } catch {}
    }
  }

  // Estructura fija: barra de edición persistente + contenedor de contenido. Así los refrescos
  // en vivo (cada ~0,5 s en combate) no destruyen la barra ni el pointer capture mientras se arrastra.
  let dom = null;
  let dragPointer = null;
  let dragStartX = 0, dragStartY = 0;
  function resetDragUi() {
    dragPointer = null;
    if (dom && dom.bar) dom.bar.classList.remove('dragging');
  }
  function bindDrag(d) {
    const bar = d.bar;
    bar.addEventListener('pointerdown', (ev) => {
      if (!state.editing) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (ev.target.closest('[data-edit-done]')) return;
      const lw = window.liveWindow;
      if (!lw || typeof lw.dragStart !== 'function') return;
      ev.preventDefault();
      dragPointer = ev.pointerId;
      dragStartX = Number(ev.screenX) || 0; dragStartY = Number(ev.screenY) || 0;
      try { bar.setPointerCapture(ev.pointerId); } catch {}
      bar.classList.add('dragging');
      try { lw.dragStart(); } catch {}
    });
    bar.addEventListener('pointermove', (ev) => {
      if (dragPointer == null || ev.pointerId !== dragPointer) return;
      const lw = window.liveWindow;
      if (!lw || typeof lw.dragMove !== 'function') return;
      ev.preventDefault();
      const dx = Math.round((Number(ev.screenX) || 0) - dragStartX);
      const dy = Math.round((Number(ev.screenY) || 0) - dragStartY);
      try { lw.dragMove(dx, dy); } catch {}
    });
    const end = (ev) => {
      if (dragPointer == null) return;
      if (ev && ev.pointerId !== undefined && ev.pointerId !== dragPointer) return;
      const pid = dragPointer;
      resetDragUi();
      try { if (ev && bar.hasPointerCapture && bar.hasPointerCapture(pid)) bar.releasePointerCapture(pid); } catch {}
      const lw = window.liveWindow;
      if (lw && typeof lw.dragEnd === 'function') { try { lw.dragEnd(); } catch {} }
    };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
    bar.addEventListener('lostpointercapture', end);
    window.addEventListener('blur', () => { if (dragPointer != null) end(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && dragPointer != null) end(); });
    const lw = window.liveWindow;
    if (lw && typeof lw.onDragEnd === 'function') lw.onDragEnd(() => resetDragUi());
  }
  function ensureDom() {
    const root = $('#dps-root'); if (!root) return null;
    if (dom && dom.root === root && root.contains(dom.bar) && root.contains(dom.content)) return dom;
    root.textContent = '';
    const bar = document.createElement('div');
    bar.className = 'edit-bar';
    bar.title = 'Arrastra desde aquí para mover; pulsa Bloquear para que vuelva a ser no clicable';
    bar.innerHTML = editBarInnerHtml();
    bar.style.display = 'none';
    const content = document.createElement('div');
    content.className = 'dps-content';
    root.appendChild(bar);
    root.appendChild(content);
    dom = { root, bar, content };
    bindDrag(dom);
    return dom;
  }

  function render(snap) {
    state.snap = snap;
    const sig = `${state.editing ? 'edit' : 'lock'}:${state.layout}:` + signature(snap);
    if (sig === state.sig) return;
    state.sig = sig;
    const d = ensureDom(); if (!d) return;
    const { root, bar, content } = d;
    root.classList.toggle('editing', state.editing);
    root.classList.toggle('layout-horizontal', state.layout === 'horizontal');
    root.classList.toggle('layout-vertical', state.layout === 'vertical');
    bar.style.display = state.editing ? '' : 'none';
    if (!state.editing && dragPointer != null) resetDragUi();
    const st = statusInfo(snap);
    let html;
    if (st.mode === 'offline') html = idleHtml(snap, true, st.text);
    else if (!snap.fight) html = idleHtml(snap, false);
    else html = state.layout === 'horizontal' ? fightHorizontalHtml(snap.fight) : fightVerticalHtml(snap.fight);
    // Parcheo en sitio (morph): conserva nodos, animaciones y transiciones CSS entre refrescos.
    if (content._srcHtml !== html) {
      content._srcHtml = html;
      if (typeof window.a2Morph === 'function') { try { window.a2Morph(content, html); } catch { content.innerHTML = html; } }
      else content.innerHTML = html;
    }
    scheduleResize();
  }

  function applyOpts(opts) {
    const editing = !!(opts && opts.editing);
    const layout = opts && opts.layout === 'vertical' ? 'vertical' : 'horizontal';
    if (state.editing === editing && state.layout === layout) return;
    state.editing = editing; state.layout = layout;
    if (state.snap) render(state.snap); else state.sig = '';
  }

  function connect() {
    fetch('/api/live', { cache: 'no-store', headers: liveAuth() }).then((r) => r.json()).then(render).catch(() => {});
    try {
      const es = new EventSource(liveStreamUrl());
      es.onmessage = (ev) => { try { render(JSON.parse(ev.data)); } catch {} };
      es.onerror = () => { /* EventSource reconecta solo */ };
      if (!es) setInterval(() => { fetch('/api/live', { cache: 'no-store', headers: liveAuth() }).then((r) => r.json()).then(render).catch(() => {}); }, 1500);
    } catch {
      setInterval(() => { fetch('/api/live', { cache: 'no-store', headers: liveAuth() }).then((r) => r.json()).then(render).catch(() => {}); }, 1500);
    }
    const lw = window.liveWindow;
    if (lw) {
      if (typeof lw.getOptions === 'function') lw.getOptions().then(applyOpts).catch(() => {});
      if (typeof lw.onOptions === 'function') lw.onOptions(applyOpts);
    }
  }

  document.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-edit-done]') && window.liveWindow && typeof window.liveWindow.doneEditing === 'function') window.liveWindow.doneEditing();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && state.editing && window.liveWindow && typeof window.liveWindow.doneEditing === 'function') window.liveWindow.doneEditing();
  });
  window.addEventListener('resize', scheduleResize);
  connect();
})();
