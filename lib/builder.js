'use strict';
/**
 * Construye (o reconstruye) la ficha completa de un personaje:
 * perfil oficial + equipo oficial + pasos de mejora con ΔCP estimado y coste esperado
 * (Kinah + materiales) + datos de todos los sistemas (Daevanion, títulos, alas, Genus…).
 * Sirve para personajes locales de Questlog y para cualquier personaje importado.
 */
const { fetchJson } = require('./util');
const ql = require('./questlog');
const nc = require('./nc');
const cp = require('./cp');
const costs = require('./costs');
const catalogs = require('./catalogs');
const costModel = require('./costModel');
const qlStats = require('./qlStats');
const soulbind = require('./soulbind');
const guide = require('./guide');

const CLASS_ALIASES = {
  gladiator: 'gladiator', templar: 'templar', assassin: 'assassin', ranger: 'ranger',
  sorcerer: 'sorcerer', spiritmaster: 'spiritmaster', elementalist: 'spiritmaster',
  cleric: 'cleric', chanter: 'chanter',
};

const ATTR_TOKENS = new Set(['STR', 'DEX', 'INT', 'CON', 'AGI', 'WIS', 'Justice', 'Freedom', 'Illusion', 'Life', 'Time', 'Destruction', 'Death', 'Wisdom', 'Destiny', 'Space']);
const ATTR_TYPE_TO_TOKEN = {
  STR: 'STR', DEX: 'DEX', INT: 'INT', CON: 'CON', AGI: 'AGI', WIS: 'WIS',
  Justice: 'Justice', Freedom: 'Freedom', Illusion: 'Illusion', Life: 'Life', Time: 'Time',
  Destruction: 'Destruction', Death: 'Death', Wisdom: 'Wisdom', Destiny: 'Destiny', Space: 'Space',
};

async function armorySearch(name, serverId) {
  try {
    const url = 'https://questlog.gg/aion-2/api/trpc/armory.search?input=' + encodeURIComponent(JSON.stringify({ query: name, serverId }));
    const res = await fetchJson(url, {}, 12000);
    const arr = res.json?.result?.data;
    if (Array.isArray(arr)) return arr.find(x => String(x.name).toLowerCase() === String(name).toLowerCase()) || arr[0] || null;
  } catch {}
  return null;
}

async function resolveCharacterId(name, serverId, region) {
  // Primero la API oficial de NC (sin depender de servicios de Questlog).
  try {
    const off = await nc.searchOfficial(name, serverId, region);
    const want = String(name).toLowerCase();
    const hit = off.find(x => x.cleanName.toLowerCase() === want) || off.find(x => String(x.name || '').toLowerCase() === want) || off[0];
    if (hit?.characterIdDecoded) return { characterId: hit.characterIdDecoded, armory: null };
  } catch {}
  const a = await armorySearch(name, serverId);
  if (a?.characterId) return { characterId: a.characterId, armory: a };
  throw new Error('No se ha encontrado el personaje en la API oficial: ' + name);
}

/**
 * Etiqueta de nivel de una pieza. El umbral de ampliación depende del grado:
 * Único/Legendario +15, Heroico/Épico +20 (datos oficiales maxEnchantLevel).
 */
function levelLabel(p, maxEnchant = 15) {
  const maxE = Number(maxEnchant) > 0 ? Number(maxEnchant) : 15;
  if (p <= maxE) return `+${p}`;
  return `+${maxE} · Ampliar ${p - maxE}`;
}

function formatStatValue(token, rawValue) {
  const isPct = cp.isPercentToken(token) || cp.isPercentKey(token);
  const v = cp.displayValue(token, rawValue);
  const rounded = Math.round(v * 100) / 100;
  return rounded.toLocaleString('es-ES') + (isPct ? '%' : '');
}

function statsDisplay(parsedStats) {
  return Object.entries(parsedStats || {})
    .filter(([, v]) => v)
    .map(([key, value]) => ({
      key, token: key, label: cp.labelForToken(key), percent: cp.isPercentToken(key) || cp.isPercentKey(key),
      value: Math.round(cp.displayValue(key, value) * 100) / 100, rawValue: value, text: formatStatValue(key, value),
    }));
}

function buildDiffText(diff) {
  return (diff || []).map(d => {
    const isPct = d.percent || cp.isPercentToken(d.key) || cp.isPercentKey(d.key);
    const num = Math.round(Number(d.delta) * 100) / 100;
    const val = (num > 0 ? '+' : '') + num.toLocaleString('es-ES') + (isPct ? '%' : '');
    return `${d.label} ${val}`;
  }).join(' · ');
}

function partsText(parts) {
  return (parts || []).map(p => {
    const isPct = p.percent || cp.isPercentToken(p.key) || String(p.key || '').includes('%');
    const val = (p.amount > 0 ? '+' : '') + (Math.round(p.amount * 100) / 100).toLocaleString('es-ES') + (isPct ? '%' : '');
    return `${p.label} ${val}`;
  }).join(' · ');
}

function slotLabelEs(slotPos, slotPosName) {
  const map = {
    1: 'Arma principal', 2: 'Escudo / arma secundaria', 3: 'Casco', 4: 'Hombreras', 5: 'Peto', 6: 'Grebas',
    7: 'Guantes', 8: 'Botas', 10: 'Collar', 11: 'Pendiente 1', 12: 'Pendiente 2', 13: 'Anillo 1', 14: 'Anillo 2',
    15: 'Pulsera 1', 16: 'Pulsera 2', 17: 'Cinturón', 19: 'Capa', 22: 'Amuleto', 23: 'Runa 1', 24: 'Runa 2',
    41: 'Arcana 1', 42: 'Arcana 2', 43: 'Arcana 3', 44: 'Arcana 4', 45: 'Arcana 5', 46: 'Arcana 6',
  };
  return map[slotPos] || slotPosName || `Ranura ${slotPos}`;
}

function fingerprintFromGearList(gear) {
  return (gear || []).map(g => `${g.slot}:${g.itemId}:${g.currentParam ?? g.enchant ?? 0}`).sort().join('|');
}

function fingerprintFromEquipment(equip) {
  const list = equip?.equipment?.equipmentList || [];
  return list.map(it => {
    const slot = Number(it.slotPos);
    const base = Number(it.enchantLevel ?? 0);
    const exc = Number(it.exceedLevel ?? 0);
    const total = it.enchantLevel !== undefined ? base + exc : Number(it.enchant ?? 0);
    return `${slot}:${Number(it.id)}:${total}`;
  }).sort().join('|');
}

/**
 * Desglose de las líneas posibles de la línea de alma adicional (Soul Add) y su CP.
 * Si la pieza está cubierta por la tabla de soulbind (IL ≥ 86 y ranura con tabla), el CP
 * y el % de cada línea salen de la tabla; si no (pulseras, IL < 86…), del modelo empírico.
 * La media es simple entre todas las líneas posibles (no se pondera por el %).
 */
function soulAddOptions(catItem, ctxOrCp, gearItem) {
  if (gearItem && catItem) {
    const tableOpt = soulbind.tableOptions(gearItem, catItem);
    if (tableOpt) return tableOpt;
  }
  const ss = catItem?.ss || [];
  const options = ss.map(([id, min, max]) => {
    const lo = Number(min) || 0, hi = Number(max) || 0;
    const avg = (lo + hi) / 2;
    const token = qlStats.tokenForQlId(id);
    const known = !!token && cp.isKnownToken(token);
    const r = qlStats.cpForQlStat(id, avg, ctxOrCp);
    const pct = cp.isPercentToken(token) || qlStats.isPercentQlId(id);
    const cpAvg = known ? Math.round(r.cp || 0) : 0;
    const fmtV = (v) => pct ? (Math.round((v / 100) * 100) / 100).toLocaleString('es-ES') + '%' : Math.round(v).toLocaleString('es-ES');
    return {
      id, token: known ? token : null, label: qlStats.statName(id), percent: pct,
      min: lo, max: hi, avg, minText: fmtV(lo), maxText: fmtV(hi),
      cpAvg, cpMax: cpAvg, givesCp: cpAvg > 0, chance: null, sheet: null, source: 'modelo',
      estimated: known ? cp.isEstimatedToken(token) : false,
      confidence: known ? cp.confidenceForToken(token) : null,
    };
  });
  const sorted = [...options].sort((a, b) => (Number(b.givesCp) - Number(a.givesCp)) || (b.cpAvg - a.cpAvg));
  const total = options.reduce((n, o) => n + o.cpAvg, 0);
  const withCp = sorted.filter(o => o.givesCp);
  return {
    options: sorted, avg: options.length ? Math.round(total / options.length) : 0,
    withCpCount: withCp.length, withoutCpCount: options.length - withCp.length, totalOptions: options.length,
    avgIfCp: withCp.length ? Math.round(withCp.reduce((n, o) => n + o.cpAvg, 0) / withCp.length) : 0,
    minCp: options.length ? Math.min(...options.map(o => o.cpAvg)) : 0,
    maxCp: options.length ? Math.max(...options.map(o => o.cpAvg)) : 0,
    best: withCp.slice(0, 3).map(o => ({ id: o.id, label: o.label, cpAvg: o.cpAvg, cpMax: o.cpMax, chance: o.chance ?? null })),
    source: 'modelo', tier: null,
  };
}

function estimateSoulAddCp(catItem, ctxOrCp, gearItem) {
  const ss = catItem?.ss || [];
  if (!ss.length) return null;
  return soulAddOptions(catItem, ctxOrCp, gearItem).avg;
}

/**
 * Analiza las líneas de vinculación (subStats) actuales de una pieza con la tabla de
 * soulbind: cada línea con CP de la tabla muestra su CP según la ranura y el tier de la
 * pieza (y el % de salir); las estadísticas que no están en la tabla no dan CP.
 * Si la pieza queda fuera de la tabla (IL < 86, pulseras…), se usa el modelo empírico
 * Global de atreia.app como respaldo. También recalcula las opciones de Soul Add.
 */
function analyzeSoulLines(gearItem, catItem, ctxOrCp) {
  const slotKey = soulbind.slotKeyForGear(gearItem, catItem);
  const tier = soulbind.tierForGear(gearItem, catItem);
  const tableCovered = !!(catItem && slotKey && tier);
  const lines = (gearItem?.subStats || []).map(s => {
    const statId = soulbind.normalizeStatKey(s.id) || String(s.id || '').toLowerCase();
    const token = qlStats.tokenForQlId(statId);
    const known = !!token && cp.isKnownToken(token);
    const rawStr = String(s.value ?? '').trim();
    const val = parseRawStatValue(token, rawStr);
    const pct = cp.isPercentToken(token) || rawStr.includes('%') || qlStats.isPercentQlId(statId);
    const numVal = parseFloat(rawStr.replace(/[^0-9+\-.,]/g, '').replace(/,/g, '.')) || 0;
    const valueText = rawStr ? (pct && !rawStr.includes('%') ? rawStr + '%' : rawStr) : '—';
    let cpRound = 0, source = 'sin-cp', reason = null, chance = null, rowSheet = null;
    if (tableCovered) {
      const row = soulbind.rowFor(slotKey, statId);
      if (row) {
        const rate = soulbind.rateAt(row, tier.index);
        cpRound = Math.max(0, Math.round(rate * val));
        chance = row.chance != null ? Number(row.chance) : null;
        rowSheet = row.sheet || null;
        source = cpRound > 0 ? 'tabla' : 'sin-cp';
        if (!cpRound) reason = 'CP 0 con esta tirada';
      } else {
        reason = 'No da CP en la tabla de soulbind';
      }
    } else {
      // Pieza fuera de la tabla (IL < 86 o ranura sin tabla, p. ej. pulseras): modelo empírico.
      const cpRaw = known ? cp.tokenCp(token, val, ctxOrCp, { split: false }) : 0;
      cpRound = Math.max(0, Math.round(cpRaw));
      if (cpRound > 0) source = 'modelo';
      reason = !known ? 'Sin CP en el modelo empírico (estadística no incluida)' : (cpRound > 0 ? null : 'Sin CP con tus totales actuales');
    }
    const idealRank = tableCovered ? guide.soulRank(slotKey, statId) : -1;
    const idealDef = idealRank >= 0 && guide.soulIdeal(slotKey) ? guide.soulIdeal(slotKey).list[idealRank] : null;
    return {
      id: s.id, statId, token: known ? token : null, label: qlStats.statName(statId), name: s.name || qlStats.statName(statId),
      value: rawStr, valueText, amount: pct && cp.isPercentToken(token) ? val / 100 : numVal, percent: pct,
      added: !!s.added, cp: cpRound, givesCp: cpRound > 0, source, chance, sheet: rowSheet,
      estimated: source === 'tabla' ? false : (known ? cp.isEstimatedToken(token) : false),
      confidence: known ? cp.confidenceForToken(token) : null,
      ideal: idealRank >= 0, idealRank: idealRank >= 0 ? idealRank : null, idealNote: idealDef && idealDef.note ? idealDef.note : null,
      reason,
    };
  });
  // Líneas de habilidad de la vinculación (subSkills de la API): activa +200 CP/nivel o pasiva +100 CP/nivel
  // según la ranura (tabla de soulbind). Son el «resto» que admite la guía en armaduras, accesorios y anillos.
  if (tableCovered) {
    const skRow = soulbind.skillFor(slotKey);
    const gIdeal = guide.soulIdeal(slotKey);
    for (const sk of gearItem?.subSkills || []) {
      const level = Math.max(1, Number(sk.level) || 1);
      const skName = String(sk.name || 'Habilidad').trim();
      const cpRound = skRow ? Math.max(0, Math.round((Number(skRow.cp) || 0) * level)) : 0;
      const chance = skRow && skRow.chance != null ? Number(skRow.chance) : null;
      const isFiller = !!(skRow && guide.soulSkillFiller(slotKey, skRow.type));
      lines.push({
        id: sk.id != null ? `skill:${sk.id}` : `skill:${skName}`, statId: skRow ? `skill_${skRow.type}` : null,
        token: null, label: skName, name: skName, value: `+${level}`, valueText: `+${level}`, amount: level, percent: false,
        added: !!sk.added, cp: cpRound, givesCp: cpRound > 0, source: cpRound > 0 ? 'tabla' : 'sin-cp', chance,
        sheet: skRow ? (skRow.type === 'active' ? 'Active Skills' : 'Passive Skills') : null,
        estimated: false, confidence: null, isSkill: true, skillType: skRow ? skRow.type : null, level, icon: sk.icon || null,
        ideal: isFiller, idealRank: isFiller && gIdeal ? gIdeal.list.length : null,
        idealNote: isFiller ? 'Relleno recomendado por la guía («el resto, habilidades»)' : null,
        reason: cpRound > 0 ? null : 'Sin CP en la tabla de soulbind',
      });
    }
  }
  const totalCp = Math.round(lines.reduce((n, l) => n + l.cp, 0));
  let soulAdd = gearItem?.soulAdd || null;
  const opt = soulAddOptions(catItem, ctxOrCp, gearItem);
  if (opt.options.length) {
    soulAdd = {
      ...(soulAdd || {}), estimatedCp: opt.avg, options: opt.options,
      withCpCount: opt.withCpCount, withoutCpCount: opt.withoutCpCount, totalOptions: opt.totalOptions,
      avgIfCp: opt.avgIfCp, minCp: opt.minCp, maxCp: opt.maxCp,
      best: opt.best || [], source: opt.source || 'modelo', tier: opt.tier || null,
    };
  } else if (soulAdd) {
    soulAdd = { ...soulAdd, source: tableCovered ? 'tabla' : (soulAdd.source || 'modelo'), tier: opt.tier || null };
  }
  const table = tableCovered
    ? { source: 'tabla', tier: soulbind.tierInfo(tier), slot: slotKey }
    : { source: 'modelo', tier: null, slot: slotKey || null };
  // Qué rolear (Sync/Reset): líneas no ideales frente a las ideales que faltan, con CP y % de la tabla.
  const reroll = tableCovered ? soulbind.rerollAdvice(slotKey, tier, catItem, lines, { soulBindRate: gearItem?.soulBindRate }) : null;
  return { lines, totalCp, cpLines: lines.filter(l => l.givesCp).length, totalLines: lines.length, soulAdd, table, source: table.source, reroll };
}

function diffQlStats(a, b) {
  const out = {};
  for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
    const d = (Number(b?.[k]) || 0) - (Number(a?.[k]) || 0);
    if (d) out[k] = d;
  }
  return out;
}

/** Parsea un valor de subStat/manastone ("9.6%", "+15") a unidades de juego. */
function parseRawStatValue(token, raw) {
  const s = String(raw ?? '').trim();
  const pct = s.includes('%');
  const n = parseFloat(s.replace(/[^0-9+\-.,]/g, '').replace(/,/g, '.')) || 0;
  if (pct) return n * 100;
  if (cp.isPercentToken(token) && Math.abs(n) < 100) return n * 100;
  return n;
}

/**
 * Contexto CP aproximado para personajes importados: suma equipo actual
 * (stats principales + líneas de alma + piedras de maná), atributos finales del
 * perfil (Might/Precision/Divinos), nodos Daevanion abiertos y títulos equipados.
 * Los atributos finales ya incluyen el equipo, así que no se vuelven a sumar.
 */
function aggregateTokens({ entries, statsSummary, daevanionOpen, titlesEquipped }) {
  const tokens = new Map();
  const add = (tok, val) => {
    if (!tok || !val || !cp.isKnownToken(tok) || ATTR_TOKENS.has(tok)) return;
    tokens.set(tok, (tokens.get(tok) || 0) + val);
  };
  // 1) atributos finales (Might, Precision, Destrucción, Vida…)
  for (const s of statsSummary || []) {
    const type = String(s.type || '');
    const tok = ATTR_TYPE_TO_TOKEN[type] || ATTR_TYPE_TO_TOKEN[type.charAt(0).toUpperCase() + type.slice(1)];
    if (!tok) continue;
    tokens.set(tok, (tokens.get(tok) || 0) + (Number(s.value) || 0));
  }
  // 2) equipo: stats principales actuales
  for (const e of entries || []) {
    const cur = e.cur;
    if (!cur) continue;
    const mainTokens = cp.parseOfficialMainStats(cur.mainStats);
    for (const [tok, val] of Object.entries(mainTokens)) add(tok, val);
    for (const s of cur.subStats || []) {
      const tok = cp.isKnownToken(s.id) ? s.id : qlStats.tokenForQlId(s.id);
      add(tok, parseRawStatValue(tok, s.value));
    }
    for (const m of cur.magicStoneStat || []) {
      const tok = cp.isKnownToken(m.id) ? m.id : qlStats.tokenForQlId(m.id);
      add(tok, parseRawStatValue(tok, m.value));
    }
  }
  // 3) Daevanion: nodos de estadística abiertos
  try {
    const dcat = catalogs.daevanion();
    const byBoard = new Map();
    for (const n of dcat.nodes || []) {
      const k = String(n.boardId);
      if (!byBoard.has(k)) byBoard.set(k, new Map());
      byBoard.get(k).set(String(n.id), n);
    }
    for (const [bid, ids] of Object.entries(daevanionOpen || {})) {
      const boardNodes = byBoard.get(String(bid));
      if (!boardNodes) continue;
      for (const id of ids || []) {
        const n = boardNodes.get(String(id));
        if (!n) continue;
        for (const ef of n.effect || []) {
          if (ef.t !== 'stat' || !ef.s) continue;
          const tok = cp.isKnownToken(ef.s) ? ef.s : qlStats.tokenForQlId(ef.s);
          add(tok, Number(ef.v) || 0);
        }
      }
    }
  } catch {}
  // 4) títulos equipados
  try {
    const tmap = new Map((catalogs.titles() || []).map(t => [String(t.id), t]));
    for (const tid of titlesEquipped || []) {
      const t = tmap.get(String(tid));
      if (!t) continue;
      for (const [qid, val] of Object.entries(t.eq || {})) {
        const tok = cp.isKnownToken(qid) ? qid : qlStats.tokenForQlId(qid);
        add(tok, Number(val) || 0);
      }
    }
  } catch {}
  return tokens;
}

/**
 * @param {Object} opts
 * @param {string} opts.key        clave única (ej. "nc:1304:Nombre")
 * @param {string} opts.name
 * @param {number} opts.serverId
 * @param {string} [opts.region]   eu|nae|naw|as|la
 * @param {string} [opts.characterId] base64 de NC (si falta se busca)
 * @param {'local'|'custom'} [opts.mode]
 * @param {Function} [opts.onProgress]
 */
async function buildCharacter(opts) {
  const { key, serverId, mode = 'local' } = opts;
  const region = nc.REGIONS_SUPPORTED.includes(opts.region) ? opts.region : 'eu';
  const report = (p) => { try { opts.onProgress && opts.onProgress(p); } catch {} };

  let characterId = opts.characterId;
  if (!characterId) {
    report({ stage: 'resolve', message: 'Buscando personaje…' });
    const r = await resolveCharacterId(opts.name, serverId, region);
    characterId = r.characterId;
  }

  const localList = mode === 'local' ? ql.loadCharacters() : [];
  const local = mode === 'local'
    ? (localList.find(c => c.key === key) || localList.find(c => Number(c.serverId) === Number(serverId) && c.name.toLowerCase() === String(opts.name).toLowerCase()))
    : null;
  const q = local?.raw || {};

  report({ stage: 'profile', message: 'Leyendo perfil oficial…', done: 0, total: 1 });
  let prof = null;
  try { prof = await nc.getProfile(serverId, characterId, region); } catch (e) {
    if (mode === 'custom') throw new Error('No se pudo leer el perfil oficial: ' + e.message);
  }

  report({ stage: 'equipment', message: 'Leyendo equipo oficial…', done: 0, total: 1 });
  let equip = null;
  try { equip = await nc.getEquipment(serverId, characterId, region); } catch (e) {
    if (mode === 'custom') throw new Error('No se pudo leer el equipo oficial: ' + e.message);
  }

  const profile = prof?.profile || {};
  const statList = prof?.stat?.statList || [];
  const itemLevelStat = statList.find(s => s.type === 'ItemLevel' || /item.?level/i.test(s.name || ''));
  const armory = await armorySearch(profile.characterName || opts.name, serverId).catch(() => null);
  const combatPower = Number(profile.combatPower || armory?.combatPower || q.combatPower || 0);
  const itemLevel = Number(itemLevelStat?.value || armory?.itemLevel || q.gearScore || 0);
  const gearScore = Number(q.gearScore || armory?.itemLevel || itemLevel);
  const className = profile.className || q.class || '—';
  const classId = q.class || CLASS_ALIASES[String(className).toLowerCase()] || String(className).toLowerCase();
  const name = profile.characterName || armory?.name || opts.name;

  const daevanionBoards = (prof?.daevanion?.boardList || []).map(b => ({
    id: b.id, name: b.name, openNodes: b.openNodeCount, totalNodes: b.totalNodeCount, openPercent: b.openPercent, icon: b.icon,
  }));

  // --- Daevanion: nodos abiertos por tablero (antes del contexto CP) ---
  report({ stage: 'daevanion', message: 'Leyendo Daevanion…' });
  const daevanionOpen = {};
  if (Array.isArray(q.daevanion) && q.daevanion.length) {
    for (const b of q.daevanion) daevanionOpen[String(b.board)] = (b.nodes || []).map(String);
  } else if (mode === 'custom') {
    const boards = (prof?.daevanion?.boardList || []).slice(0, 10);
    for (const b of boards) {
      try {
        const d = await nc.getDaevanionDetail(serverId, characterId, b.id, region);
        daevanionOpen[String(b.id)] = (d.nodeList || []).filter(n => n.open).map(n => String(n.nodeId));
      } catch {}
    }
  }
  const titlesEquipped = mode === 'local' ? (q.titles || []) : ((prof?.title?.titleList || []).map(t => Number(t.id)));

  // --- Equipo: 1ª pasada, detalle actual de cada pieza ---
  const qGearBySlot = new Map();
  for (const g of q.gear || []) qGearBySlot.set(Number(g.slot), g);

  const officialList = equip?.equipment?.equipmentList || [];
  if (!officialList.length && !(q.gear || []).length) throw new Error('El personaje no tiene equipo público que analizar.');
  const gearList = officialList.length ? officialList : (q.gear || []).map(g => ({ slotPos: g.slot, id: g.item, enchantLevel: g.enchant, exceedLevel: g.surpass, name: null }));
  const totalItems = gearList.length;

  const entries = [];
  for (const off of gearList) {
    const slotPos = Number(off.slotPos ?? off.slot);
    const itemId = Number(off.id ?? off.item);
    const qg = qGearBySlot.get(slotPos) || {};
    let baseEnch = Number(off.enchantLevel ?? qg.enchant ?? 0);
    let exceed = Number(off.exceedLevel ?? 0);
    let L;
    if (off.enchantLevel !== undefined) {
      L = baseEnch + exceed;
    } else {
      L = Number(qg.enchant ?? (baseEnch + exceed));
      const fallbackMaxEnchant = 15;
      exceed = Math.max(0, L - fallbackMaxEnchant);
      baseEnch = Math.min(fallbackMaxEnchant, L);
    }
    let cur = null;
    try {
      // El nivel equipado se lee siempre de la API (sin caché): las piedras de maná, las líneas de
      // alma y la tasa de vinculación pueden cambiar sin que cambie el nivel de mejora de la pieza.
      cur = await nc.getItemDetail(serverId, characterId, itemId, slotPos, L, { region, useCache: false });
    } catch (e) {
      // Sin detalle oficial de esta pieza: se omite del análisis (como antes).
    }
    entries.push({ off, slotPos, itemId, qg, baseEnch, exceed, L, cur });
  }

  // --- Contexto CP del personaje ---
  // Local con Questlog: lista de stats real del juego (exacta, como atreia).
  // Importado: reconstrucción desde equipo + atributos finales + Daevanion + títulos.
  let cpContext;
  if (Array.isArray(local?.raw?.stats) && local.raw.stats.length) {
    cpContext = cp.contextFromRawStats(local.raw.stats, { itemLevel, className, totalCp: combatPower, source: 'frame' });
  } else {
    const tokens = aggregateTokens({ entries, statsSummary: statList, daevanionOpen, titlesEquipped });
    cpContext = cp.contextFromTokens(tokens, { mode: 'aggregate', itemLevel, className, totalCp: combatPower, source: 'equipo+sistemas' });
  }

  // --- Equipo: 2ª pasada, pasos de mejora con ΔCP y coste ---
  const gearOut = [];
  let processed = 0;
  for (const e of entries) {
    report({ stage: 'gear', done: processed, total: totalItems, current: e.off.name || e.qg.item || e.itemId, message: `Analizando pieza ${processed + 1}/${totalItems}…` });
    if (!e.cur) { processed++; continue; }
    const { off, slotPos, itemId, qg, cur } = e;
    const catEn = cur.categoryName || null;
    const catKo = nc.categoryKo(catEn);
    const grade = cur.grade || null;
    const gradeKo = nc.gradeKo(grade);
    const rawMaxEnchant = Number(cur.maxEnchantLevel ?? 0);
    const maxEnchant = rawMaxEnchant > 0 ? rawMaxEnchant : 15;
    const maxExceed = Number(cur.maxExceedEnchantLevel ?? 0);
    const maxParam = Math.max(e.L, maxEnchant + maxExceed);
    const curStats = cp.parseOfficialMainStats(cur.mainStats);
    const catItem = catalogs.equipmentItem(itemId);

    const steps = [];
    let ilOffset = 0;
    for (let p = e.L + 1; p <= maxParam; p++) {
      let nxt;
      try {
        nxt = await nc.getItemDetail(serverId, characterId, itemId, slotPos, p, { region });
      } catch (err) {
        // Algunos niveles por encima del máximo real pueden devolver 404: probar el siguiente.
        continue;
      }
      const nxtStats = cp.parseOfficialMainStats(nxt.mainStats);
      const cmp = cp.compareStats(curStats, nxtStats, cpContext);
      const ilDelta = Math.max(0, Number(nxt.levelValue || 0) - Number(cur.levelValue || 0));
      const isAmplify = p > maxEnchant;
      if (!cmp.diff.length && !(ilDelta > 0)) {
        if (isAmplify) break;
        continue;
      }
      const kind = isAmplify ? 'amplify' : 'enhance';
      // 1) Coste exacto del catálogo de Questlog (Kinah + materiales)
      let cost = costModel.catalogStepCost(itemId, kind, p - 1, maxEnchant);
      // 2) Fallback a la calculadora de Atool si el objeto no está en el catálogo
      if (!cost) {
        if (kind === 'enhance') cost = await costs.enhanceStepCost({ categoryKo: catKo, gradeKo, equipmentLevel: Number(cur.level ?? 0), from: p - 1, to: p });
        else cost = await costs.breakthroughStepCost({ categoryKo: catKo, gradeKo, fromExceed: Math.max(0, p - 1 - maxEnchant), toExceed: p - maxEnchant });
      }
      // 3) El nivel de objeto sube el factor Scale de todas las estadísticas del personaje
      let scaleCp = 0;
      const diff = [...cmp.diff];
      if (ilDelta > 0) {
        scaleCp = cp.scaleDeltaCp(cpContext, itemLevel + ilOffset, itemLevel + ilOffset + ilDelta);
        if (Math.round(scaleCp) !== 0) {
          diff.push({
            key: '__itemlevel', label: 'Nivel de objeto', percent: false, isItemLevel: true,
            from: itemLevel + ilOffset, to: itemLevel + ilOffset + ilDelta, delta: ilDelta,
            cp: Math.round(scaleCp), estimated: false,
          });
        }
        ilOffset += ilDelta;
      }
      const cpDelta = Math.round(cmp.cp + scaleCp);
      const costKinah = cost.supported ? cost.kinah : null;
      steps.push({
        fromParam: p - 1, toParam: p, fromLabel: levelLabel(p - 1, maxEnchant), toLabel: levelLabel(p, maxEnchant),
        kind, amplifyLevel: kind === 'amplify' ? p - maxEnchant : null,
        cpDelta, cpDiff: diff, diffText: buildDiffText(diff),
        itemLevelDelta: ilDelta,
        cost,
        kinahPerCP: costKinah && cpDelta > 0 ? Math.round(costKinah / cpDelta) : null,
        cpPerMillion: costKinah && cpDelta > 0 ? Math.round((cpDelta / costKinah) * 1000000) : null,
      });
    }

    // --- Ampliación de potencial PvP (Puntos de Abismo + piedra de potencial) ---
    const pvpSteps = [];
    const spArr = catItem?.sp || [];
    const curSurpass = Number(qg.surpass ?? 0);
    if (spArr.length > 1) {
      for (let s = curSurpass; s < spArr.length - 1; s++) {
        const entry = spArr.find(x => x.l === s);
        const next = spArr.find(x => x.l === s + 1);
        if (!entry || !(entry.p > 0) || !next) break;
        const diffMap = diffQlStats(entry.st || {}, next.st || {});
        const cmp = qlStats.cpForQlStats(diffMap, cpContext);
        const cost = costModel.buildCostFromEntry(entry, { kind: 'surpass', currency: 'abyss' });
        pvpSteps.push({
          fromParam: s, toParam: s + 1, kind: 'surpass',
          fromLabel: `Potencial ${s}`, toLabel: `Potencial ${s + 1}`,
          cpDelta: cmp.cp, cpDiff: cmp.parts, diffText: partsText(cmp.parts),
          cost, estimated: true,
        });
      }
    }

    // --- Líneas de vinculación (alma) y línea adicional (Soul Add) ---
    const addedSubs = (cur.subStats || []).filter(s => s.added).length;
    const baseSoulAdd = catItem?.sa ? {
      alreadyAdded: addedSubs > 0,
      addedCount: addedSubs,
      cost: costModel.catalogSoulAddCost(itemId),
    } : null;
    const soul = analyzeSoulLines({
      slot: slotPos, slotLabel: slotLabelEs(slotPos, off.slotPosName), itemId,
      currentParam: e.L, exceed: e.exceed, subStats: cur.subStats, subSkills: cur.subSkills || [],
      soulBindRate: cur.soulBindRate != null ? Number(cur.soulBindRate) : null, soulAdd: baseSoulAdd,
    }, catItem, cpContext);
    const soulAdd = soul.soulAdd;

    gearOut.push({
      slot: slotPos, slotName: cur.slotPosName || off.slotPosName || '',
      slotLabel: slotLabelEs(slotPos, off.slotPosName),
      itemId, name: cur.name || off.name || `#${itemId}`, icon: cur.icon || off.icon || null,
      grade, gradeEs: nc.gradeEs(grade), gradeKo,
      categoryName: catEn, categoryEs: nc.categoryEs(catEn), categoryKo: catKo,
      baseLevel: Number(cur.level ?? 0), baseEnchant: e.baseEnch, exceed: e.exceed,
      currentParam: e.L, currentLabel: levelLabel(e.L, maxEnchant), maxParam, maxExceed, maxEnchant,
      enchantable: !!cur.enchantable, surpassable: !!cur.surpassable, tradable: !!cur.tradable,
      magicStoneSlotCount: cur.magicStoneSlotCount ?? 0, godStoneSlotCount: cur.godStoneSlotCount ?? 0,
      itemLevelPiece: qg.itemLevel ?? null,
      stats: statsDisplay(curStats), statsParsed: curStats,
      manastones: (qg.manastones || []).length,
      hasGodstone: !!(qg.godstones && qg.godstones.length),
      souls: (qg.soulStats || []).map(s => ({ stat: s.stat, value: s.value })),
      steps,
      pvpSteps,
      surpassLevel: curSurpass,
      maxSurpass: Math.max(curSurpass, ...spArr.filter(x => x.p > 0).map(x => x.l + 1), 0),
      soulAdd,
      subStats: (cur.subStats || []).map(s => ({ id: s.id, name: s.name, value: s.value, added: !!s.added })),
      soulLines: soul.lines, soulCp: soul.totalCp, soulCpLines: soul.cpLines, soulLinesCount: soul.totalLines, soulTable: soul.table,
      soulReroll: soul.reroll || null, soulBindRate: cur.soulBindRate != null ? Number(cur.soulBindRate) : null,
      subSkills: (cur.subSkills || []).map(sk => ({ id: sk.id, name: sk.name, level: sk.level, added: !!sk.added, icon: sk.icon || null })),
      manastoneStats: (cur.magicStoneStat || []).map(m => ({ id: m.id, name: m.name, value: m.value, grade: m.grade, slotPos: m.slotPos, icon: m.icon })),
      godstoneStats: (cur.godStoneStat || []).map(g => ({ name: g.name, desc: g.desc, grade: g.grade, icon: g.icon })),
      itemTier: catItem?.t || null,
      subCategory: catItem?.sc || null,
    });
    processed++;
  }
  if (!gearOut.length) throw new Error('No se pudo analizar ninguna pieza del equipo.');
  report({ stage: 'costs', message: 'Guardando resultados…', done: totalItems, total: totalItems });

  // --- Habilidades ---
  let skills = [];
  if (Array.isArray(q.skills) && q.skills.length) {
    skills = q.skills.map(s => ({ skill: Number(s.skill), level: s.level, equipped: !!s.equipped, specializations: s.specializations || [] }));
  } else {
    skills = ((equip?.skill?.skillList) || []).map(s => ({ skill: Number(s.id), name: s.name, level: s.skillLevel, needLevel: s.needLevel, equipped: !!s.equip, category: s.category, icon: s.icon, specializations: [] }));
  }

  const fingerprint = fingerprintFromGearList(gearOut);
  const result = {
    key, name, serverId: Number(serverId), region, source: mode,
    serverName: profile.serverName || '—',
    raceName: profile.raceName || (q.race === 'dark' ? 'Asmodian' : 'Elyos'),
    className, classId,
    level: profile.characterLevel || q.level || 45,
    ncCharacterId: characterId,
    profileImage: profile.profileImage || null,
    legion: q.legion || (profile.regionName && !/^(Elyos|Asmodian)$/i.test(profile.regionName) ? profile.regionName : '—'),
    titleName: profile.titleName || null,
    titleGrade: profile.titleGrade || null,
    combatPower, itemLevel, gearScore,
    cpSource: profile.combatPower ? 'nc' : (q.combatPower ? 'questlog' : 'none'),
    updatedAt: q.updatedAt || Date.now(),
    daevanionBoards,
    ownedTitles: prof?.title?.ownedCount ?? (Array.isArray(q.ownedTitles) ? q.ownedTitles.length : null),
    daevanionOpenNodeCount: daevanionBoards.reduce((n, b) => n + (b.openNodes || 0), 0),
    statsSummary: statList.slice(0, 18).map(s => ({ name: s.name, type: s.type, value: s.value })),
    gear: gearOut,
    cpContext,
    currencies: mode === 'local' ? ql.getCurrencies(key) : [],
    checklist: mode === 'local' ? (() => { try { return ql.loadChecklist(key); } catch { return []; } })() : [],
    // --- datos de sistemas para lib/systems.js ---
    daevanionOpen,
    titlesEquipped,
    ownedTitlesIds: mode === 'local' ? (q.ownedTitles || null) : null,
    ownedTitlesCount: prof?.title?.ownedCount ?? (Array.isArray(q.ownedTitles) ? q.ownedTitles.length : null),
    totalTitlesCount: prof?.title?.totalCount ?? null,
    wingsOwned: mode === 'local' ? (q.wings || []) : [],
    equippedWingId: mode === 'local' ? (q.equippedWing || null) : null,
    genus: mode === 'local' ? (q.genus || []) : [],
    petsOwned: mode === 'local' ? (q.pets || []) : [],
    pantheon: mode === 'local' ? (q.pantheon || []) : [],
    monoliths: mode === 'local' ? (q.monoliths || []) : [],
    skinsUnique: mode === 'local' ? (q.skins || []).length : 0,
    skinsCount: mode === 'local' ? (q.skins || []).reduce((n, s) => n + (s.count || 0), 0) : 0,
    abyss: mode === 'local' ? (q.abyssSeason || null) : null,
    skills,
    buildMeta: {
      builtAt: Date.now(),
      cpModel: `atreia.app CP model (${cpContext.source === 'frame' ? 'stats reales Questlog' : 'equipo+sistemas estimado'}) + Questlog catalog`,
      costModel: 'questlog-catalog', fingerprint,
    },
  };
  return result;
}

module.exports = {
  buildCharacter, fingerprintFromGearList, fingerprintFromEquipment, levelLabel, slotLabelEs, resolveCharacterId,
  armorySearch, estimateSoulAddCp, soulAddOptions, analyzeSoulLines, aggregateTokens, parseRawStatValue,
};
