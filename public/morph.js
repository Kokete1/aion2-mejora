/* Aion 2 Planner — actualización de DOM en sitio (morph).
 * Sustituye el patrón `el.innerHTML = html` (que destruye y recrea todos los nodos, reinicia
 * animaciones/transiciones y recarga imágenes) por un parcheo mínimo: solo cambia los textos,
 * atributos y nodos que realmente difieren. Así los refrescos en vivo (varias veces por segundo)
 * no hacen parpadear la interfaz. */
(() => {
  'use strict';
  const KEY_ATTRS = ['id', 'data-key', 'data-slot', 'data-view'];
  const TRANSLATED_ATTRS = ['title', 'placeholder', 'aria-label'];

  // Con el traductor activo (i18n), si el nodo ya muestra la traducción del nuevo texto fuente no
  // se toca: así no se revierte al español para volver a traducirlo en cada parcheo.
  function i18nSame(raw, current) {
    try {
      const i = window.A2I18n;
      if (!i || i.lang === 'es' || typeof i.translate !== 'function') return false;
      return i.translate(String(raw)) === current;
    } catch { return false; }
  }

  function sameKind(a, b) {
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType !== 1) return true; // texto / comentario
    if (a.tagName !== b.tagName) return false;
    for (let i = 0; i < KEY_ATTRS.length; i++) {
      const k = KEY_ATTRS[i];
      if ((a.getAttribute(k) || '') !== (b.getAttribute(k) || '')) return false;
    }
    return true;
  }

  function syncAttrs(from, to) {
    const fa = from.attributes, ta = to.attributes;
    for (let i = fa.length - 1; i >= 0; i--) {
      const name = fa[i].name;
      if (!to.hasAttribute(name)) from.removeAttribute(name);
    }
    for (let i = 0; i < ta.length; i++) {
      const name = ta[i].name, val = ta[i].value;
      const cur = from.getAttribute(name);
      if (cur === val) continue;
      if (cur != null && TRANSLATED_ATTRS.indexOf(name) >= 0 && i18nSame(val, cur)) continue;
      from.setAttribute(name, val);
    }
  }

  function syncForm(from, to) {
    const tag = from.tagName;
    if (tag === 'SELECT') {
      if (from.value !== to.value) from.value = to.value;
    } else if (tag === 'INPUT') {
      const type = String(from.type || '').toLowerCase();
      if (type === 'checkbox' || type === 'radio') {
        const c = to.hasAttribute('checked');
        if (from.checked !== c) from.checked = c;
      } else if (document.activeElement !== from) {
        if (from.value !== to.value) from.value = to.value;
      }
    } else if (tag === 'TEXTAREA') {
      if (document.activeElement !== from && from.value !== to.value) from.value = to.value;
    }
  }

  function morphChildren(from, toParent) {
    const toNodes = toParent.childNodes;
    let cur = from.firstChild;
    for (let i = 0; i < toNodes.length; i++) {
      const to = toNodes[i];
      if (!cur) { from.appendChild(to.cloneNode(true)); continue; }
      if (sameKind(cur, to)) {
        const next = cur.nextSibling;
        if (cur.nodeType === 1) {
          syncAttrs(cur, to);
          morphChildren(cur, to);
          syncForm(cur, to);
        } else if ((cur.nodeType === 3 || cur.nodeType === 8) && cur.nodeValue !== to.nodeValue) {
          if (!(cur.nodeType === 3 && i18nSame(to.nodeValue, cur.nodeValue))) cur.nodeValue = to.nodeValue;
        }
        cur = next;
      } else {
        const repl = to.cloneNode(true);
        from.replaceChild(repl, cur);
        cur = repl.nextSibling;
      }
    }
    while (cur) {
      const next = cur.nextSibling;
      from.removeChild(cur);
      cur = next;
    }
  }

  window.a2Morph = function (root, html) {
    if (!root) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = html == null ? '' : String(html);
    morphChildren(root, tpl.content);
  };
})();
