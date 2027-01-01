/* Aion 2 Planner — Mini panel de solicitudes de Party Finder (no clicable, siempre encima) */
(() => {
  'use strict';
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
  const CLASS_ES = { gladiator: 'Gladiador', templar: 'Templario', assassin: 'Asesino', ranger: 'Explorador', sorcerer: 'Hechicero', spiritmaster: 'Elementalista', elementalist: 'Elementalista', cleric: 'Clérigo', chanter: 'Cantor', fighter: 'Luchador' };
  const CLASS_HEX = { gladiator: '#3fc7eb', templar: '#4b8df8', assassin: '#aad372', ranger: '#43b39a', sorcerer: '#c06be8', spiritmaster: '#f48cba', elementalista: '#f48cba', elementalist: '#f48cba', cleric: '#f2e36b', chanter: '#ff8c2e', fighter: '#e0564f' };
  const GRADE_HEX = { Common: '#aab2c0', Rare: '#4cd07d', Hero: '#ff9f43', Heroic: '#ff9f43', Unique: '#f5c451', Epic: '#b48bff', Legend: '#4da3ff', Special: '#e879f9' };
  const OTHER_HEX = '#8fa1bd';
  const classEs = (id, fallback) => CLASS_ES[String(id || '').toLowerCase()] || fallback || (id ? String(id) : 'Aventurero');
  const classHex = (id) => CLASS_HEX[String(id || '').toLowerCase()] || OTHER_HEX;
  const gradeHex = (g) => GRADE_HEX[String(g || '')] || GRADE_HEX[String(g || '').replace('Heroic', 'Hero')] || '#8fa1bd';
  const hexToRgba = (hex, a) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return `rgba(143,161,189,${a})`;
    const n = parseInt(m[1], 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const USER_PLUS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3.2-6.5 7-6.5s7 2.5 7 6.5"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>';
  const SVG_GRIP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>';
  const MAX_CARDS = 3;
  const A2_TOKEN = (typeof window !== 'undefined' && window.__A2_TOKEN__) ? String(window.__A2_TOKEN__) : '';
  const liveAuth = () => (A2_TOKEN ? { 'X-A2-Token': A2_TOKEN } : {});
  const liveStreamUrl = () => '/api/live/stream' + (A2_TOKEN ? '?token=' + encodeURIComponent(A2_TOKEN) : '');
  window.addEventListener('error', (ev) => {
    const t = ev && ev.target;
    if (t && t.tagName === 'IMG') { try { t.remove(); } catch {} }
  }, true);

  const state = { sig: '', editing: false, snap: null };
  try { if (new URLSearchParams(location.search).get('edit') === '1') state.editing = true; } catch {}

  function editBarInnerHtml() {
    return `${SVG_GRIP}<span class="edit-text">Arrastra para mover · <b>Solicitudes</b></span>
      <button class="edit-done" type="button" data-edit-done="1">Bloquear</button>`;
  }

  function gearHtml(a) {
    const st = a.armoryStatus || 'idle';
    if (st === 'loading' || st === 'idle') {
      return `<div class="ap-gear-loading"><i></i><i></i><i></i><span>Consultando equipo en la armadura oficial…</span></div>`;
    }
    if (st === 'missing') return `<div class="ap-gear-note">Sin ficha pública en la armadura oficial de NC.</div>`;
    if (st === 'error' && !a.armory) return `<div class="ap-gear-note err">No se pudo consultar el equipo ahora mismo.</div>`;
    const eq = (a.armory && Array.isArray(a.armory.equipment)) ? a.armory.equipment : [];
    if (!eq.length) return `<div class="ap-gear-note">La armadura oficial no devolvió equipo para este personaje.</div>`;
    const icons = eq.map((it) => {
      const gc = gradeHex(it.grade);
      const initial = esc((it.name || '?').trim().slice(0, 1).toUpperCase());
      const tip = `${it.slotLabel || ''}: ${it.name}${it.enchant ? ' +' + it.enchant : ''}${it.exceed ? ' (superación +' + it.exceed + ')' : ''} · ${it.gradeLabel || it.grade || ''}`;
      return `<span class="ap-item g-${esc(it.grade || 'Common')}" style="--gc:${gc}" title="${esc(tip)}"><span class="ap-item-fb">${initial}</span>${it.icon ? `<img src="${esc(it.icon)}" alt="" loading="lazy">` : ''}${it.enchant > 0 ? `<b>+${it.enchant}</b>` : ''}</span>`;
    }).join('');
    const weapons = eq.filter((it) => it.slot === 1 || it.slot === 2).map((it) => `${it.name}${it.enchant ? ' +' + it.enchant : ''}`).join(' · ');
    const ench = eq.filter((it) => it.enchant > 0);
    const avg = ench.length ? Math.round(ench.reduce((n, it) => n + it.enchant, 0) / ench.length) : 0;
    return `<div class="ap-gear-row">${icons}</div>
      <div class="ap-gear-stats">
        <span class="ap-gear-weapons">${weapons ? 'Arma: ' + esc(weapons) : esc(eq[0].name)}</span>
        <span class="ap-gear-avg">${eq.length} pzs${avg ? ' · media +' + avg : ''}</span>
      </div>`;
  }

  function cardHtml(a, selfCp) {
    const hex = classHex(a.class || (a.armory && a.armory.classId));
    const cp = Number(a.combatPower) || 0;
    const gs = Number(a.gearScore) || 0;
    const lvl = Number(a.level) || 0;
    const serverName = a.serverName || (a.armory && a.armory.serverName) || (a.server ? 'Srv. ' + a.server : '');
    const classLabel = classEs(a.class || (a.armory && a.armory.classId), a.armory && a.armory.className);
    let rel = '';
    if (selfCp > 0 && cp > 0) {
      const ratio = cp / selfCp;
      const cls = ratio >= 1 ? 'good' : ratio >= 0.85 ? 'mid' : 'low';
      const pct = Math.round(ratio * 100);
      rel = `<div class="ap-rel ${cls}"><div class="ap-rel-bar"><span style="width:${Math.max(4, Math.min(100, pct))}%"></span></div><span class="ap-rel-label">${pct}% de tu CP</span></div>`;
    }
    return `<div class="ap-card">
      <div class="ap-top">
        <span class="ap-dot" style="background:${hex};box-shadow:0 0 8px ${hexToRgba(hex, 0.7)}"></span>
        <span class="ap-name">${esc(a.name)}</span>
        ${a.ready ? '<span class="ap-ready">Listo</span>' : ''}
        <span class="ap-cp num">${fmt(cp)}<small>CP</small></span>
      </div>
      <div class="ap-meta">
        <span class="ap-class" style="color:${hex}">${esc(classLabel)}</span><span class="sep">·</span><span>Nv. ${fmt(lvl)}</span><span class="sep">·</span><span>GS ${fmt(gs)}</span>${serverName ? `<span class="sep">·</span><span>${esc(serverName)}</span>` : ''}
      </div>
      ${rel}
      <div class="ap-gear">${gearHtml(a)}</div>
    </div>`;
  }

  function shellHtml(party) {
    const applicants = party.applicants || [];
    const shown = applicants.slice(0, MAX_CARDS);
    const more = applicants.length - shown.length;
    const selfCp = Number(party.self && party.self.combatPower) || 0;
    const total = applicants.length;
    return `<div class="ap-shell">
      <div class="ap-head">
        <span class="ap-head-icon">${USER_PLUS_SVG}</span>
        <div class="ap-head-titles">
          <div class="ap-head-title">SOLICITUDES</div>
          <div class="ap-head-sub">Party Finder · en orden de solicitud</div>
        </div>
        <span class="ap-count num">${total}</span>
      </div>
      <div class="ap-list">${shown.map((a) => cardHtml(a, selfCp)).join('')}</div>
      ${more > 0 ? `<div class="ap-more"><span class="ap-more-pill">(+${more} aplicante${more === 1 ? '' : 's'})</span></div>` : ''}
      <div class="ap-foot">
        <span>No clicable: acepta o rechaza en el juego</span>
        <span class="right">Grupo: ${party.groupMembers ? party.groupMembers.length : 0}</span>
      </div>
    </div>`;
  }

  function miniHtml() {
    return `<div class="ap-mini">
      <span class="ap-mini-mark">${USER_PLUS_SVG}</span>
      <span class="ap-mini-label">PARTY FINDER</span>
      <span class="ap-mini-text">Grupo publicado · esperando solicitudes</span>
      <span class="pulse"></span>
    </div>`;
  }

  function signature(snap) {
    const b = snap && snap.bridge ? snap.bridge : {};
    if (!b.connected) return 'offline';
    const party = snap.party || {};
    if (!party.active) return 'none';
    const apps = party.applicants || [];
    if (!apps.length) return party.isLeader ? 'waiting' : 'none';
    return ['apps', Number(party.self && party.self.combatPower) || 0, apps.length,
      apps.slice(0, MAX_CARDS).map((a) => {
        const gearN = a.armory && Array.isArray(a.armory.equipment) ? a.armory.equipment.length : 0;
        return [a.id, a.ready ? 1 : 0, a.combatPower, a.gearScore, a.level, a.class, a.armoryStatus, gearN, a.serverName || (a.armory && a.armory.serverName) || ''].join('~');
      }).join('|')].join(';');
  }

  let resizeRaf = 0;
  let lastHeight = 0;
  function scheduleResize() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resize(); });
  }
  function resize() {
    const root = $('#applicants-root'); if (!root) return;
    const h = Math.ceil(root.getBoundingClientRect().height + 2);
    // Solo avisar cuando la altura cambia de verdad: redimensionar la ventana transparente fuerza repintado.
    if (Math.abs(h - lastHeight) < 2) return;
    lastHeight = h;
    if (window.liveWindow && typeof window.liveWindow.resize === 'function') {
      try { window.liveWindow.resize(h); } catch {}
    }
  }

  // Estructura fija: barra de edición persistente + contenedor de contenido (los refrescos en vivo
  // no destruyen la barra ni el pointer capture mientras se arrastra).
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
    const root = $('#applicants-root'); if (!root) return null;
    if (dom && dom.root === root && root.contains(dom.bar) && root.contains(dom.content)) return dom;
    root.textContent = '';
    const bar = document.createElement('div');
    bar.className = 'edit-bar';
    bar.title = 'Arrastra desde aquí para mover; pulsa Bloquear para que vuelva a ser no clicable';
    bar.innerHTML = editBarInnerHtml();
    bar.style.display = 'none';
    const content = document.createElement('div');
    content.className = 'ap-content';
    root.appendChild(bar);
    root.appendChild(content);
    dom = { root, bar, content };
    bindDrag(dom);
    return dom;
  }

  function render(snap) {
    state.snap = snap;
    const sig = (state.editing ? 'edit:' : 'lock:') + signature(snap);
    if (sig === state.sig) return;
    state.sig = sig;
    const d = ensureDom(); if (!d) return;
    const { root, bar, content } = d;
    root.classList.toggle('editing', state.editing);
    bar.style.display = state.editing ? '' : 'none';
    if (!state.editing && dragPointer != null) resetDragUi();
    const b = snap && snap.bridge ? snap.bridge : {};
    const party = snap && snap.party ? snap.party : null;
    let html = '';
    if (b.connected && party && party.active) {
      if ((party.applicants || []).length > 0) html = shellHtml(party);
      else if (party.isLeader) html = miniHtml();
    }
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
    if (state.editing === editing) return;
    state.editing = editing;
    if (state.snap) render(state.snap); else state.sig = '';
  }

  function connect() {
    fetch('/api/live', { cache: 'no-store', headers: liveAuth() }).then((r) => r.json()).then(render).catch(() => {});
    try {
      const es = new EventSource(liveStreamUrl());
      es.onmessage = (ev) => { try { render(JSON.parse(ev.data)); } catch {} };
      es.onerror = () => { /* EventSource reconecta solo */ };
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
