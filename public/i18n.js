'use strict';
/**
 * Aion2 · Mejora — multilingüe (ES / EN / PT / DE / FR / RU).
 *
 * El código y los datos de la app están en español; este motor traduce la interfaz en
 * tiempo real sin tocar la lógica:
 *   1) Los textos se traducen con diccionarios por idioma (/i18n/<lang>.js) que contienen
 *      frases exactas, patrones con números ({0}, {1}…) y un glosario de recambio.
 *   2) Se traducen los nodos de texto y los atributos title / placeholder / aria-label.
 *   3) Un MutationObserver traduce lo que se renderiza después (cambios de vista, ventanas
 *      en vivo, avisos, tarjeta de actualización…).
 *   4) Al cambiar de idioma se vuelve a traducir todo desde el texto original en español.
 * Si un texto no está en el idioma elegido se usa el inglés como respaldo y, si tampoco,
 * se deja en español.
 */
(function () {
  const LANGS = [
    { code: 'es', label: 'Español' },
    { code: 'en', label: 'English' },
    { code: 'pt', label: 'Português' },
    { code: 'de', label: 'Deutsch' },
    { code: 'fr', label: 'Français' },
    { code: 'ru', label: 'Русский' },
  ];
  const CODES = LANGS.map((l) => l.code);
  const STORE_KEY = 'aion2mejora.lang';
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  const SKIP_SELECTOR = '[data-i18n-skip],script,style,noscript,textarea,code,pre';

  const prepared = {}; // code -> diccionario compilado
  const cache = new Map(); // code + sep + core -> traducción | null
  const origText = new WeakMap();
  const lastText = new WeakMap();
  const origAttr = new WeakMap();
  const lastAttr = new WeakMap();

  // Idioma del sistema → código soportado (es/en/pt/de/fr/ru). Mira la lista de idiomas preferidos
  // del sistema en orden (p. ej. «pt-BR» → pt; «en-GB» → en) y, si ninguno está soportado, usa
  // inglés salvo que el sistema esté en español.
  function detectSystemLang() {
    let list = [];
    try { list = [...(Array.isArray(navigator.languages) ? navigator.languages : []), navigator.language || '']; } catch {}
    for (const raw of list) {
      const base = String(raw || '').trim().toLowerCase().split(';')[0].split(/[-_]/)[0];
      if (base && CODES.includes(base)) return base;
    }
    const first = String(list.find(Boolean) || '').trim().toLowerCase();
    return first && !first.startsWith('es') ? 'en' : 'es';
  }
  // Solo la PRIMERA vez que se ejecuta (sin idioma guardado) se detecta el idioma del sistema y se
  // guarda como configuración. En arranques posteriores se usa siempre el guardado, aunque cambie
  // el idioma del sistema. El selector de la barra lateral actualiza y guarda la preferencia.
  let lang = 'es';
  try {
    const stored = localStorage.getItem(STORE_KEY);
    if (stored && CODES.includes(stored)) {
      lang = stored;
    } else {
      lang = detectSystemLang();
      try { localStorage.setItem(STORE_KEY, lang); } catch {}
    }
  } catch { lang = detectSystemLang(); }
  document.documentElement.lang = lang;

  let observer = null;
  let mute = false;
  let booted = false;
  let origTitle = null;

  // ------------------------------------------------------------------ diccionarios
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function applyCase(match, repl) {
    if (!repl) return repl;
    if (/^[A-ZÁÉÍÓÚÑ]/.test(match) && /^[a-záéíóúñ]/.test(repl)) return repl[0].toUpperCase() + repl.slice(1);
    return repl;
  }
  function bucketKey(s) {
    const ch = String(s)[0] || '';
    if (/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(ch)) return ch.toLowerCase();
    if (/[0-9+\-~]/.test(ch)) return '0';
    return '#';
  }
  function prepare(code) {
    if (prepared[code]) return prepared[code];
    const raw = window.A2I18N_LANGS && window.A2I18N_LANGS[code];
    if (!raw) return null;
    const exact = raw.exact || {};
    // glosario de recambio: frases más largas primero
    const phrasePairs = (raw.phrases || []).filter((p) => p && p[0]).sort((a, b) => b[0].length - a[0].length);
    const phraseMap = new Map();
    for (const [from, to] of phrasePairs) { const k = String(from).toLowerCase(); if (!phraseMap.has(k)) phraseMap.set(k, String(to)); }
    let phraseRe = null;
    if (phrasePairs.length) {
      try { phraseRe = new RegExp('(?<![\\p{L}\\p{N}])(' + phrasePairs.map((p) => escRe(p[0])).join('|') + ')(?![\\p{L}\\p{N}])', 'giu'); } catch { phraseRe = null; }
    }
    // patrones con marcadores {0}, {1}…
    const patIndex = new Map();
    for (const [srcTpl, dstTpl] of raw.patterns || []) {
      if (!srcTpl || !dstTpl) continue;
      const parts = String(srcTpl).split(/\{(\d+)\}/);
      let src = '', capMap = [];
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) src += escRe(parts[i]);
        else { capMap.push(Number(parts[i])); src += '([-+]?\\d[\\d.,]*)'; }
      }
      let re = null;
      try { re = new RegExp('^' + src + '$', 'u'); } catch { re = null; }
      if (!re) continue;
      const b = /^\{/.test(srcTpl) ? '0' : bucketKey(srcTpl);
      if (!patIndex.has(b)) patIndex.set(b, []);
      patIndex.get(b).push({ re, dst: String(dstTpl), capMap });
    }
    prepared[code] = { exact, phraseRe, phraseMap, patIndex };
    return prepared[code];
  }
  function ensureLoaded(code) {
    if (code === 'es') return Promise.resolve(true);
    if (window.A2I18N_LANGS && window.A2I18N_LANGS[code]) return Promise.resolve(!!prepare(code));
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = '/i18n/' + code + '.js';
      s.async = true;
      s.onload = () => resolve(!!prepare(code));
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }
  function translateCoreCore(core, code) {
    const d = prepared[code];
    if (!d) return null;
    const key = code + '\u0001' + core;
    if (cache.has(key)) return cache.get(key);
    let out = null;
    if (Object.prototype.hasOwnProperty.call(d.exact, core)) out = d.exact[core];
    if (out == null) {
      const list = d.patIndex.get(bucketKey(core));
      if (list) {
        for (const p of list) {
          const m = p.re.exec(core);
          if (m) {
            out = p.dst.replace(/\{(\d+)\}/g, (_, n) => {
              const idx = p.capMap.indexOf(Number(n));
              return idx >= 0 ? m[idx + 1] : '';
            });
            break;
          }
        }
      }
    }
    if (out == null && d.phraseRe) {
      const replaced = core.replace(d.phraseRe, (m) => { const t = d.phraseMap.get(m.toLowerCase()); return t == null ? m : applyCase(m, t); });
      if (replaced !== core) out = replaced;
    }
    cache.set(key, out == null ? null : out);
    return out == null ? null : out;
  }
  function translateCore(core, code) {
    if (!core || code === 'es') return null;
    let out = translateCoreCore(core, code);
    if (out == null && code !== 'en' && prepared.en) out = translateCoreCore(core, 'en');
    return out;
  }
  function translateRaw(raw) {
    if (!raw || lang === 'es') return raw;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
    const core = (m ? m[2] : raw).replace(/\s+/g, ' ');
    if (!core) return raw;
    const tr = translateCore(core, lang);
    if (tr == null) return raw;
    return (m ? m[1] : '') + tr + (m ? m[3] : '');
  }

  // ------------------------------------------------------------------ DOM
  function processText(node, force) {
    const raw = node.nodeValue;
    if (!raw || !raw.trim()) return;
    let src;
    if (force) { src = origText.has(node) ? origText.get(node) : raw; if (!origText.has(node)) origText.set(node, raw); }
    else if (origText.has(node) && lastText.get(node) === raw) src = origText.get(node);
    else { src = raw; origText.set(node, raw); }
    const out = translateRaw(src);
    lastText.set(node, out);
    if (out !== raw) { try { node.nodeValue = out; } catch {} }
  }
  function processAttr(el, attr, force) {
    const raw = el.getAttribute(attr);
    if (raw == null || !raw.trim()) return;
    let om = origAttr.get(el); if (!om) { om = {}; origAttr.set(el, om); }
    let lm = lastAttr.get(el); if (!lm) { lm = {}; lastAttr.set(el, lm); }
    let src;
    if (force && Object.prototype.hasOwnProperty.call(om, attr)) src = om[attr];
    else if (Object.prototype.hasOwnProperty.call(om, attr) && lm[attr] === raw) src = om[attr];
    else { src = raw; om[attr] = raw; }
    const out = translateRaw(src);
    lm[attr] = out;
    if (out !== raw) { try { el.setAttribute(attr, out); } catch {} }
  }
  function processTree(root, force) {
    if (!root) return;
    if (root.nodeType === 3) {
      const p = root.parentElement;
      if (p && p.closest(SKIP_SELECTOR)) return;
      processText(root, force); return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && root.closest && root.closest(SKIP_SELECTOR)) return;
    const textRoot = root;
    const w = document.createTreeWalker(textRoot, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let n; while ((n = w.nextNode())) processText(n, force);
    const els = [];
    if (root.nodeType === 1 && root.matches && root.matches('[title],[placeholder],[aria-label]')) els.push(root);
    if (root.querySelectorAll) for (const el of root.querySelectorAll('[title],[placeholder],[aria-label]')) els.push(el);
    for (const el of els) {
      if (el.closest(SKIP_SELECTOR)) continue;
      for (const a of ATTRS) if (el.hasAttribute(a)) processAttr(el, a, force);
    }
  }
  function updateTitle() {
    if (!document.title) return;
    if (origTitle == null) origTitle = document.title;
    const out = translateRaw(origTitle);
    if (out !== document.title) document.title = out;
  }
  function processDocument(force) {
    if (!document.body) return;
    mute = true;
    try { processTree(document.body, force); updateTitle(); } catch {}
    if (observer) { try { observer.takeRecords(); } catch {} }
    mute = false;
  }
  function onMutations(records) {
    if (mute || lang === 'es') return;
    const roots = new Set();
    for (const r of records) {
      if (r.type === 'childList') { for (const n of r.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) roots.add(n); }
      else if (r.type === 'characterData' || r.type === 'attributes') roots.add(r.target);
    }
    if (!roots.size) return;
    mute = true;
    try { for (const n of roots) { if (n.isConnected) processTree(n, false); } } catch {}
    try { updateTitle(); } catch {}
    if (observer) { try { observer.takeRecords(); } catch {} }
    mute = false;
  }
  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(onMutations);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  // ------------------------------------------------------------------ cambio de idioma
  let switching = null;
  function setLang(code) {
    if (!CODES.includes(code)) return Promise.resolve(lang);
    if (switching) { try { switching.then(() => {}); } catch {} }
    switching = (async () => {
      const ok = await ensureLoaded(code);
      if (!ok && code !== 'es') return lang;
      lang = code;
      try { localStorage.setItem(STORE_KEY, code); } catch {}
      document.documentElement.lang = code;
      await new Promise((r) => setTimeout(r, 0));
      if (code === 'es') {
        // restaurar los textos originales en español
        mute = true;
        try { processTree(document.body, true); updateTitle(); } catch {}
        if (observer) { try { observer.takeRecords(); } catch {} }
        mute = false;
      } else {
        startObserver();
        processDocument(true);
      }
      try { window.dispatchEvent(new CustomEvent('aion2-lang', { detail: { lang: code } })); } catch {}
      notifyMainLang(code);
      return lang;
    })();
    return switching;
  }
  window.addEventListener('storage', (e) => {
    if (e && e.key === STORE_KEY && e.newValue && e.newValue !== lang && CODES.includes(e.newValue)) setLang(e.newValue);
  });

  // confirm() nativo: traducir también su mensaje
  try {
    const nativeConfirm = window.confirm ? window.confirm.bind(window) : null;
    if (nativeConfirm) window.confirm = (msg) => nativeConfirm(translateRaw(String(msg == null ? '' : msg)));
  } catch {}

  const api = {
    languages: LANGS,
    get lang() { return lang; },
    setLang,
    translate: (text) => translateRaw(String(text == null ? '' : text)),
    t: (text) => translateRaw(String(text == null ? '' : text)),
    get ready() { return booted ? Promise.resolve(lang) : bootPromise; },
  };
  let bootPromise;
  function notifyMainLang(code) {
    try { if (window.desktopLive && typeof window.desktopLive.setUiLang === 'function') window.desktopLive.setUiLang(code); } catch {}
  }
  function boot() {
    if (booted) return;
    bootPromise = (async () => {
      if (lang !== 'es') {
        const ok = await ensureLoaded(lang);
        if (!ok) { lang = 'es'; document.documentElement.lang = 'es'; }
      }
      startObserver();
      if (lang !== 'es') processDocument(true);
      booted = true;
      notifyMainLang(lang);
    })();
  }
  window.A2I18n = api;
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot, { once: true });
  window.addEventListener('load', () => { if (!booted) boot(); }, { once: true });
})();
