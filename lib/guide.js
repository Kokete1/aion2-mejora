'use strict';
/**
 * Guía PvE de Kanonxo (Aion 2 Global, actualizada 17-dic-2026): datos estructurados
 * en data/guide-pve.json. La app la usa como referencia para:
 *  - marcar las líneas de alma recomendadas («Guía») por ranura,
 *  - topes de Accuracy/Crítico por raid,
 *  - BIS de Genus Insight (Global) por tablero y ranura,
 *  - notas de Arcanas, Daevanion y alas,
 *  - prioridades de estadísticas de daño (referencia en Fuentes y método).
 */
const path = require('path');
const { DATA_DIR, readJson } = require('./util');

const DATA = readJson(path.join(DATA_DIR, 'guide-pve.json'));

// ---------------------------------------------------------------- líneas de alma ideales
/** Lista ideal de una ranura de soulbind (weapon, helm, ring1…), o null. */
function soulIdeal(slotKey) {
  const s = DATA.soulBind && DATA.soulBind.slots && DATA.soulBind.slots[slotKey];
  if (!s) return null;
  const list = s.ideal || [];
  return {
    label: s.label || slotKey,
    list,
    ids: list.map((x) => x.id),
    filler: s.filler || null,
    note: s.note || '',
  };
}

/** Posición (0 = primera) de una estadística en la lista ideal de la ranura; -1 si no está. */
function soulRank(slotKey, statId) {
  const s = DATA.soulBind && DATA.soulBind.slots && DATA.soulBind.slots[slotKey];
  if (!s || !statId) return -1;
  return (s.ideal || []).findIndex((x) => x.id === statId);
}

/** ¿La línea de habilidad (activa/pasiva) es el «resto» aceptable de la ranura según la guía? */
function soulSkillFiller(slotKey, type) {
  const s = DATA.soulBind && DATA.soulBind.slots && DATA.soulBind.slots[slotKey];
  return !!(s && type && s.filler === type);
}

// ---------------------------------------------------------------- Genus (BIS Global)
function genusCommon() { return (DATA.genus && DATA.genus.common) || {}; }
function genusBoard(family) { return (DATA.genus && DATA.genus.boards && DATA.genus.boards[family]) || null; }

/**
 * Estadísticas BIS de la guía para una ranura (1..9) del tablero Genus de una familia.
 * Devuelve { ids, label, lowPriority } o null.
 */
function genusBis(family, slotNum) {
  const n = Number(slotNum);
  const common = genusCommon();
  const board = genusBoard(family);
  const labels = common.labels || {};
  if (n === 1 || n === 5) return { ids: common.slots15 || [], label: labels.slots15 || '', lowPriority: false };
  if (n === 2 || n === 8) return { ids: common.slots28 || [], label: labels.slots28 || '', lowPriority: (common.ignoreSlots || []).includes(n) };
  if (n === 3 || n === 6 || n === 9) return { ids: common.slots369 || [], label: labels.slots369 || '', lowPriority: false };
  if (!board) return null;
  if (n === 4) return { ids: board.slot4 || [], label: board.slot4Label || '', lowPriority: false };
  if (n === 7) return { ids: board.slot7 || [], label: board.slot7Label || '', lowPriority: false };
  return null;
}

// ---------------------------------------------------------------- datos para la interfaz
function raidCaps() { return DATA.raidCaps || { note: '', rows: [] }; }
function statPriority() { return DATA.statPriority || { tldrDamageGlobal: [], tldrAttack: [], notes: [] }; }
function meta() { return { source: DATA.source, sourceUrl: DATA.sourceUrl, author: DATA.author, docUpdated: DATA.docUpdated, fetchedAt: DATA.fetchedAt }; }

/** Datos que necesita la interfaz (se envían en /api/overview). */
function publicGuide() {
  return {
    meta: meta(),
    raidCaps: raidCaps(),
    statPriority: statPriority(),
    soulBind: {
      note: DATA.soulBind.note,
      slots: Object.fromEntries(Object.entries(DATA.soulBind.slots).map(([k, v]) => [k, { label: v.label, ids: v.ideal.map((x) => x.id), filler: v.filler || null, note: v.note || '' }])),
      bracelet: DATA.soulBind.bracelet || null,
      brooch: DATA.soulBind.brooch || null,
    },
    daevanion: DATA.daevanion || null,
    arcana: DATA.arcana || null,
    wings: DATA.wings || null,
    closet: DATA.closet || null,
  };
}

module.exports = { DATA, soulIdeal, soulRank, soulSkillFiller, genusCommon, genusBoard, genusBis, raidCaps, statPriority, meta, publicGuide };
