'use strict';
/**
 * Análisis de TODOS los sistemas de progresión del personaje:
 * equipo (materiales incluidos), piedras de maná y sagradas, arcanas, Daevanion,
 * títulos, alas, mascotas + Genus Insight, Habilidades/Estigmas, Panteón, monolitos,
 * Colección de apariencias, líneas de alma (Soul Add) y potencial PvP de Abismo.
 */
const catalogs = require('./catalogs');
const qlStats = require('./qlStats');
const cp = require('./cp');
const ql = require('./questlog');
const costModel = require('./costModel');
const builder = require('./builder');
const guide = require('./guide');

const PLAYNC_ICON_BASE = 'https://assets.playnccdn.com/static-aion2-gamedata/resources/';
const catalogIconUrl = (ic) => (ic ? PLAYNC_ICON_BASE + ic : null);
const GRADE_NAMES = { 11: 'Común', 21: 'Raro', 31: 'Legendario', 41: 'Único', 51: 'Épico', 61: 'Mítico', 71: 'Especial' };
const gradeName = (g) => GRADE_NAMES[g] || (g ? 'G' + g : '—');
const GRADE_CLASS = { 11: 'Common', 21: 'Rare', 31: 'Legend', 41: 'Unique', 51: 'Epic', 61: 'Mythic', 71: 'Special' };
const gradeClassOf = (g) => GRADE_CLASS[g] || (typeof g === 'string' && /^(Common|Rare|Legend|Unique|Epic|Mythic|Special)$/i.test(g) ? g[0].toUpperCase() + g.slice(1).toLowerCase() : null);
const GRADE_AP = { 11: 'a', 21: 'b', 31: 'c', 41: 'd', 51: 'e', 61: 'f', 71: 'g' };

const OFFICIAL_TO_QL = {
  WeaponFixingDamage: 'weaponfixingdamage', ArmorDefense: 'armordefense', HPMax: 'hpmax', MPMax: 'mpmax',
  CriticalResist: 'criticalresist', Critical: 'critical', Block: 'block', Accuracy: 'accuracy', WeaponAccuracy: 'accuracy',
  Evasion: 'evasion', CombatSpeed: 'combatspeed', AmplifyAllDamage: 'amplifyalldamage', AmplifyWeaponDamage: 'amplifyweapondamage',
  PvEAmplifyDamage: 'pveamplifydamage', PvPAmplifyDamage: 'pvpamplifydamage', PvPAddDamage: 'pvpadddamage', PvPDamageDefense: 'pvpdamagedefense',
  AddDamage: 'adddamage', Defense: 'armordefense', HP: 'hpmax', MP: 'mpmax',
};
function normalizeOfficialStatId(id) {
  if (!id) return '';
  if (OFFICIAL_TO_QL[id]) return OFFICIAL_TO_QL[id];
  return id[0].toLowerCase() + id.slice(1);
}
function parseMagicValue(v) {
  const s = String(v ?? '').trim();
  const pct = s.includes('%');
  const num = parseFloat(s.replace(/[^0-9.\-]/g, ''));
  return { num: Number.isFinite(num) ? num : 0, pct };
}
function partText(parts, sep = ' · ') {
  return (parts || []).map(p => {
    const isPct = p.percent || cp.isPercentToken(p.key) || String(p.key || '').includes('%');
    const amt = Math.abs(p.amount) >= 1 ? Math.round(p.amount * 100) / 100 : Math.round(p.amount * 1000) / 1000;
    return `${p.label} ${p.amount > 0 ? '+' : ''}${String(amt).replace('.', ',')}${isPct ? '%' : ''}`;
  }).join(sep);
}
function priceOf(priceMap, id) {
  const p = priceMap ? priceMap.get(Number(id)) : null;
  return p ? Number(p.price) : null;
}
function localContext(char, priceMap) {
  const local = char.source !== 'custom' && !String(char.key || '').startsWith('nc:');
  let inventory = new Map(), inventoryKnown = false;
  if (local) { try { inventory = ql.getInventory(char.key); inventoryKnown = true; } catch {} }
  return { priceMap: priceMap || null, inventory, inventoryKnown, local };
}

// ---------------------------------------------------------------- piedras de maná y sagradas
function manastoneSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const eqCat = catalogs.equipment();
  const sockets = [];
  const emptyByPiece = [];
  let currentCp = 0, maxCp = 0, emptySlots = 0, totalSlots = 0;
  let bestStonePerStat = null; // mejor CP de una piedra de maná grado máximo
  const bestByStat = new Map();
  for (const it of Object.values(eqCat)) {
    if (!it.mg) continue;
    for (const [sid, arr] of it.mg) {
      for (const [g, v] of arr) {
        const cur = bestByStat.get(sid);
        if (!cur || v > cur.v || (v === cur.v && g > cur.g)) bestByStat.set(sid, { v, g });
      }
    }
  }
  for (const [sid, best] of bestByStat) {
    const r = qlStats.cpForQlStat(sid, best.v, CP);
    if (r.cp > 0 && (!bestStonePerStat || r.cp > bestStonePerStat.cp)) bestStonePerStat = { statId: sid, name: qlStats.statName(sid), cp: r.cp, value: best.v, grade: best.g };
  }

  for (const gear of char.gear || []) {
    if (!gear.magicStoneSlotCount) continue;
    totalSlots += gear.magicStoneSlotCount;
    const curList = gear.manastoneStats || [];
    const filled = curList.length;
    const emptyHere = Math.max(0, gear.magicStoneSlotCount - filled);
    emptySlots += emptyHere;
    if (emptyHere > 0) emptyByPiece.push({ slot: gear.slot, slotLabel: gear.slotLabel, item: gear.name, empty: emptyHere, slots: gear.magicStoneSlotCount, filled });
    for (const m of curList) {
      const qlId = normalizeOfficialStatId(m.id);
      const p = parseMagicValue(m.value);
      const raw = p.pct ? p.num * 100 : p.num;
      const cur = qlStats.cpForQlStat(qlId, raw, CP);
      let best = null;
      // buscar mejor valor del mismo stat entre todas las piedras del catálogo
      let sidMatch = qlId;
      if (!bestByStat.has(sidMatch)) {
        if (qlId === 'fixingdamage') sidMatch = 'weaponfixingdamage';
        else if (qlId === 'weaponfixingdamage') sidMatch = 'weaponfixingdamage';
        else if (qlId === 'weaponaccuracy') sidMatch = 'accuracy';
      }
      best = bestByStat.get(sidMatch) || null;
      let bestCp = cur.cp, bestValue = null, bestGrade = null;
      if (best) {
        const r = qlStats.cpForQlStat(sidMatch, best.v, CP);
        if (r.cp > bestCp) { bestCp = r.cp; bestValue = best.v; bestGrade = best.g; }
      }
      currentCp += cur.cp; maxCp += bestCp;
      sockets.push({
        slot: gear.slot, slotLabel: gear.slotLabel, item: gear.name, statId: qlId, name: m.name || qlStats.statName(qlId),
        value: m.value, grade: m.grade, gradeName: m.grade, cp: cur.cp,
        bestValueText: bestValue != null ? (qlStats.isPercentQlId(qlId) ? (bestValue / 100) + '%' : String(bestValue)) : null,
        bestGrade: bestGrade ? gradeName(bestGrade) : null, bestCp, gain: Math.max(0, bestCp - cur.cp),
      });
    }
  }
  const emptyBestCp = bestStonePerStat ? bestStonePerStat.cp : 0;
  if (emptySlots > 0) maxCp += emptyBestCp * emptySlots;
  const potentialCp = Math.max(0, maxCp - currentCp);
  const topSockets = sockets.filter(s => s.gain > 0).sort((a, b) => b.gain - a.gain);

  // piedras de maná en venta y en inventario
  const marketStones = [];
  for (const [id, it] of Object.entries(eqCat)) {
    if (!it.mg || /vinculado/i.test(it.n)) continue;
    const price = priceOf(ctx.priceMap, id);
    if (price != null) marketStones.push({ id: Number(id), name: it.n, price });
  }
  marketStones.sort((a, b) => a.price - b.price);
  const invStones = [];
  if (ctx.inventoryKnown) {
    for (const [id, it] of Object.entries(eqCat)) {
      if (!it.mg) continue;
      const have = ctx.inventory.get(Number(id)) || 0;
      if (have > 0) invStones.push({ id: Number(id), name: it.n, have });
    }
  }
  const abismal = marketStones.find(s => /abismal superior/i.test(s.name));
  const superior = marketStones.find(s => /^Piedra de maná superior/i.test(s.name));

  const actions = [];
  for (const s of topSockets.slice(0, 4)) {
    actions.push({
      title: `${s.slotLabel}: mejorar ${s.name} ${s.value} (${s.gradeName})`,
      detail: `Máximo posible para esa estadística: ${s.bestValueText || '—'} (${s.bestGrade || '—'}).`,
      cpGain: s.gain,
      costText: abismal ? `Piedra de maná abismal superior desde ${Math.round(abismal.price).toLocaleString('es-ES')} Kinah (resultado aleatorio)` : 'Piedra de maná de grado alto (mercado/crafteo)',
      costKinah: abismal ? abismal.price : null,
      estimated: true,
    });
  }
  if (emptySlots > 0) actions.unshift({
    title: `Rellenar ${emptySlots} hueco(s) de piedra de maná`,
    detail: `Mejor piedra posible: ${bestStonePerStat ? bestStonePerStat.name : '—'} (hasta +${Math.round(emptyBestCp)} CP por hueco). Huecos: ${emptyByPiece.map(e => `${e.slotLabel} (${e.empty})`).join(', ')}.`,
    cpGain: Math.round(emptyBestCp * emptySlots), costText: abismal ? `Piedra de maná abismal superior desde ${Math.round(abismal.price).toLocaleString('es-ES')} Kinah` : 'Mercado/crafteo',
    costKinah: abismal ? abismal.price : null,
    estimated: true,
  });

  // piedras sagradas (godstones)
  const godstones = [];
  let godSlots = 0;
  for (const g of char.gear || []) {
    if (!g.godStoneSlotCount) continue;
    godSlots += g.godStoneSlotCount;
    for (const gs of g.godstoneStats || []) godstones.push({ slot: g.slot, slotLabel: g.slotLabel, item: g.name, name: gs.name, grade: gs.grade, desc: gs.desc });
  }

  const details = sockets.map(s => ({
    type: 'socket', label: `${s.slotLabel} · ${s.item}`,
    text: `${s.name} ${String(s.value).trim().startsWith('+') ? s.value : '+' + s.value} (${s.statLabel || s.gradeName || s.grade}) · ~${Math.round(s.cp)} CP${s.gain > 0 ? ` · margen +${Math.round(s.gain)} CP` : ' · ya en el máximo de su stat'}`,
    cp: s.cp, gain: s.gain,
  }));
  if (emptyByPiece.length) details.push({ type: 'info', label: `Huecos de piedra de maná (${emptySlots} de ${totalSlots} ranuras)`, text: emptyByPiece.map(e => `${e.slotLabel} · ${e.item}: ${e.empty} de ${e.slots} hueco(s) libre(s)`).join(' · ') + '. Si en el juego los tienes llenos, pulsa «Actualizar» para releer el detalle de cada pieza (las piedras pueden cambiar sin cambiar el +nivel de la pieza).' });
  if (godstones.length) details.push({ type: 'godstone', label: `Piedras sagradas (${godstones.length}/${godSlots})`, text: godstones.map(g => `${g.name} (${g.grade})`).join(' · ') + ' — efectos de activación; no se traducen a CP numérico.' });
  if (invStones.length) details.push({ type: 'info', label: 'En tu inventario', text: invStones.map(s => `${s.have} × ${s.name}`).join(' · ') });

  return {
    id: 'manastones', name: 'Piedras de maná y sagradas', short: 'Maná', category: 'equipment', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(currentCp), potentialCp: Math.round(potentialCp),
    summary: `${sockets.length} piedras engarzadas${emptySlots > 0 ? ` · ${emptySlots} hueco(s) libre(s)` : ' · sin huecos libres'} (${godstones.length}/${godSlots} piedras sagradas) · margen estimado +${Math.round(potentialCp)} CP`,
    details, actions, notes: [
      'La ganancia máxima supone llevar cada piedra al mejor valor de su estadística en grado máximo (Único/Épico); las piedras superiores dan estadística y grado aleatorios.',
      'El CP de las piedras sagradas no se estima: son efectos de activación (daño/estado) sin peso oficial en la fórmula de CP.',
      'Los huecos libres se calculan con las ranuras de piedra de maná de cada pieza y las piedras que devuelve la API oficial para ese personaje. Al pulsar «Actualizar» se relee el detalle de cada pieza (piedras y líneas de alma incluidas), aunque no haya cambiado el +nivel.',
      abismal ? `Precio de referencia: Piedra de maná abismal superior (sin vincular) desde ${Math.round(abismal.price).toLocaleString('es-ES')} Kinah.` : null,
      superior && abismal && superior.id !== abismal.id ? `Alternativa: Piedra de maná superior desde ${Math.round(superior.price).toLocaleString('es-ES')} Kinah.` : null,
    ].filter(Boolean),
    meta: { sockets, godstones, emptySlots, totalSlots, filledSlots: sockets.length, emptyByPiece, marketStones: marketStones.slice(0, 8), invStones },
  };
}

// ---------------------------------------------------------------- arcanas y conjuntos (asesor de sets de cartas)
const ARCANA_MAIN_KINDS = ['grail', 'parchment', 'compass', 'bell', 'mirror'];
const ARCANA_KIND_LABEL = { grail: 'Cáliz', parchment: 'Pergamino', compass: 'Brújula', bell: 'Campana', mirror: 'Espejo', libra: 'Balanza' };
const ARCANA_SLOT_KIND = { 41: 'grail', 42: 'parchment', 43: 'compass', 44: 'bell', 45: 'mirror', 46: 'libra' };
const ARCANA_KIND_SLOT = { grail: 41, parchment: 42, compass: 43, bell: 44, mirror: 45, libra: 46 };
const ARCANA_SLOT_LABEL = { grail: 'Arcana 1 · Cáliz', parchment: 'Arcana 2 · Pergamino', compass: 'Arcana 3 · Brújula', bell: 'Arcana 4 · Campana', mirror: 'Arcana 5 · Espejo', libra: 'Arcana 6 · Balanza' };
const ARCANA_SET_ROLE_ES = {
  Arcana_A_set_001: 'PvE ofensivo (Vitalidad)', Arcana_A_set_002: 'PvE defensivo/maná (Armadura mágica)',
  Arcana_A_set_005: 'PvE ofensivo/equilibrado (Obertura del castigo)', Arcana_A_set_006: 'PvE sanación/defensa (Alma protegida)',
  Arcana_A_set_007: 'PvP (Dedicación indomable)',
};

function arcanaRoleOf(char) {
  const cid = String(char.classId || char.className || '').toLowerCase();
  if (cid === 'cleric' || cid === 'chanter') return 'healer';
  if (cid === 'templar') return 'tank';
  return 'dps';
}
function arcanaCardStatsAt(arc, level) {
  const st = {};
  for (const [k, v] of Object.entries(arc?.ms || {})) st[k] = (st[k] || 0) + Number(v);
  for (const [k, v] of Object.entries(arc?.bonus || {})) st[k] = (st[k] || 0) + Number(v) * level;
  return st;
}
function arcanaCountsText(counts, setsMap) {
  return Object.entries(counts || {}).filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || String(setsMap[a[0]]?.name || a[0]).localeCompare(String(setsMap[b[0]]?.name || b[0])))
    .map(([id, n]) => `${setsMap[id]?.name || id} ${n}`).join(' + ') || 'sin cartas';
}
// Valor heurístico de las pasivas de conjunto (no dan CP directo; sirven para elegir el set según el rol).
function arcanaPassiveValue(setId, count, role) {
  if (setId === 'Arcana_A_set_005') {
    if (count >= 4) return role === 'dps' ? 460 : role === 'tank' ? 260 : 140;
    if (count >= 2) return role === 'dps' ? 90 : role === 'tank' ? 160 : 80;
  }
  if (setId === 'Arcana_A_set_001') {
    if (count >= 4) return role === 'dps' ? 340 : 130;
    if (count >= 2) return role === 'dps' ? 140 : 55;
  }
  if (setId === 'Arcana_A_set_006') {
    if (count >= 4) return role === 'healer' ? 300 : role === 'tank' ? 330 : 130;
    if (count >= 2) return role === 'healer' ? 260 : role === 'tank' ? 75 : 55;
  }
  if (setId === 'Arcana_A_set_002') {
    if (count >= 4) return role === 'tank' ? 260 : role === 'healer' ? 100 : 70;
    if (count >= 2) return role === 'healer' ? 110 : 30;
  }
  if (setId === 'Arcana_A_set_007') {
    if (role === 'pvp') return count >= 4 ? 520 : count >= 2 ? 170 : 0;
  }
  return 0;
}
function arcanaComboPassive(cb, role) {
  let v = 0;
  for (const [sid, cnt] of Object.entries(cb.counts || {})) v += arcanaPassiveValue(sid, cnt, role);
  return v;
}

function arcanaSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const eqCat = catalogs.equipment();
  const setsCat = catalogs.itemSets();
  const setsById = Object.fromEntries(setsCat.map(s => [s.id, s]));
  const ARC_KINDS = new Set([...ARCANA_MAIN_KINDS, 'libra', 'scales', 'chalice', 'parchment', 'compass', 'bell', 'mirror']);
  const arcGear = (char.gear || []).filter(g => {
    const n = Number(g.slot);
    if (n >= 41 && n <= 46) return true;
    const cat = eqCat[g.itemId];
    const k = String(cat?.sc || '').toLowerCase();
    return k && ARC_KINDS.has(k);
  });
  const cards = [], details = [];
  const currentBySlot = {};
  let currentCardCp = 0, levelPotentialCp = 0;
  const currentCounts = {};
  for (const g of arcGear) {
    const cat = eqCat[g.itemId];
    const kind = String(cat?.sc || ARCANA_SLOT_KIND[Number(g.slot)] || '').toLowerCase();
    if (!ARCANA_KIND_LABEL[kind]) continue;
    const setId = cat?.set || setsCat.find(s => (s.items || []).includes(String(g.itemId)))?.id || null;
    const setName = setsById[setId]?.name || null;
    const level = Number(g.currentParam || 0);
    const catMax = Number(cat?.arc?.max) || 5;
    const maxLevel = Math.max(1, Number(g.maxParam || catMax) || catMax);
    // Estadísticas reales de la carta equipada (statsParsed) o, si faltan, las del catálogo al nivel actual.
    const parsed = (g.statsParsed && Object.keys(g.statsParsed).length) ? g.statsParsed : arcanaCardStatsAt(cat?.arc, level);
    const cur = qlStats.cpForQlStats(parsed, CP);
    const perLevel = cat?.arc ? qlStats.cpForQlStats(cat.arc.bonus || {}, CP) : { cp: 0 };
    const nextGain = Math.round(level < maxLevel ? perLevel.cp : 0);
    const fullGain = nextGain * Math.max(0, maxLevel - level);
    currentCardCp += cur.cp; levelPotentialCp += fullGain;
    if (setId) currentCounts[setId] = (currentCounts[setId] || 0) + 1;
    const rec = {
      slot: Number(g.slot), slotLabel: g.slotLabel || ARCANA_SLOT_LABEL[kind], kind, kindLabel: ARCANA_KIND_LABEL[kind],
      itemId: Number(g.itemId), name: g.name, gradeEs: g.gradeEs || gradeName(cat?.g || g.grade), grade: gradeClassOf(g.grade || cat?.g),
      icon: g.icon || catalogIconUrl(cat?.ic) || null,
      level, maxLevel, cp: cur.cp, nextGain, fullGain, stats: cur.parts, setId, setName,
      rawStats: parsed, setCount: setId ? (setsById[setId]?.bonus || []).map(b => b.set_count) : [],
    };
    cards.push(rec);
    if (setId) currentBySlot[rec.slot] = rec;
    details.push({
      type: 'arcana', label: `${rec.slotLabel} · ${g.name} +${level}/${maxLevel}${setName ? ` · ${setName}` : ''}`,
      text: `${rec.gradeEs} · ~${Math.round(cur.cp)} CP${nextGain > 0 ? ` · siguiente nivel +${nextGain} CP` : ' · nivel máximo'}${setName ? '' : ' · sin set en el catálogo'}`,
      cp: cur.cp, gain: fullGain,
    });
  }
  if (!cards.length) {
    return {
      id: 'arcanas', name: 'Arcanas y conjuntos', short: 'Arcanas', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false,
      currentCp: null, potentialCp: 0, summary: 'Sin cartas Arcana equipadas.', details: [], actions: [],
      notes: ['Equipa cartas Arcana en las ranuras 41-46 para recibir recomendaciones de conjuntos.'], meta: { cards: [], sets: [] },
    };
  }

  // --- catálogo de cartas objetivo (mejor grado y nivel máximo) por ranura y set ---
  const arcsCat = [];
  for (const [id, it] of Object.entries(eqCat)) if (it && it.arc) arcsCat.push({ itemId: Number(id), ...it });
  const options = {}; for (const kind of [...ARCANA_MAIN_KINDS, 'libra']) options[kind] = {};
  function addOption(kind, it) {
    const setId = it.set;
    if (!setId || !setsById[setId]) return;
    const level = Math.max(1, Number(it.arc?.max) || 5);
    const stats = arcanaCardStatsAt(it.arc, level);
    const cp = qlStats.cpForQlStats(stats, CP).cp;
    const opt = { itemId: it.itemId, cat: it, name: it.n, grade: it.g, gradeClass: gradeClassOf(it.g), gradeEs: gradeName(it.g), icon: catalogIconUrl(it.ic), level, cp, setId, setName: setsById[setId].name, kind };
    if (!options[kind][setId] || it.g > options[kind][setId].grade) options[kind][setId] = opt;
  }
  for (const it of arcsCat) {
    const slug = String(it.sc || '').toLowerCase();
    const kind = slug === 'libra' || slug === 'scales' ? 'libra' : ARCANA_MAIN_KINDS.includes(slug) ? slug : null;
    if (!kind) continue;
    addOption(kind, it);
  }
  const scaleOpts = [null, ...setsCat.filter(s => options.libra[s.id]).map(s => options.libra[s.id])];
  const activeBonusesOf = (counts) => {
    const out = [];
    for (const s of setsCat) {
      const cnt = counts[s.id] || 0;
      if (!cnt) continue;
      for (const b of s.bonus || []) if (cnt >= Number(b.set_count)) out.push({ setId: s.id, setName: s.name, piece: Number(b.set_count), text: b.bonus_passive || '' });
    }
    return out.sort((a, b) => b.piece - a.piece || a.setName.localeCompare(b.setName));
  };

  // --- enumerar combinaciones de 5 cartas principales + Balanza (6 ranuras) ---
  const combos = [];
  const chosen = [];
  function evalCombo(cardsChosen) {
    const counts = {}; let total = 0; let changes = 0;
    for (const c of cardsChosen) {
      counts[c.setId] = (counts[c.setId] || 0) + 1; total += c.cp;
      const cur = currentBySlot[c.slot];
      if (!cur || cur.setId !== c.setId || String(cur.itemId) !== String(c.itemId)) changes++;
    }
    return { cards: cardsChosen.map(c => ({ ...c, slot: ARCANA_KIND_SLOT[c.kind] })), total, counts, bonuses: activeBonusesOf(counts), changes };
  }
  function recMain(i, acc) {
    if (i === ARCANA_MAIN_KINDS.length) {
      for (const sc of scaleOpts) {
        const list = sc ? [...acc, sc] : acc;
        if (!sc) { // sin balanza: también es una opción válida
          combos.push(evalCombo(list)); continue;
        }
        combos.push(evalCombo(list));
      }
      return;
    }
    const kind = ARCANA_MAIN_KINDS[i];
    for (const s of setsCat) {
      const opt = options[kind][s.id];
      if (!opt) continue;
      acc.push(opt); recMain(i + 1, acc); acc.pop();
    }
  }
  recMain(0, []);
  const role = arcanaRoleOf(char);
  const pickBest = (scoreFn) => {
    let best = null, bestScore = -Infinity;
    for (const cb of combos) {
      const sc = scoreFn(cb);
      if (!best || sc > bestScore + 1e-9 || (Math.abs(sc - bestScore) <= 1e-9 && (cb.total > best.total || (cb.total === best.total && (cb.bonuses.length > best.bonuses.length || (cb.bonuses.length === best.bonuses.length && cb.changes < best.changes)))))) {
        best = cb; bestScore = sc;
      }
    }
    return best;
  };
  const bestCp = pickBest(cb => cb.total);
  const bestPve = pickBest(cb => cb.total + arcanaComboPassive(cb, role));
  const bestPvp = pickBest(cb => cb.total + arcanaComboPassive(cb, 'pvp'));

  function expandCombo(cb) {
    const plan = cb.cards.map(c => {
      const cur = currentBySlot[c.slot] || null;
      const sameCard = cur && String(cur.itemId) === String(c.itemId);
      const sameSet = cur && cur.setId === c.setId;
      let change = 'keep';
      if (!cur) change = 'add';
      else if (!sameCard) change = sameSet ? 'upgrade-card' : 'swap';
      else if (cur.level < c.level) change = 'upgrade-level';
      return {
        slot: c.slot, slotLabel: ARCANA_SLOT_LABEL[c.kind] || cur?.slotLabel || `Ranura ${c.slot}`, kind: c.kind, kindLabel: ARCANA_KIND_LABEL[c.kind],
        setId: c.setId, setName: c.setName, itemId: c.itemId, name: c.name, gradeEs: c.gradeEs, grade: c.gradeClass || null, icon: c.icon || null, level: c.level, cp: c.cp,
        current: cur ? { itemId: cur.itemId, name: cur.name, grade: cur.grade || null, icon: cur.icon || null, setId: cur.setId, setName: cur.setName, level: cur.level, maxLevel: cur.maxLevel, cp: cur.cp } : null,
        cpNow: cur?.cp || 0, deltaCp: c.cp - (cur?.cp || 0), change, sameSet: !!sameSet,
      };
    });
    // Si la balanza actual no está en el objetivo, se indica como retirada.
    const targetSlots = new Set(plan.map(p => p.slot));
    for (const cur of Object.values(currentBySlot)) if (!targetSlots.has(cur.slot)) plan.push({
      slot: cur.slot, slotLabel: ARCANA_SLOT_LABEL[cur.kind] || cur.slotLabel, kind: cur.kind, kindLabel: ARCANA_KIND_LABEL[cur.kind],
      setId: null, setName: null, itemId: null, name: '—', gradeEs: null, level: 0, cp: 0,
      current: { itemId: cur.itemId, name: cur.name, grade: cur.grade || null, icon: cur.icon || null, setId: cur.setId, setName: cur.setName, level: cur.level, maxLevel: cur.maxLevel, cp: cur.cp },
      cpNow: cur.cp, deltaCp: -cur.cp, change: 'remove', sameSet: false,
    });
    plan.sort((a, b) => a.slot - b.slot);
    const counts = { ...cb.counts };
    const totalCp = cb.total;
    const pveValue = arcanaComboPassive(cb, role);
    return {
      counts, countsText: arcanaCountsText(counts, setsById), totalCp, currentCp: Math.round(currentCardCp), deltaCp: Math.round(totalCp - currentCardCp),
      bonuses: cb.bonuses, passiveValue: pveValue, passivePvpValue: arcanaComboPassive(cb, 'pvp'),
      cards: plan, changes: plan.filter(p => p.change !== 'keep'),
      setsUsed: Object.keys(counts).filter(id => counts[id] > 0).map(id => setsById[id]?.name || id),
    };
  }
  const planPve = expandCombo(bestPve);
  const planCp = expandCombo(bestCp);
  const planPvp = expandCombo(bestPvp);
  const roleLabel = role === 'healer' ? 'sanador/soporte' : role === 'tank' ? 'tanque' : 'DPS';
  const pveReason = role === 'healer'
    ? 'Para sanador/soporte: Obertura del castigo 4 piezas aporta +100 Ataque JcE y +5 % daño a jefes (PV ≥70 %) y su 2 piezas +5 % Tolerancia al daño JcE; Alma protegida 2 piezas suma +5 % de recuperación. Si necesitas más supervivencia, valora Alma protegida 4 piezas (barrera de 10.000 y +10 % resistencia a estados).'
    : role === 'tank'
      ? 'Para tanque: Obertura del castigo 4 piezas da +100 Ataque JcE / +5 % daño a jefes y su 2 piezas +5 % Tolerancia al daño JcE; Alma protegida 2 piezas añade +5 % de recuperación. Si el grupo necesita más aguante, Alma protegida 4 piezas (barrera de 10.000 al 30 % de PV y +10 % resistencia a estados) es la alternativa defensiva.'
      : 'Para DPS PvE: Obertura del castigo 4 piezas (+100 Ataque JcE y +5 % daño a jefes con PV ≥70 %) y su 2 piezas (+5 % Tolerancia al daño JcE) rinden más que el set antiguo; Alma protegida 2 piezas suma +5 % de recuperación. Vitalidad primordial 4 piezas (+150 Ataque JcE) es la alternativa si no tienes las cartas nuevas.';
  const pvpReason = 'Para PvP: Dedicación indomable 4 piezas (tolerancia PvP +50 % y +1.000 Resistencia crítica tras recibir CC) con Obertura del castigo 2 piezas para el resto. Las pasivas PvP no aportan CP en el modelo Global, así que se ordenan por su efecto PvP, no solo por CP.';

  // --- acciones recomendadas ---
  const actions = [];
  const mkAction = (p) => {
    const curName = p.current ? p.current.name : '';
    const curSet = p.current?.setName || 'sin set';
    const targetSet = p.setName || 'sin set';
    if (p.change === 'swap') return {
      title: `Set de cartas: cambiar ${curName} → ${p.name} (${p.kindLabel})`,
      detail: `${curSet} → ${targetSet} · carta objetivo ${p.gradeEs || ''} +${p.level} (${p.cp} CP) frente a ${p.current.cp} CP actuales · ${p.deltaCp >= 0 ? '+' : ''}${p.deltaCp} CP.`,
      cpGain: p.deltaCp, costText: 'Carta del set + niveles +5 (duplicados / Cristal misterioso; sin coste Kinah público)', estimated: true, kind: 'arcana-set',
    };
    if (p.change === 'upgrade-card') return {
      title: `Set de cartas: mejorar ${p.kindLabel} de ${targetSet} (${p.name})`,
      detail: `Sustituye ${curName} (${curSet} ${p.current.level}/${p.current.maxLevel}) por ${p.name} ${p.gradeEs || ''} +${p.level} · ${p.deltaCp >= 0 ? '+' : ''}${p.deltaCp} CP.`,
      cpGain: p.deltaCp, costText: 'Carta del set + niveles +5 (duplicados / Cristal misterioso; sin coste Kinah público)', estimated: true, kind: 'arcana-set',
    };
    if (p.change === 'upgrade-level') return {
      title: `Subir carta ${p.name} a +${p.level}`,
      detail: `Nivel ${p.current.level} → ${p.level} de ${p.current.maxLevel} · +${p.deltaCp} CP estimado.`,
      cpGain: p.deltaCp, costText: 'Carta duplicada / Cristal misterioso (sin coste Kinah público)', estimated: true, kind: 'arcana-level',
    };
    if (p.change === 'add') return {
      title: `Añadir carta ${p.name} (${p.kindLabel})`,
      detail: `Ranura vacía · ${targetSet} · ${p.gradeEs || ''} +${p.level} · +${p.cp} CP.`,
      cpGain: p.cp, costText: 'Carta del set + niveles (sin coste Kinah público)', estimated: true, kind: 'arcana-set',
    };
    return null;
  };
  for (const p of planPve.cards) { const a = mkAction(p); if (a && a.cpGain && a.cpGain > 0) actions.push(a); }
  // Si el plan PvE recomienda cambios de nivel en cartas actuales, ya están arriba; añade niveles sueltos de cartas que se quedan.
  const seenAction = new Set(actions.map(a => a.title));
  for (const c of cards) {
    if (c.nextGain <= 0) continue;
    const t = `Subir carta ${c.name} a +${c.level + 1}`;
    if (seenAction.has(t)) continue;
    if (planPve.cards.some(p => p.itemId === c.itemId && p.change === 'upgrade-level')) continue;
    actions.push({ title: t, detail: `Nivel ${c.level} → ${c.level + 1} de ${c.maxLevel} · +${c.nextGain} CP estimado.`, cpGain: c.nextGain, costText: 'Carta duplicada / Cristal misterioso (sin coste Kinah público)', estimated: true, kind: 'arcana-level' });
  }
  actions.sort((a, b) => b.cpGain - a.cpGain);

  // --- conjuntos actuales / catálogo ---
  const activeSets = [];
  const allSets = [];
  for (const set of setsCat) {
    const count = cards.filter(c => c.setId === set.id || (set.items || []).includes(String(c.itemId))).length;
    const thresholds = (set.bonus || []).map(b => b.set_count).sort((a, b) => a - b);
    const active = (set.bonus || []).filter(b => count >= b.set_count);
    const next = (set.bonus || []).find(b => count < b.set_count);
    const rec = { id: set.id, name: set.name, role: ARCANA_SET_ROLE_ES[set.id] || 'Set de cartas', count, thresholds, active, next, bonuses: set.bonus || [] };
    allSets.push(rec);
    if (!count) continue;
    activeSets.push(rec);
  }
  // Detalles: resumen actual + recomendación + alternativas + sets
  const bonusLine = (arr) => arr.length ? arr.map(b => `${b.setName} ${b.piece}pc: ${b.text}`).join(' | ') : 'sin bonificaciones activas';
  const changeLine = (p) => p.change === 'swap' ? `${ARCANA_KIND_LABEL[p.kind]}: ${p.current.name} → ${p.name} (${p.deltaCp >= 0 ? '+' : ''}${p.deltaCp} CP)`
    : p.change === 'upgrade-card' ? `${ARCANA_KIND_LABEL[p.kind]}: mejorar a ${p.name} ${p.gradeEs || ''} +${p.level} (${p.deltaCp >= 0 ? '+' : ''}${p.deltaCp} CP)`
    : p.change === 'upgrade-level' ? `${p.name}: +${p.current.level} → +${p.level} (+${p.deltaCp} CP)`
    : p.change === 'add' ? `Añadir ${p.name} (+${p.cp} CP)` : null;
  const recChangesTxt = planPve.changes.map(changeLine).filter(Boolean).join(' · ') || 'Ya tienes la combinación recomendada; solo faltan niveles.';
  const outDetails = [...details];
  outDetails.unshift(
    { type: 'set', label: `Set recomendado para PvE (${roleLabel})`, text: `${planPve.countsText} · cartas +${planPve.totalCp} CP (ahora +${planPve.currentCp}) → ${planPve.deltaCp >= 0 ? '+' : ''}${planPve.deltaCp} CP objetivo · ${bonusLine(planPve.bonuses)}`, cp: planPve.totalCp, gain: planPve.deltaCp },
    { type: 'info', label: `Cambios para el set recomendado (${planPve.changes.length})`, text: recChangesTxt, cp: planPve.deltaCp, gain: 0 },
    { type: 'info', label: 'Por qué este set', text: pveReason, cp: null, gain: 0 },
    { type: 'info', label: 'Máximo CP bruto en cartas', text: `${planCp.countsText} · cartas +${planCp.totalCp} CP (${planCp.deltaCp >= 0 ? '+' : ''}${planCp.deltaCp} vs ahora) · ${bonusLine(planCp.bonuses)} · solo por CP de cartas${planCp.countsText === planPve.countsText ? ' (coincide con el recomendado)' : ''}`, cp: planCp.totalCp, gain: planCp.deltaCp },
    { type: 'info', label: 'Alternativa PvP', text: `${planPvp.countsText} · cartas +${planPvp.totalCp} CP (${planPvp.deltaCp >= 0 ? '+' : ''}${planPvp.deltaCp} vs ahora) · ${bonusLine(planPvp.bonuses)} · ${pvpReason}`, cp: planPvp.totalCp, gain: planPvp.deltaCp },
  );
  for (const rec of activeSets) {
    outDetails.push({
      type: 'set', label: `Conjunto actual · ${rec.name} (${rec.count} cartas)`,
      text: `${rec.active.length ? rec.active.map(b => `${b.set_count} piezas: ${b.bonus_passive}`).join(' | ') : 'Sin bonificación activa'}${rec.next ? ` · Siguiente a ${rec.next.set_count}: ${rec.next.bonus_passive}` : ' · Bonificación máxima activa'}`,
      cp: null, gain: 0,
    });
  }
  for (const rec of allSets) {
    if (activeSets.some(a => a.id === rec.id)) continue;
    outDetails.push({ type: 'info', label: `Set disponible · ${rec.name} (0 cartas)`, text: `${rec.role} · ${(rec.bonuses || []).map(b => `${b.set_count} piezas: ${b.bonus_passive}`).join(' | ')}` });
  }

  const potentialCp = Math.max(0, Math.round(Math.max(levelPotentialCp, planPve.deltaCp)));
  const advisor = {
    role, roleLabel, current: { counts: currentCounts, countsText: arcanaCountsText(currentCounts, setsById), cardCp: Math.round(currentCardCp), bonuses: activeBonusesOf(currentCounts) },
    recommendedPve: planPve, recommendedPveReason: pveReason, bestCp: planCp, recommendedPvp: planPvp, recommendedPvpReason: pvpReason,
    catalogSets: allSets,
  };
  return {
    id: 'arcanas', name: 'Arcanas y conjuntos', short: 'Arcanas', category: 'progression', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(currentCardCp), potentialCp,
    summary: `${cards.length} cartas · set recomendado: ${planPve.countsText} (${planPve.deltaCp >= 0 ? '+' : ''}${Math.round(planPve.deltaCp)} CP) · margen +${potentialCp} CP`,
    details: outDetails, actions: actions.slice(0, 8), notes: [
      'CP de cartas: se calcula con las estadísticas reales (Time, Vida, Libertad, Muerte, Destrucción, Sabiduría, Justicia, Ilusión…). El modelo Global no cuenta Space/Destino directamente, así que las cartas basadas en esas estadísticas pueden mostrar 0 CP de carta aunque su set aporte pasivas.',
      'Los bonus de conjunto son pasivas condicionales (p. ej. «+100 Ataque JcE y +5 % daño a jefes con PV ≥70 %»): no se suman al CP mostrado; el asesor los valora según tu rol (DPS / tanque / sanador) para recomendar el set.',
      'El set recomendado asume cartas objetivo en su mejor grado del catálogo y +5 (o nivel máximo de la Balanza). Los cambios y el ΔCP son el objetivo máximo; las cartas nuevas se obtienen en mazmorras (p. ej. Templo Divino de Vida Hundido) y no tienen coste Kinah público.',
      'La Balanza (ranura 46) cuenta como una pieza más del set de Obertura del castigo, Alma protegida o Dedicación indomable.',
      ...((guide.DATA.arcana && guide.DATA.arcana.notes) || []),
    ],
    meta: { cards, sets: activeSets, catalogSets: allSets, advisor },
  };
}

// ---------------------------------------------------------------- Daevanion
// Topes de puntos obtenibles en Global:
//  - Nezekan, Zikel, Vaizel y Triniel comparten Cristales de Daevanion. El máximo obtenible es 416 pts
//    (niveles 12-45: 136 · misiones regionales: 58 · mazmorras selladas: 122 · tienda de Pesadilla: 50 · Festival Shugo: 50),
//    pero abrir los 4 tableros enteros cuesta 570: NO se pueden obtener todos los nodos.
//  - Ariel (PvE) y Azphel (PvP) usan su propia moneda (232 pts cada uno) y sí se pueden completar.
const DAEV_POOL_CAPS = { daevanion_crystal: 416, conquest_crystal: 232, battle_crystal: 232, season02crystal01: 232 };
const DAEV_POOL_LABEL = {
  daevanion_crystal: 'Cristales de Daevanion (Nezekan/Zikel/Vaizel/Triniel)',
  conquest_crystal: 'Cristales de Daevanion: Ariel (PvE)',
  battle_crystal: 'Cristales de Daevanion: Azphel (PvP)',
  season02crystal01: 'Cristales de Daevanion: Marchutan (Temporada 2)',
};
const DAEV_POOL_SHORT = { daevanion_crystal: 'Clásicos', conquest_crystal: 'Ariel', battle_crystal: 'Azphel', season02crystal01: 'Marchutan' };

function daevanionSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const data = catalogs.daevanion();
  const openMap = char.daevanionOpen || {};
  const boardIds = Object.keys(openMap);
  if (!boardIds.length) {
    return {
      id: 'daevanion', name: 'Daevanion', short: 'Daevanion', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false,
      currentCp: null, potentialCp: null, summary: 'Sin datos de nodos abiertos para este personaje.', details: [], actions: [], notes: [],
    };
  }
  const boardMeta = new Map((data.boards || []).map(b => [String(b.id), b]));
  const costTypeLabel = (t) => t === 'daevanion_crystal' ? 'Puntos de Daevanion' : t === 'conquest_crystal' ? 'Cristales de Ariel' : t === 'battle_crystal' ? 'Cristales de Azphel' : 'Puntos de Daevanion';
  const statMap = (n) => {
    const m = {};
    for (const e of n.effect || []) if (e.t === 'stat' && e.s) m[e.s] = (m[e.s] || 0) + (Number(e.v) || 0);
    return m;
  };
  const isSkillNode = (n) => (n.effect || []).some(e => e.t === 'skill_level') || /skill/i.test(n.type || '');
  const cpOfNode = (n) => {
    if (!(n.effect || []).length || isSkillNode(n)) return 0;
    return qlStats.cpForQlStats(statMap(n), CP).cp || 0;
  };
  const neighbors = (n, byPos) => {
    const out = [];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const m = byPos.get(`${n.row + dr}:${n.col + dc}`);
      if (m) out.push(m);
    }
    return out;
  };

  let currentCp = 0;
  const pools = new Map();
  const poolOf = (id) => {
    if (!pools.has(id)) pools.set(id, { id, label: DAEV_POOL_LABEL[id] || id, short: DAEV_POOL_SHORT[id] || id, cap: DAEV_POOL_CAPS[id] ?? 0, spent: 0, remaining: 0, potentialCp: 0, boards: [] });
    return pools.get(id);
  };
  const boardById = new Map();
  for (const n of data.nodes || []) {
    const k = String(n.boardId);
    if (!boardById.has(k)) boardById.set(k, []);
    boardById.get(k).push(n);
  }

  for (const bid of boardIds) {
    const nodes = boardById.get(String(bid)) || [];
    if (!nodes.length) continue;
    const openSet = new Set((openMap[bid] || []).map(String));
    const meta = boardMeta.get(String(bid)) || { id: bid, name: 'Tablero ' + bid, costType: 'daevanion_crystal' };
    const poolId = meta.costType || 'daevanion_crystal';
    const pool = poolOf(poolId);
    const byId = new Map(nodes.map(n => [String(n.id), n]));
    const byPos = new Map(nodes.map(n => [`${n.row}:${n.col}`, n]));
    let openEff = 0, bOpen = 0, closedStat = 0, closedSkill = 0, closedCp = 0, closedPoints = 0, spentHere = 0;
    const closedNodes = new Set();
    for (const n of nodes) {
      const id = String(n.id);
      if (openSet.has(id)) {
        bOpen++; spentHere += Number(n.cost) || 0;
        if ((n.effect || []).length) { openEff++; if (!isSkillNode(n)) currentCp += cpOfNode(n); }
      } else if ((n.effect || []).length) {
        closedNodes.add(id);
        if (!isSkillNode(n)) { closedStat++; closedCp += cpOfNode(n); } else { closedSkill++; }
        closedPoints += Number(n.cost) || 0;
      }
    }
    pool.spent += spentHere;
    const rec = {
      bid: String(bid), name: meta.name, costType: poolId, pointLabel: costTypeLabel(poolId),
      nodes, byId, byPos, openSet, closedNodes, closedStat, closedSkill, closedPoints,
      closedCpAll: Math.round(closedCp), openEff, totalEff: nodes.filter(n => (n.effect || []).length).length, bOpen, totalNodes: nodes.length, spentHere,
    };
    pool.boards.push(rec);
  }

  // Simulación voraz: con los puntos que quedan en el grupo, abre primero el nodo de stats con mejor CP por punto
  // alcanzable desde los nodos abiertos (recorriendo la rejilla en ortogonal, pagando también los nodos de paso).
  function estimatePoolCp(pool, budget) {
    const states = pool.boards.map(b => ({
      board: b, open: new Set(b.openSet), closed: new Set(b.closedNodes),
      nodes: b.nodes, byId: b.byId, byPos: b.byPos, cpOfNode,
    }));
    let left = budget, gained = 0;
    const heapPush = (heap, item) => {
      heap.push(item); let i = heap.length - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (heap[p].d <= heap[i].d) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; }
    };
    const heapPop = (heap) => {
      const top = heap[0]; const last = heap.pop();
      if (heap.length) {
        heap[0] = last; let i = 0;
        for (;;) {
          const l = i * 2 + 1, r = l + 1; let m = i;
          if (l < heap.length && heap[l].d < heap[m].d) m = l;
          if (r < heap.length && heap[r].d < heap[m].d) m = r;
          if (m === i) break;
          [heap[m], heap[i]] = [heap[i], heap[m]]; i = m;
        }
      }
      return top;
    };
    for (let guard = 0; guard < 2000 && left > 0; guard++) {
      let best = null;
      for (const st of states) {
        // Dijkstra desde todos los nodos abiertos (coste 0) pagando el coste de cada nodo cerrado al entrar.
        const dist = new Map(), prev = new Map(), done = new Set(), heap = [];
        for (const n of st.nodes) { const id = String(n.id); if (st.open.has(id)) { dist.set(id, 0); heapPush(heap, { id, d: 0 }); } }
        while (heap.length) {
          const cur = heapPop(heap);
          if (done.has(cur.id)) continue; done.add(cur.id);
          if (cur.d > left) break; // los siguientes ya superan el presupuesto restante
          const n = st.byId.get(cur.id); if (!n) continue;
          for (const m of neighbors(n, st.byPos)) {
            const mid = String(m.id); if (done.has(mid)) continue;
            const w = st.open.has(mid) ? 0 : (Number(m.cost) || 1);
            const nd = cur.d + w;
            if (nd > left) continue;
            if (!dist.has(mid) || nd < dist.get(mid)) { dist.set(mid, nd); prev.set(mid, cur.id); heapPush(heap, { id: mid, d: nd }); }
          }
        }
        for (const id of st.closed) {
          const d = dist.get(id);
          if (!d || d > left) continue;
          const n = st.byId.get(id); if (!n || isSkillNode(n)) continue;
          const cp = cpOfNode(n); if (cp <= 0) continue;
          const ratio = cp / d;
          if (!best || ratio > best.ratio + 1e-9 || (Math.abs(ratio - best.ratio) <= 1e-9 && cp > best.cp)) best = { st, id, d, cp, ratio, prev };
        }
      }
      if (!best) break;
      // Abrir el camino desde el nodo objetivo hasta un nodo ya abierto.
      let cur = best.id; const path = [];
      while (cur && !best.st.open.has(cur)) { path.push(cur); cur = best.prev.get(cur); }
      if (!path.length) break;
      let progressed = false;
      for (const id of path) {
        if (best.st.open.has(id)) continue;
        const n = best.st.byId.get(id); if (!n) continue;
        const cost = Number(n.cost) || 0;
        if (cost > left) continue;
        left -= cost; best.st.open.add(id); best.st.closed.delete(id);
        gained += cpOfNode(n); progressed = true;
      }
      if (!progressed) break;
    }
    return Math.round(gained);
  }

  const poolList = [...pools.values()].sort((a, b) => ['daevanion_crystal', 'conquest_crystal', 'battle_crystal'].indexOf(a.id) - ['daevanion_crystal', 'conquest_crystal', 'battle_crystal'].indexOf(b.id));
  let potentialCp = 0, pointsRemaining = 0;
  for (const pool of poolList) {
    pool.remaining = Math.max(0, pool.cap - pool.spent);
    pool.potentialCp = pool.remaining > 0 ? estimatePoolCp(pool, pool.remaining) : 0;
    potentialCp += pool.potentialCp; pointsRemaining += pool.remaining;
  }

  const details = [], actions = [], boardsOut = [];
  for (const pool of poolList) {
    const isClassic = pool.id === 'daevanion_crystal';
    details.push({
      type: 'info', label: pool.label,
      text: `Gastados ${pool.spent}/${pool.cap} pts · ${pool.remaining > 0 ? `quedan ${pool.remaining} pts aún obtenibles` : 'puntos agotados'} · margen estimado +${Math.round(pool.potentialCp)} CP.${isClassic ? ' Los 4 tableros comparten el mismo tope de 416 pts (frente a 570 para abrirlos enteros): no se pueden obtener todos los nodos; el margen es una estimación abriendo primero los nodos de mayor CP por punto alcanzables.' : ' Usa su propia moneda y se puede completar (232 pts).'}`,
      cp: Math.round(pool.potentialCp), gain: Math.round(pool.potentialCp),
    });
  }
  for (const pool of poolList) {
    for (const b of pool.boards) {
      boardsOut.push({
        id: b.bid, name: b.name, costType: b.costType, pointLabel: b.pointLabel, open: b.bOpen, openEff: b.openEff, total: b.totalEff,
        closedStat: b.closedStat, closedSkill: b.closedSkill, closedCp: b.closedCpAll, closedPoints: b.closedPoints, spentPoints: b.spentHere,
        pool: pool.id, poolCap: pool.cap, poolSpent: pool.spent, poolRemaining: pool.remaining,
      });
      details.push({
        type: 'board', label: `${b.name} (${b.openEff}/${b.totalEff} nodos)`,
        text: `${b.closedStat} nodos de stats y ${b.closedSkill} de habilidad cerrados · ${b.spentHere} pts gastados en este tablero${pool.remaining > 0 ? ` · quedan ${pool.remaining} pts en su grupo` : ' · sin puntos disponibles en su grupo (los nodos cerrados ya no se pueden obtener)'}`,
        cp: null, gain: null,
      });
      if (pool.remaining <= 0) continue;
      const frontier = [];
      for (const id of b.closedNodes) {
        const n = b.byId.get(id); if (!n || isSkillNode(n)) continue;
        if (!neighbors(n, b.byPos).some(m => b.openSet.has(String(m.id)))) continue;
        const cost = Number(n.cost) || 1;
        if (cost > pool.remaining) continue;
        const cp = cpOfNode(n); if (cp <= 0) continue;
        frontier.push({ boardName: b.name, nodeId: id, name: n.name, cost, cp, pointLabel: b.pointLabel, poolRemaining: pool.remaining });
      }
      frontier.sort((x, y) => (y.cp / Math.max(1, y.cost)) - (x.cp / Math.max(1, x.cost)) || y.cp - x.cp);
      const seenNames = new Set();
      const picked = [];
      for (const c of frontier) {
        const key = `${c.name}|${c.cost}|${Math.round(c.cp)}`;
        if (seenNames.has(key)) continue;
        seenNames.add(key); picked.push(c);
        if (picked.length >= 2) break;
      }
      for (const c of picked) actions.push({
        title: `${c.boardName} · ${c.name}`,
        detail: `Nodo frontera (adyacente a uno abierto) · efecto ~${Math.round(c.cp)} CP estimado · quedan ${c.poolRemaining} ${c.pointLabel} en el grupo.`,
        cpGain: Math.round(c.cp), costText: `${c.cost} ${c.pointLabel}`, kind: 'daevanion', estimated: true,
      });
    }
  }
  actions.sort((a, b) => (b.cpGain / Math.max(1, parseInt(b.costText) || 1)) - (a.cpGain / Math.max(1, parseInt(a.costText) || 1)));

  const openEffTotal = poolList.reduce((n, p) => n + p.boards.reduce((m, b) => m + b.openEff, 0), 0);
  const poolTxt = poolList.map(p => `${p.short} ${p.spent}/${p.cap}${p.remaining <= 0 ? ' agotado' : ''}`).join(' · ');
  return {
    id: 'daevanion', name: 'Daevanion', short: 'Daevanion', category: 'progression', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(currentCp), potentialCp: Math.round(potentialCp),
    summary: `${openEffTotal} nodos abiertos · ${poolTxt} · margen ~${Math.round(potentialCp)} CP`,
    details, actions: actions.slice(0, 5), notes: [
      'Los 4 tableros clásicos (Nezekan, Zikel, Vaizel y Triniel) comparten Cristales de Daevanion: el máximo obtenible es 416 pts (niveles 12-45: 136 · misiones regionales: 58 · mazmorras selladas: 122 · tienda de Pesadilla: 50 · Festival Shugo: 50), pero abrirlos enteros cuesta 570: no se pueden obtener todos los nodos.',
      'El margen de los tableros clásicos es una estimación: simula abrir nodos con los puntos que aún quedan, empezando por los de mayor CP por punto alcanzables desde los tuyos y pagando los nodos de paso. No es el óptimo garantizado.',
      'Ariel (PvE), Azphel (PvP) y Marchutan (Temporada 2, Cristales de Daevanion: Marchutan) usan su propia moneda (232 pts cada uno) y sí se pueden completar; sus puntos no compiten con los clásicos.',
      'Los Cristales de Daevanion: Marchutan se obtienen con Fragmentos de Marchutan en Cuna de la Nada y Nido del Dramata Muerto (100 % por clear) y se pueden convertir en Fragmentos de Ariel.',
      'Los nodos de «subir nivel de habilidad» no se traducen a CP numérico; sólo los nodos de estadísticas.',
      'Sólo se abre un nodo si es ortogonalmente adyacente a otro ya abierto; los candidatos frontera son nodos cerrados junto a uno abierto.',
      ...((guide.DATA.daevanion && guide.DATA.daevanion.notes) || []),
    ],
    meta: { boards: boardsOut, pools: poolList.map(p => ({ id: p.id, label: p.label, cap: p.cap, spent: p.spent, remaining: p.remaining, potentialCp: Math.round(p.potentialCp) })) },
  };
}

// ---------------------------------------------------------------- Títulos
function titleSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const all = catalogs.titles();
  const map = new Map(all.map(t => [t.id, t]));
  const catName = { attack: 'Ataque', defense: 'Defensa', utility: 'Utilidad' };
  const order = ['attack', 'defense', 'utility'];
  const equippedIds = (char.titlesEquipped || []).map(String);
  const equipped = equippedIds.map((id, i) => {
    const t = map.get(id);
    if (!t) return null;
    const r = qlStats.cpForQlStats(t.eq, CP);
    return { id, name: t.name, grade: t.grade, cat: t.cat || order[i] || 'utility', catName: catName[t.cat || order[i]] || 'Título', cp: r.cp, parts: r.parts };
  }).filter(Boolean);
  const equippedCp = equipped.reduce((n, t) => n + t.cp, 0);
  const ownedSet = Array.isArray(char.ownedTitlesIds) ? new Set(char.ownedTitlesIds.map(String)) : null;
  const lightTitles = all.filter(t => !t.race || t.race === 'light');
  let ownedCollectionCp = 0, totalCollectionCp = 0, ownedCount = 0, remainingCount = 0;
  const details = [], actions = [];
  equipped.forEach(t => details.push({ type: 'equipped', label: `Título equipado · ${t.catName}`, text: `${t.name} (${gradeName(t.grade)}) · ~${t.cp} CP · ${partText(t.parts) || 'sin stats'}`, cp: t.cp, gain: 0 }));

  let equipUpgradeCp = 0;
  if (ownedSet) {
    const ownedTitles = lightTitles.filter(t => ownedSet.has(t.id));
    ownedCount = ownedTitles.length;
    remainingCount = Math.max(0, lightTitles.length - ownedCount);
    for (const t of ownedTitles) ownedCollectionCp += qlStats.cpForQlStats(t.co, CP).cp;
    for (const t of lightTitles) totalCollectionCp += qlStats.cpForQlStats(t.co, CP).cp;
    // mejor título poseído por categoría
    const currentByCat = {};
    equipped.forEach((t, i) => { currentByCat[t.cat] = t; });
    for (const cat of order) {
      const candidates = ownedTitles.filter(t => t.cat === cat && Object.keys(t.eq || {}).length).map(t => {
        const r = qlStats.cpForQlStats(t.eq, CP); return { id: t.id, name: t.name, cp: r.cp, parts: r.parts };
      }).sort((a, b) => b.cp - a.cp);
      const best = candidates[0]; const cur = equipped.find(t => t.cat === cat);
      if (best && (!cur || best.cp > cur.cp)) {
        const gain = best.cp - (cur?.cp || 0); equipUpgradeCp += gain;
        actions.push({
          title: `Equipar título de ${catName[cat]}: ${best.name}`,
          detail: `${cur ? `Sustituye a ${cur.name}` : 'Ranura libre'} · +${gain} CP estimado (gratis, ya lo tienes).`,
          cpGain: gain, costText: 'Gratis · ya poseído', estimated: true,
        });
      }
    }
    const remCp = Math.max(0, totalCollectionCp - ownedCollectionCp);
    if (remainingCount > 0 && remCp > 0) actions.unshift({
      title: `Completar colección de títulos: faltan ${remainingCount} títulos`,
      detail: `Bonus de colección restante: hasta +${Math.round(remCp)} CP estimado por estadísticas de colección.`,
      cpGain: Math.round(remCp), costText: 'Logros / misiones (sin coste Kinah)', estimated: true,
    });
    details.push({ type: 'collection', label: 'Colección de títulos', text: `${ownedCount} de ${lightTitles.length} títulos poseídos · colección aporta ~${Math.round(ownedCollectionCp)} CP; quedan ~${Math.round(remCp)} CP por conseguir.`, cp: ownedCollectionCp, gain: remCp });
  } else {
    details.push({ type: 'collection', label: 'Colección de títulos', text: `Títulos poseídos: ${char.ownedTitlesCount ?? '—'} de ${char.totalTitlesCount ?? '—'} (lista detallada solo disponible para personajes locales de Questlog).`, cp: null, gain: 0 });
  }
  const remainingCp = ownedSet ? Math.max(0, totalCollectionCp - ownedCollectionCp) : 0;
  const currentCp = equippedCp + (ownedSet ? ownedCollectionCp : 0);
  const potentialCp = remainingCp + equipUpgradeCp;
  return {
    id: 'titulos', name: 'Títulos', short: 'Títulos', category: 'progression', status: equipped.length ? 'ok' : 'nodata', quantifiable: !!ownedSet, countInTotal: true,
    currentCp: Math.round(currentCp), potentialCp: ownedSet ? Math.round(potentialCp) : 0,
    summary: ownedSet ? `${equipped.length} equipados · ${ownedCount} títulos en colección · margen +${Math.round(potentialCp)} CP` : `${equipped.length} equipados · colección: ${char.ownedTitlesCount ?? '—'} títulos (sin lista local)`,
    details, actions, notes: [
      'El CP de títulos equipados y de colección se estima con sus estadísticas de catálogo (equipStats y collectionStats).',
      ownedSet ? null : 'Para personajes importados solo se conocen los títulos equipados y el número total; no la lista completa de poseídos.',
    ].filter(Boolean),
    meta: { equipped, ownedCount, remainingCount, ownedCollectionCp: Math.round(ownedCollectionCp), totalCollectionCp: Math.round(totalCollectionCp) },
  };
}

// ---------------------------------------------------------------- Alas
// Alas que se pueden conseguir en Global: las «Alas ... selladas» que sueltan las mazmorras del catálogo
// (dungeonsDb.rewards) y las que menciona la guía PvE como BIS de Global. Sirve para no recomendar en
// «Compras» alas que no se pueden obtener (p. ej. variantes que no existen en Global).
let _wingObtainCache = null;
function wingObtainableInfo() {
  if (_wingObtainCache) return _wingObtainCache;
  const normKey = (name) => String(name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\balas\b/g, ' ').replace(/\bselladas?\b/g, ' ')
    .replace(/\b(de|del|la|las|el|los|en|para|y)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean).sort().join(' ');
  const map = new Map();
  let db = {};
  try { db = catalogs.dungeonsDb() || {}; } catch {}
  for (const d of Object.values(db)) {
    if (!d || !Array.isArray(d.rewards)) continue;
    for (const r of d.rewards) {
      const nm = String((r && r.name) || '');
      if (!/^Alas\b/i.test(nm) || !/sellad/i.test(nm)) continue;
      const k = normKey(nm); if (!k) continue;
      let e = map.get(k); if (!e) { e = { name: nm, dungeons: new Set() }; map.set(k, e); }
      if (d.name) e.dungeons.add(d.name);
    }
  }
  _wingObtainCache = { map, normKey };
  return _wingObtainCache;
}

function wingSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const wings = catalogs.wings();
  const map = new Map(wings.map(w => [w.id, w]));
  const owned = Array.isArray(char.wingsOwned) ? char.wingsOwned : [];
  if (!owned.length && !char.equippedWingId) {
    return { id: 'alas', name: 'Alas', short: 'Alas', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false, currentCp: null, potentialCp: null, summary: 'Sin datos de alas (solo disponibles para personajes locales de Questlog).', details: [], actions: [], notes: [] };
  }
  // El efecto «Owned» (colección) está activo siempre que posees el ala, se equipe o no.
  // Al cambiar de alas solo cambia el efecto equipado (main); los «Owned» de todas las alas
  // poseídas siguen activos y se cancelan al comparar. El CP de equipar se calcula solo con main.
  // Ataque de jefe / Ataque PvE: el modelo empírico los valora con el peso de PvE (30,3/pt),
  // que en alas sobrevalora el CP frente al juego (hacía que las de espíritu del bosque ganasen
  // a las de Talisra). Se valoran como ataque normal (15/pt), sin aumento de ataque.
  const COND_ATK = {
    bossnpcadddamage: { token: 'BossNpcAddDamage', label: 'Ataque a jefes' },
    pveadddamage: { token: 'PvEAddDamage', label: 'Ataque PvE' },
  };
  const condCtx = { ...CP, attackIncrease: 0 };
  const statsCp = (stats) => {
    const plain = {};
    let extra = 0;
    const extraParts = [];
    for (const [k, v] of Object.entries(stats || {})) {
      const n = Number(v) || 0; if (!n) continue;
      const cond = COND_ATK[k];
      if (cond) {
        const c = cp.tokenCp('FixingDamage', n, condCtx);
        extra += c;
        if (Math.round(c)) extraParts.push({ key: cond.token, token: cond.token, label: cond.label, percent: false, amount: n, cp: Math.round(c), estimated: false });
      } else plain[k] = (plain[k] || 0) + n;
    }
    const r = qlStats.cpForQlStats(plain, CP);
    return { cp: Math.round(r.cp + extra), parts: [...r.parts, ...extraParts] };
  };
  const statsAt = (w, level) => {
    const stats = { ...(w.main || {}) };
    const en = (w.ench || []).reduce((best, e) => (e.l <= level && (!best || e.l > best.l) ? e : best), null);
    for (const [k, v] of Object.entries(en?.st || {})) stats[k] = (stats[k] || 0) + Number(v);
    return stats;
  };
  const cpAt = (w, level) => statsCp(statsAt(w, level));
  const mainCp = (w) => statsCp(w.main || {}).cp;
  const equipped = owned.find(w => String(w.wing) === String(char.equippedWingId));
  const eqWing = map.get(String(char.equippedWingId));
  const details = [], actions = [];
  let currentCp = 0, potentialCp = 0;
  if (eqWing) {
    const level = Number(equipped?.level || 0);
    const cur = cpAt(eqWing, level);
    currentCp = cur.cp;
    const maxL = Math.max(...(eqWing.ench || []).map(e => e.l), 0);
    const next = level < maxL ? cpAt(eqWing, level + 1).cp - cur.cp : 0;
    const full = Math.max(0, cpAt(eqWing, maxL).cp - cur.cp);
    potentialCp += full;
    details.push({ type: 'equipped', label: `Ala equipada · ${eqWing.name}`, text: `${gradeName(eqWing.grade)} · nivel ${level}/${maxL} · ~${cur.cp} CP · ${partText(cur.parts) || 'sin stats'}`, cp: cur.cp, gain: full });
    if (next > 0) actions.push({ title: `Subir nivel de ${eqWing.name}: ${level} → ${level + 1}`, detail: `+${next} CP estimado por nivel.`, cpGain: next, costText: 'Materiales de mejora de alas (sin coste Kinah público)', estimated: true });
  } else details.push({ type: 'info', label: 'Ala equipada', text: 'No identificada en el catálogo.' });
  // mejor ala poseída por efecto equipado (los «Owned» de todas ya están activos)
  let best = null;
  for (const w of owned) {
    const cat = map.get(String(w.wing)); if (!cat) continue;
    const cpv = mainCp(cat);
    if (!best || cpv > best.cp) best = { id: cat.id, name: cat.name, cp: cpv };
  }
  const currentMainCp = eqWing ? mainCp(eqWing) : 0;
  if (best && eqWing && best.id !== String(eqWing.id) && best.cp > currentMainCp) {
    const gain = best.cp - currentMainCp; potentialCp += gain;
    actions.push({ title: `Equipar ${best.name}`, detail: `+${gain} CP estimado por su efecto equipado respecto al de tu ala actual (ya la posees; los efectos de colección no cambian).`, cpGain: gain, costText: 'Gratis · ya poseída', estimated: true });
  }
  const ownedList = owned.map(w => map.get(String(w.wing))).filter(Boolean);
  details.push({ type: 'info', label: 'Alas poseídas', text: `${ownedList.length} alas en la colección: ${ownedList.slice(0, 8).map(w => w.name).join(', ')}${ownedList.length > 8 ? '…' : ''}` });
  const gWings = guide.DATA.wings || {};
  const clsAlias = { elementalist: 'spiritmaster', fighter: 'brawler' };
  const clsRaw = String(char.classId || char.className || '').toLowerCase();
  const clsKey = clsAlias[clsRaw] || clsRaw;
  const CLASS_ES = { assassin: 'Asesino', brawler: 'Luchador', templar: 'Templario', gladiator: 'Gladiador', ranger: 'Explorador', sorcerer: 'Hechicero', spiritmaster: 'Elementalista', cleric: 'Clérigo', chanter: 'Cantor' };
  // Catálogo de alas con su CP para la pestaña «Compras» (cuánto daría comprar cada una).
  // Solo el bando del personaje (Elyos = light, Asmodian = dark) y sin duplicar las que ya tiene
  // (mismo id o mismo nombre: el catálogo repite nombre en las variantes light/dark).
  const ownedIds = new Set(owned.map(w => String(w.wing)));
  const ownedNames = new Set(ownedList.map(w => String(w.name || '').toLowerCase()));
  const raceSide = /asmo/i.test(String(char.raceName || '')) ? 'dark' : (/elyos/i.test(String(char.raceName || '')) ? 'light' : null);
  const visibleWings = raceSide ? wings.filter(w => String(w.race || '').toLowerCase() === raceSide) : wings;
  const obt = wingObtainableInfo();
  const guideWingText = String(gWings.globalBis || '');
  const catalogWings = visibleWings.map(w => {
    const main = mainCp(w);
    const full0 = cpAt(w, 0).cp;
    const nameKey = String(w.name || '').toLowerCase();
    const isOwned = ownedIds.has(String(w.id)) || ownedNames.has(nameKey);
    const obtInfo = obt.map.get(obt.normKey(w.name));
    const obtainableDungeons = obtInfo ? [...obtInfo.dungeons] : [];
    const obtainable = obtainableDungeons.length > 0 || !!(guideWingText && nameKey && guideWingText.toLowerCase().includes(nameKey));
    return {
      id: String(w.id), name: w.name, grade: w.grade, gradeEs: gradeName(w.grade), icon: catalogIconUrl(w.ic), race: w.race || null,
      mainCp: main, fullCp0: full0, owned: isOwned, obtainable, obtainableDungeons,
      gainIfBought: isOwned ? 0 : Math.max(0, full0 - currentMainCp),
    };
  }).sort((a, b) => b.gainIfBought - a.gainIfBought || b.mainCp - a.mainCp);
  const classTop = (gWings.topByClass && gWings.topByClass[clsKey]) || null;
  return {
    id: 'alas', name: 'Alas', short: 'Alas', category: 'progression', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(currentCp), potentialCp: Math.round(potentialCp),
    summary: `${eqWing ? eqWing.name : 'Sin ala'} · ${ownedList.length} poseídas · margen +${Math.round(potentialCp)} CP`,
    details, actions, notes: [
      'Stats del ala = efecto equipado + efecto «Owned» del nivel actual (catálogo de Questlog). El efecto «Owned» está activo siempre que posees el ala, se equipe o no: al cambiar de alas solo cambia el efecto equipado, así que «Equipar» compara solo efectos equipados.',
      'Ataque de jefe y Ataque PvE se valoran como ataque normal (15 CP/punto, sin aumento de ataque): el peso empírico de PvE (30,3/punto) sobrevaloraba las alas de jefe y ponía a las de espíritu del bosque por delante de las de Talisra, cuando en el juego las de Talisra dan más CP. La Amplificación de Daño de Jefe no la cuenta el modelo empírico (0 CP).',
      gWings.globalBis ? `Guía PvE (Kanonxo): ${gWings.globalBis}` : null,
      classTop ? `Top de alas para ${CLASS_ES[clsKey] || clsKey || 'tu clase'} (KR, guía PvE): ${classTop.map(x => `${x.name} (${x.pct} %)`).join(' · ')}. ${gWings.topByClassNote || ''}` : null,
      gWings.upgradeRule ? `Guía: ${gWings.upgradeRule}` : null,
    ].filter(Boolean),
    meta: { ownedCount: ownedList.length, classTop, icon: catalogIconUrl(eqWing && eqWing.ic), equippedName: eqWing ? eqWing.name : null, equippedId: eqWing ? String(eqWing.id) : null, currentMainCp, catalogWings },
  };
}

// ---------------------------------------------------------------- Mascotas + Genus Insight
function genusSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const rawGenus = Array.isArray(char.genus) ? char.genus : [];
  const petsOwned = Array.isArray(char.petsOwned) ? char.petsOwned : [];
  const gsCat = catalogs.genus();
  if (!rawGenus.length) {
    return { id: 'genus', name: 'Genus Insight y mascotas', short: 'Genus', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false, currentCp: null, potentialCp: null, summary: 'Sin datos de Genus Insight/mascotas (solo para personajes locales de Questlog).', details: [], actions: [], notes: [] };
  }
  const gsMap = new Map(gsCat.map(g => [g.id, g]));
  const familyName = { intellect: 'Intelecto', feral: 'Feral', nature: 'Naturaleza', trans: 'Transformación', special: 'Especial' };
  let currentCp = 0, potentialCp = 0;
  const details = [], actions = [];
  const slotsOut = [];
  const gCommon = guide.genusCommon();
  const prioOrder = gCommon.priorityOrder || [4, 1, 5, 6, 9, 7, 2, 8];
  const prioRank = (n) => { const i = prioOrder.indexOf(n); return i >= 0 ? i : 99; };
  const boardGuide = (family) => guide.genusBoard(family);
  for (const gen of rawGenus) {
    const family = gen.genus;
    const cat = gsMap.get(family);
    const gBoard = boardGuide(family);
    let genCur = 0, genPot = 0;
    const slotDetails = [];
    for (const eff of gen.effects || []) {
      const slotNum = Number(eff.slot) + 1;
      const gsInfo = catalogs.gameStats()[eff.option];
      const qlId = gsInfo?.id || null;
      const cur = qlId ? qlStats.cpForQlStat(qlId, eff.value, CP) : { cp: 0, parts: [] };
      const opts = cat?.statOptions?.[String(slotNum)] || [];
      const optInfo = (opt) => ({ statId: opt.statId, grade: opt.grade, value: opt.maxValue, cp: qlStats.cpForQlStat(opt.statId, opt.maxValue, CP).cp, label: qlStats.statName(opt.statId) });
      // Mejor opción por CP puro (para el margen de rerol de siempre).
      let best = null;
      for (const opt of opts) {
        const info = optInfo(opt);
        if (!best || info.cp > best.cp) best = info;
      }
      // BIS de la guía PvE (Kanonxo) para esta ranura concreta.
      const bis = guide.genusBis(family, slotNum);
      const bisIds = bis ? bis.ids : [];
      const bisOpts = bisIds.map((id) => {
        let o = null;
        for (const opt of opts) {
          if (opt.statId !== id) continue;
          const info = optInfo(opt);
          if (!o || info.cp > o.cp || (info.cp === o.cp && info.value > o.value)) o = info;
        }
        return o;
      });
      const bisTarget = bisOpts.find(Boolean) || null; // primera opción BIS disponible según prioridad de la guía
      const curIdx = bisIds.indexOf(qlId);
      const isBis = curIdx >= 0;
      const lowPriority = !!(bis && bis.lowPriority);
      const gain = Math.max(0, (best?.cp || 0) - cur.cp);
      const bisGain = bisTarget ? Math.max(0, bisTarget.cp - cur.cp) : 0;
      // Mejora de la misma línea actual (subir grado/valor) si ya es BIS.
      let sameBest = null;
      if (isBis) {
        for (const opt of opts) {
          if (opt.statId !== qlId) continue;
          const info = optInfo(opt);
          if (!sameBest || info.cp > sameBest.cp || (info.cp === sameBest.cp && info.value > sameBest.value)) sameBest = info;
        }
      }
      const sameGain = sameBest ? Math.max(0, sameBest.cp - cur.cp) : 0;
      genCur += cur.cp; genPot += gain;
      const curGradeName = gradeName(eff.grade * 10 + 1);
      const slot = {
        family, familyName: familyName[family] || family, slot: slotNum, rawGrade: eff.grade, gradeName: curGradeName,
        statId: qlId, name: qlStats.statName(qlId), option: eff.option, value: eff.value, cp: cur.cp,
        bestName: best?.label || null, bestGrade: best ? gradeName(best.grade) : null, bestValue: best?.value ?? null, bestCp: best?.cp ?? cur.cp, gain,
        bisLabel: bis?.label || null, bisIds, isBis, bisRank: isBis ? curIdx : null,
        bisName: bisTarget?.label || null, bisValue: bisTarget?.value ?? null, bisGrade: bisTarget ? gradeName(bisTarget.grade) : null,
        bisCp: bisTarget?.cp ?? null, bisGain, bisEntry: gBoard ? gBoard.name : (familyName[family] || family), lowPriority,
      };
      let bisState;
      if (isBis) bisState = curIdx === 0 ? '✓ BIS principal' : '✓ línea BIS';
      else if (bisTarget) bisState = `no es BIS; la guía prefiere ${slot.bisName}`;
      else bisState = 'no es BIS';
      slot.bisState = bisState;
      slotsOut.push(slot);
      slotDetails.push(slot);

      const famName = familyName[family] || family;
      const head = `ranura ${slotNum}: ${slot.name} ${eff.value} (${curGradeName}, ~${Math.round(cur.cp)} CP)`;
      const bisTxt = bis && bis.label ? `BIS: ${bis.label}` : '';
      const prioTxt = slotNum === 4 ? ' · Línea 4 (prioridad máxima)' : slotNum === 7 ? ' · Línea 7' : '';
      if (bis && !lowPriority) {
        if (!isBis && bisTarget) {
          const detailExtra = bisGain > 0
            ? `+${Math.round(bisGain)} CP estimado.`
            : `el modelo de CP no le da ganancia sobre tu línea actual (${Math.round(cur.cp)} CP), pero la guía la recomienda por su valor PvE${bisTarget.cp === 0 ? ' (estadística que el modelo de CP no cuenta)' : ''}.`;
          actions.push({
            title: `Genus ${famName} · ranura ${slotNum}: cambiar ${slot.name} por ${bisTarget.label} (BIS)`,
            detail: `${bisTxt}${prioTxt}. Mejor opción disponible en esa ranura: ${bisTarget.label} hasta ${bisTarget.value} (${gradeName(bisTarget.grade)}). ${detailExtra}${slotNum === 4 ? ' Empieza por la Línea 4 en grado Único con Auto Analyze.' : ''}`,
            cpGain: Math.round(bisGain), costText: 'Rerol de Genus Insight (material sin coste Kinah público)', estimated: true, family, slot: slotNum, priority: prioRank(slotNum), kind: 'genus-bis',
          });
        } else if (isBis && sameGain > 0) {
          actions.push({
            title: `Genus ${famName} · ranura ${slotNum}: mejorar ${slot.name} ${eff.value} → ${sameBest.value} (${gradeName(sameBest.grade)})`,
            detail: `${bisTxt}${prioTxt}. Ya tienes una línea BIS${curIdx > 0 ? ` (prioridad ${curIdx + 1} de la guía)` : ''}; súbela al grado/valor máximo de esa ranura: +${Math.round(sameGain)} CP estimado.${slotNum === 4 ? ' Usa Auto Analyze con la Línea 4 en grado Único.' : ''}`,
            cpGain: Math.round(sameGain), costText: 'Rerol de Genus Insight (material sin coste Kinah público)', estimated: true, family, slot: slotNum, priority: prioRank(slotNum), kind: 'genus-bis',
          });
        }
      } else if (!bis && gain > 0) {
        // Sin datos de guía para esta ranura: comportamiento anterior.
        actions.push({
          title: `Genus ${famName} · ranura ${slotNum}: ${slot.name} ${eff.value} (${curGradeName})`,
          detail: `Mejor opción posible en esa ranura: ${slot.bestName} hasta ${slot.bestValue} (${slot.bestGrade}) · +${Math.round(gain)} CP estimado.`,
          cpGain: Math.round(gain), costText: 'Rerol de Genus Insight (material sin coste Kinah público)', estimated: true, family, slot: slotNum, priority: prioRank(slotNum),
        });
      }
      slot.detailText = `${head} · ${bisState}${bis ? ` · ${bisTxt}` : ''}${lowPriority ? ' · no prioritaria: la guía recomienda ignorar las ranuras 2 y 8 por su coste' : ''}`;
    }
    currentCp += genCur; potentialCp += genPot;
    const boardNote = gBoard && gBoard.name ? ` · tablero ${gBoard.name}` : '';
    details.push({ type: 'genus', label: `Genus ${familyName[family] || family}${boardNote} · nivel ${gen.level}`, text: `${(gen.effects || []).length} ranuras · ~${Math.round(genCur)} CP actuales · margen de rerol +${Math.round(genPot)} CP`, cp: genCur, gain: genPot });
    for (const sd of slotDetails) if (sd.detailText) details.push({ type: 'slot', label: `Ranura ${sd.slot}`, text: sd.detailText, cp: null, gain: sd.bisGain || null });
  }
  // mascotas por familia
  let petsCat = [];
  try { petsCat = catalogs.pets(); } catch {}
  if (petsCat.length) {
    const ownedMap = new Map(petsOwned.map(p => [String(p.pet), p.level]));
    const fam = {};
    for (const p of petsCat) {
      const f = fam[p.type] || (fam[p.type] = { type: p.type, name: familyName[p.type] || p.type, owned: 0, lv3: 0, total: 0 });
      f.total++;
      if (ownedMap.has(String(p.id))) { f.owned++; if ((ownedMap.get(String(p.id)) || 0) >= 3) f.lv3++; }
    }
    const petDetails = Object.values(fam).filter(f => f.type !== 'special' || f.owned > 0).map(f => `${f.name} ${f.lv3}/${f.total} a nivel 3 (${f.owned} en colección)`).join(' · ');
    details.push({ type: 'pets', label: `Mascotas (${petsOwned.length})`, text: petDetails + '. Las mascotas alimentan el nivel de Genus; sus estadísticas de colección propias se calculan en el sistema Mascotas (colección).' });
  }
  // Orden: primero las que dan CP, luego por prioridad de la guía (Línea 4 > 1/5 > 6/9 > 7 > 2/8).
  actions.sort((a, b) => (Number(b.cpGain > 0) - Number(a.cpGain > 0)) || ((a.priority ?? 99) - (b.priority ?? 99)) || b.cpGain - a.cpGain);
  return {
    id: 'genus', name: 'Genus Insight y mascotas', short: 'Genus', category: 'progression', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(currentCp), potentialCp: Math.round(potentialCp),
    summary: `${rawGenus.length} familias · ${petsOwned.length} mascotas · margen de rerol +${Math.round(potentialCp)} CP`,
    details, actions: actions.slice(0, 6), notes: [
      'Cada línea de Genus se valora con el stat y valor reales (option = id de estadística) y la tabla de CP.',
      'El «margen de rerol» compara tu línea actual con la mejor opción posible de esa ranura en el catálogo (usando el valor máximo); es un techo teórico, no una media.',
      'Líneas BIS de Genus en Global (guía PvE de Kanonxo): Líneas 1 y 5 → Ataque máximo > Ataque adicional; Líneas 2 y 8 → PV % (no prioritarias: demasiado caras); Líneas 3, 6 y 9 → Crítico / Acierto > Daño de fragmento de poder (solo si ya llegas a los topes); Línea 4 → según tablero (Cogni: daño %; Fera: amplificación de arma; Natura: daño JcE > golpe múltiple > Perfecto; Varian: amplificación frontal/trasera; Especial: Golpe demoledor sin alternativa); Línea 7 → Tolerancia al daño (JcE) > Aguante.',
      ...(gCommon.steps || []).map(x => 'Guía: ' + x),
      'Las acciones nuevas proponen la línea BIS de la guía para cada ranura; el CP mostrado es el del modelo empírico (algunas estadísticas BIS como la Tolerancia al daño JcE no dan CP en el modelo, pero la guía las recomienda por su valor PvE).',
      'El coste de los materiales de rerol de Genus no tiene precio Kinah público.',
    ],
    meta: { slots: slotsOut, familyIcons: (() => {
      const out = {}; try { for (const p of catalogs.pets()) { if (p && p.type && p.ic && !out[p.type]) out[p.type] = catalogIconUrl(p.ic); } } catch {}
      return out;
    })() },
  };
}

// ---------------------------------------------------------------- Mascotas (colección)
function petCollectionSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  let owned = Array.isArray(char.petsOwned) ? char.petsOwned : [];
  let collectionSource = 'personaje';
  if (!owned.length && char.source === 'custom') {
    try {
      const local = ql.loadCharacters().map(c => c.raw?.pets || []).sort((a, b) => b.length - a.length)[0] || [];
      if (local.length) { owned = local; collectionSource = 'cuenta-local'; }
    } catch {}
  }
  if (!owned.length) return { id: 'mascotas', name: 'Mascotas (colección)', short: 'Mascotas', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false, currentCp: null, potentialCp: null, summary: 'Sin datos de mascotas (solo personajes locales de Questlog o cuenta local de referencia).', details: [], actions: [], notes: [] };
  let petsCat = [];
  try { petsCat = catalogs.pets(); } catch {}
  const petMap = new Map(petsCat.map(p => [String(p.id), p]));
  const numOf = (v) => typeof v === 'object' && v !== null ? (Number(v.value) || 0) : (Number(v) || 0);
  const statsFor = (p, level) => {
    const lv = Math.max(1, Math.min(3, Number(level) || 1));
    // El catálogo guarda los totales por nivel en ench (nivel 2, 3) y el nivel 1 en main.
    if (lv >= 2 && Array.isArray(p.ench) && p.ench.length) {
      const e = p.ench.reduce((best, x) => (Number(x.l) <= lv && (!best || Number(x.l) > Number(best.l)) ? x : best), null);
      if (e && e.st) {
        const out = {};
        for (const [k, v] of Object.entries(e.st)) out[k] = (out[k] || 0) + numOf(v);
        return out;
      }
    }
    const out = {};
    for (const s of p.main || []) if (s && s.id) out[s.id] = (out[s.id] || 0) + (Number(s.value) || 0);
    return out;
  };
  const famNames = { intellect: 'Intelecto', feral: 'Feral', nature: 'Naturaleza', trans: 'Transformación', special: 'Especial' };
  let currentCp = 0, potentialCp = 0, counted = 0, maxed = 0;
  const byFam = {}, petRows = [];
  for (const op of owned) {
    const cat = petMap.get(String(op.pet)); if (!cat) continue;
    const level = Math.max(1, Math.min(3, Number(op.level) || 1));
    const curR = qlStats.cpForQlStats(statsFor(cat, level), CP);
    const maxR = qlStats.cpForQlStats(statsFor(cat, 3), CP);
    const nextR = level < 3 ? qlStats.cpForQlStats(statsFor(cat, level + 1), CP) : null;
    const nextGain = nextR ? Math.max(0, Math.round(nextR.cp - curR.cp)) : 0;
    const fullGain = Math.max(0, Math.round(maxR.cp - curR.cp));
    const hasStats = curR.cp > 0 || maxR.cp > 0;
    if (hasStats) counted++;
    if (level >= 3) maxed++;
    currentCp += curR.cp; potentialCp += fullGain;
    const fam = cat.type || 'special';
    const famIcon = cat.ic ? catalogIconUrl(cat.ic) : null;
    if (!byFam[fam]) byFam[fam] = { fam, owned: 0, withStats: 0, currentCp: 0, potentialCp: 0, icon: null };
    if (!byFam[fam].icon && famIcon) byFam[fam].icon = famIcon;
    byFam[fam].owned++; if (hasStats) byFam[fam].withStats++;
    byFam[fam].currentCp += curR.cp; byFam[fam].potentialCp += fullGain;
    petRows.push({ id: cat.id, name: cat.name, type: fam, level, cp: Math.round(curR.cp), nextGain, fullGain, parts: curR.parts, icon: famIcon });
  }
  petRows.sort((a, b) => b.nextGain - a.nextGain || b.fullGain - a.fullGain || b.cp - a.cp);
  const details = [
    { type: 'info', label: 'Resumen', text: `${owned.length} mascotas (${collectionSource === 'cuenta-local' ? 'colección de la cuenta Questlog' : 'colección del personaje'}) · ${counted} con estadísticas · ${maxed} a nivel 3 · ~${Math.round(currentCp)} CP actuales · margen +${Math.round(potentialCp)} CP.` },
  ];
  for (const f of Object.values(byFam).filter(x => x.withStats > 0).sort((a, b) => b.currentCp - a.currentCp)) {
    details.push({ type: 'pets', label: `Familia ${famNames[f.fam] || f.fam} (${f.owned} mascotas, ${f.withStats} con stats)`, text: `~${Math.round(f.currentCp)} CP actuales · margen +${Math.round(f.potentialCp)} CP al nivel 3.` });
  }
  const top = [...petRows].filter(p => p.cp > 0).sort((a, b) => b.cp - a.cp).slice(0, 8);
  if (top.length) details.push({ type: 'info', label: 'Mascotas con más CP', text: top.map(p => `${p.name} Nv.${p.level} (~${p.cp} CP${p.nextGain > 0 ? `, sig. +${p.nextGain}` : ''})`).join(' · ') });
  const actions = petRows.filter(p => p.nextGain > 0).sort((a, b) => b.nextGain - a.nextGain).slice(0, 6).map(p => ({
    title: `Subir ${p.name} a nivel ${p.level + 1}`,
    detail: `Mascota ${famNames[p.type] || p.type} · nivel ${p.level} → ${p.level + 1} (máx. 3) · +${p.nextGain} CP por este nivel · techo nivel 3: +${p.fullGain} CP.`,
    cpGain: p.nextGain, costText: 'Almas / alimento de mascota (sin coste Kinah público)', estimated: true,
  }));
  return {
    id: 'mascotas', name: 'Mascotas (colección)', short: 'Mascotas', category: 'progression', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(currentCp), potentialCp: Math.round(potentialCp),
    summary: `${owned.length} mascotas · ${counted} con stats · ~${Math.round(currentCp)} CP · margen +${Math.round(potentialCp)} CP`,
    details, actions, notes: [
      'Cada mascota de la colección aporta las estadísticas de su familia (Intelecto: PV/Crítico/Fuerza; Naturaleza: Crítico/Acierto/Precisión; Feral: Acierto/…; Transformación: Evasión/Constitución…) según su nivel 1-3.',
      'El CP se calcula con las tablas de mascotas de atreia.app aplicadas a tu contexto; las estadísticas que el modelo Global no cuenta (velocidad de montura, poder de vuelo, etc.) valen 0 CP.',
      'El margen es el techo teórico subiendo todas las mascotas con estadísticas a nivel 3; el alimento/almas de mascota no tienen coste Kinah público.',
      collectionSource === 'cuenta-local' ? 'Personaje importado: se usa la colección de mascotas de la cuenta local de Questlog como referencia.' : null,
    ].filter(Boolean),
    meta: { owned: owned.length, counted, maxed, collectionSource, byFamily: Object.values(byFam), pets: petRows.slice(0, 60) },
  };
}

// ---------------------------------------------------------------- Líneas de vinculación (alma) y Soul Add
function soulAddSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const actions = [], details = [];
  let potentialCp = 0, count = 0, costKinah = 0, missingItem = 0;
  let totalSoulCp = 0, totalSoulLines = 0, cpSoulLines = 0, piecesWithLines = 0, tablePieces = 0, modelPieces = 0;
  const usedTiers = new Set();
  const pctTxt = (v) => (Math.round(Number(v) * 10) / 10).toLocaleString('es-ES') + ' %';
  const bestTxt = (sa, n = 3) => {
    const list = (sa.best && sa.best.length) ? sa.best : (sa.options || []).filter(o => o.givesCp).slice(0, n);
    return list.slice(0, n).map(o => `${o.label} +${Math.round(o.cpAvg)} CP${o.chance != null ? ` (${pctTxt(o.chance)})` : ''}`).join(', ');
  };
  for (const g of char.gear || []) {
    const cat = catalogs.equipmentItem(g.itemId);
    let soul = null;
    try { soul = builder.analyzeSoulLines(g, cat, CP); } catch {}
    if (soul) {
      if (soul.table && soul.table.source === 'tabla') { tablePieces++; if (soul.table.tier) usedTiers.add(soul.table.tier.label); }
      else if (soul.totalLines > 0) modelPieces++;
    }
    if (soul && soul.totalLines > 0) {
      piecesWithLines++; totalSoulCp += soul.totalCp || 0; totalSoulLines += soul.totalLines || 0; cpSoulLines += soul.cpLines || 0;
    }
    const sa = (soul && soul.soulAdd) || g.soulAdd;
    if (!sa || sa.alreadyAdded) continue;
    count++;
    const gain = Math.max(0, sa.estimatedCp || 0);
    potentialCp += gain;
    costKinah += sa.cost?.kinah || 0;
    let costText = `${Math.round((sa.cost?.kinah || 0) / 1000)} K Kinah` + (sa.cost?.materials?.length ? ' + ' + sa.cost.materials.map(m => `${m.need || Math.ceil(m.expected)} × ${m.name.replace(/\(vinculado\)/i, '').trim()}`).join(' + ') : '');
    const inv = ctx.inventoryKnown ? (ctx.inventory.get(Number(sa.cost?.materials?.[0]?.id || 536900001)) || 0) : null;
    if (ctx.inventoryKnown && sa.cost?.materials?.length) { const need = Math.ceil(sa.cost.materials[0].expected); if (inv < need) { missingItem++; costText += ` · tienes ${inv} (faltan ${need - inv})`; } }
    const opts = sa.options || [];
    const withCp = opts.filter(o => o.givesCp);
    const withoutCp = opts.filter(o => !o.givesCp);
    const best = (sa.best && sa.best.length ? sa.best[0] : withCp[0]) || null;
    const topTxt = bestTxt(sa);
    const srcTxt = sa.source === 'tabla' && sa.tier ? ` (${sa.tier.label})` : '';
    const optTxt = opts.length
      ? `${withCp.length}/${opts.length} líneas posibles dan CP (media +${Math.round(gain)} CP; si toca línea con CP: +${sa.avgIfCp || 0} CP)${topTxt ? ' · mejores: ' + topTxt : ''}${withoutCp.length ? ' · sin CP: no están en la tabla de soulbind' : ''}`
      : 'ganancia aleatoria entre las subestadísticas posibles del objeto';
    details.push({ type: 'souladd', label: `${g.slotLabel} · ${g.name}`, text: `Sin línea de alma adicional${srcTxt} · ganancia media estimada +${Math.round(gain)} CP · ${optTxt} · ${costText}`, cp: 0, gain, withCpCount: withCp.length, totalOptions: opts.length });
    actions.push({
      title: `Añadir línea de alma a ${g.name}`,
      detail: `${sa.source === 'tabla' && sa.tier ? `Tabla de soulbind (${sa.tier.label}) · ` : ''}Coste fijo · ${opts.length ? `${withCp.length} de ${opts.length} líneas posibles dan CP (media +${Math.round(gain)} CP; si toca línea con CP: +${sa.avgIfCp || 0} CP).${topTxt ? ` Mejores: ${topTxt}.` : ''}` : 'ganancia aleatoria entre las subestadísticas posibles del objeto.'}`,
      cpGain: Math.round(gain), costText, costKinah: sa.cost?.kinah || null, estimated: true, kind: 'soul-add', slot: g.slot, slotLabel: g.slotLabel, itemName: g.name,
      fromLabel: null, toLabel: best ? best.label : null, chance: best && best.chance != null ? best.chance : null,
      targetCpAvg: best ? Math.round(best.cpAvg) : null, avgGain: Math.round(gain), withCpCount: withCp.length, optionsCount: opts.length,
      icon: g.icon || catalogIconUrl(cat && cat.ic) || null, grade: gradeClassOf(g.grade || (cat && cat.g)),
    });
  }
  const tiersTxt = [...usedTiers].join(', ');
  const soulInfoDetail = {
    type: 'info', label: 'Líneas de vinculación actuales',
    text: `Tus ${piecesWithLines} pieza(s) con líneas suman +${Math.round(totalSoulCp)} CP según la tabla de soulbind${tiersTxt ? ` (${tiersTxt})` : ''}: ${cpSoulLines} de ${totalSoulLines} líneas dan CP; las que no están en la tabla (PV, MP, bloqueo, ataque trasero/frontal, evasión, resistencias, regeneración…) no suman${modelPieces ? `; ${modelPieces} pieza(s) fuera de la tabla (IL < 86 o sin tabla, p. ej. pulseras) se valoran con el modelo empírico` : ''}.`,
  };
  const baseNotes = [
    'El CP de cada línea de alma sale de la tabla «Soulbind Stat Scaling» (Aion 2): mide el CP real que da cada estadística según la ranura, el tipo de pieza (IL 86, 86/98/110/126 mejorado) y la tirada. Las estadísticas que no están en la tabla (PV, MP, bloqueo, ataque trasero/frontal, evasión, resistencias, regeneración…) no suman CP.',
    'Cada pieza elige su columna por su nivel de objeto: IL 86 sin mejorar → «86 IL Gear»; IL 86 mejorada (+15 o ampliada) → «86 IL Gear Enhanced»; IL 98/110/126 → su columna «Enhanced»; IL intermedias (94, 102, 118…) → interpoladas entre las dos más cercanas. Las piezas por debajo de IL 86 o sin tabla (pulseras) usan el modelo empírico de atreia.app.',
    'Soul Add: la línea adicional es aleatoria; se muestra la media simple entre todas las líneas posibles del objeto (las que no dan CP cuentan 0) y, aparte, la media si toca línea con CP. El % de cada línea es su probabilidad en la tabla y sirve para ver cuáles son las buenas; la media no se pondera por ella.',
    'Líneas ideales PvE (guía de Kanonxo), marcadas con «Guía» en el detalle de cada pieza: arma/guardia → Amplificación de daño > Velocidad de combate > Amplificación de arma > Fuerza > Golpe múltiple > Precisión > Ataque; casco y capa → Doble oportunidad, Aumento de ataque, Ataque; hombreras → Doble oportunidad, Amplificación de crítico, Ataque; peto → Perfecto, Amplificación de daño, Ataque; grebas → Aumento de ataque, Perfecto, Tolerancia al daño, Ataque; guantes → Perfecto, Velocidad de combate, Ataque; botas → Perfecto, Velocidad de movimiento, Ataque; collar → Velocidad de combate, Fuerza, Ataque (y Acierto si hace falta); pendientes → Velocidad de movimiento, Fuerza, Precisión, Ataque (y Acierto si hace falta); anillos → Fuerza, Precisión, Ataque. El resto suelen ser habilidades (pasivas en armadura/accesorios, activas en anillos). El orden de la guía prioriza rareza de la tirada, no valor de daño.',
    'Habilidades: una línea de habilidad activa da +200 CP por nivel (armas, guardia y anillos) y una pasiva +100 CP (armaduras y accesorios).',
    'Coste de catálogo: Kinah + Piedra filosofal: Revelación (vinculada).',
  ];
  if (!count) {
    return { id: 'souladd', name: 'Líneas de alma · añadir (Soul Add)', short: 'Soul Add', category: 'equipment', status: 'ok', quantifiable: false, countInTotal: false, currentCp: Math.round(totalSoulCp), potentialCp: 0, summary: 'Todas las piezas con opción ya tienen su línea de alma adicional añadida.', details: [soulInfoDetail, { type: 'info', label: 'Líneas de alma', text: 'No quedan piezas por añadir (todas las que permiten Soul Add ya lo tienen).' }], actions: [], notes: baseNotes, meta: { count, costKinah, missingItem, totalSoulCp: Math.round(totalSoulCp), totalSoulLines, cpSoulLines, tablePieces, modelPieces, tiers: [...usedTiers] } };
  }
  actions.sort((a, b) => b.cpGain - a.cpGain);
  return {
    id: 'souladd', name: 'Líneas de alma · añadir (Soul Add)', short: 'Soul Add', category: 'equipment', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(totalSoulCp), potentialCp: Math.round(potentialCp),
    summary: `${count} pieza(s) sin línea de alma adicional · ganancia media estimada +${Math.round(potentialCp)} CP · ${Math.round(costKinah / 1000)} K Kinah`,
    details: [soulInfoDetail, ...details], actions: actions.slice(0, 6), notes: baseNotes,
    meta: { count, costKinah, missingItem, totalSoulCp: Math.round(totalSoulCp), totalSoulLines, cpSoulLines, tablePieces, modelPieces, tiers: [...usedTiers] },
  };
}

// ---------------------------------------------------------------- Rolear líneas de alma (Sync/Reset)
// Qué líneas de alma conviene cambiar (Sync con Synch Stones o Reset con Soul Codex: Reset) según
// la guía PvE (líneas ideales por ranura), el CP de la tabla de soulbind y el % de salida.
function soulRollSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const actions = [], details = [];
  let margin = 0, piecesWithRoll = 0, piecesOk = 0, linesBad = 0, piecesWithLines = 0, piecesCovered = 0;
  const tiers = new Set();
  const pctTxt = (v) => (v != null ? (Math.round(Number(v) * 10) / 10).toLocaleString('es-ES') + ' %' : '—');
  for (const g of char.gear || []) {
    const cat = catalogs.equipmentItem(g.itemId);
    let soul = null;
    try { soul = builder.analyzeSoulLines(g, cat, CP); } catch {}
    if (!soul || !soul.totalLines) continue;
    piecesWithLines++;
    const rr = soul.reroll;
    if (!rr) continue;
    piecesCovered++;
    if (soul.table && soul.table.tier) tiers.add(soul.table.tier.label);
    const bindNote = rr.bindRate != null && rr.bindRate < 100 ? ` Tasa de vinculación ${Math.round(rr.bindRate * 10) / 10} %: Bind (Soul Codex) sube el valor de las líneas actuales antes de rolear.` : '';
    if (rr.suggestions.length) {
      piecesWithRoll++;
      linesBad += rr.bad.length;
      margin += rr.margin;
      const top = rr.suggestions[0];
      const others = rr.suggestions.slice(1, 3).map(x => `${x.from.label} → ${x.target.label} (${x.target.chance != null ? pctTxt(x.target.chance) + ' de salida; ' : ''}+${Math.round(x.gainAvg)} CP med.)`).join(' · ');
      const targetTxt = top.target.kind === 'skill'
        ? 'Relleno de habilidad que admite la guía («el resto, habilidades»).'
        : `Prioridad ${top.target.guideRank + 1} de la guía para ${rr.guideLabel || g.slotLabel}.`;
      actions.push({
        title: `Rolear en ${g.slotLabel} (${g.name}): cambiar ${top.from.label} por ${top.target.label}`,
        detail: `Línea a cambiar: ${top.from.label} ${top.from.valueText} (${top.from.cp} CP${top.from.cp === 0 ? ' · no da CP en la tabla' : ''}${top.from.ideal === false ? ' · no ideal' : ''}). Busca: ${top.target.label} (media +${top.target.cpAvg} CP, máx. +${top.target.cpMax} CP; ${pctTxt(top.target.chance)} de salida). ${targetTxt}${others ? ` Otros cambios: ${others}.` : ''}${rr.bad.length > rr.suggestions.length ? ` Tienes ${rr.bad.length} líneas no ideales; el resto no mejora el CP con las ideales disponibles.` : ''}${bindNote} Usa Sync (Synch Stones: tira una sola línea) o Reset (Soul Codex: Reset: tira todas).`,
        cpGain: Math.round(top.gainAvg), costText: 'Synch Stone / Soul Codex: Reset (coste Kinah no público)', estimated: true,
        kind: 'soul-reroll', slot: g.slot, slotLabel: g.slotLabel, itemName: g.name,
        fromLabel: top.from.label, toLabel: top.target.label, chance: top.target.chance != null ? top.target.chance : null,
        targetCpAvg: Math.round(top.target.cpAvg), targetCpMax: top.target.cpMax != null ? top.target.cpMax : null,
        icon: g.icon || catalogIconUrl(cat && cat.ic) || null, grade: gradeClassOf(g.grade || (cat && cat.g)),
      });
      details.push({ type: 'soulroll', label: `${g.slotLabel} · ${g.name}`, text: `${rr.text}${bindNote}`, cp: null, gain: Math.round(rr.margin) });
    } else {
      piecesOk++;
      details.push({ type: 'soulroll', label: `${g.slotLabel} · ${g.name}`, text: `${rr.text}${bindNote}`, cp: null, gain: 0 });
    }
  }
  actions.sort((a, b) => b.cpGain - a.cpGain);
  const tierTxt = [...tiers].join(', ');
  const notes = [
    'Criterio: se compara cada línea actual con las líneas ideales PvE de la guía de Kanonxo para esa ranura y con el CP de la tabla de soulbind (a tu etapa de engranaje). Las líneas que no son ideales y dan poco o ningún CP son las candidatas a cambiar; los objetivos son las líneas ideales que faltan, con su CP medio (tirada media) y su % de salida.',
    'Solo se proponen cambios que dan más CP que la línea actual: las tiradas son aleatorias y el % indicado es la probabilidad de que salga esa línea en una tirada (Sync o Soul Add). Si tus líneas no ideales ya dan más CP que las ideales que faltan, se indica y no se propone gastar.',
    'Sync rerolea una sola línea (Synch Stones); Reset rerolea todas a la vez (Soul Codex: Reset). Las líneas de habilidad (activas +200 CP/nivel, pasivas +100 CP/nivel) son el relleno que admite la guía en armaduras, accesorios y anillos; en armas/guardia no son línea ideal pero tampoco se marcan para cambiar.',
    'La lista ideal de la guía está ordenada por rareza de la tirada, no por valor de daño; por eso el objetivo recomendado es el que más CP medio da de las ideales que faltan. La tasa de vinculación (Bind) sube el valor de las líneas actuales sin cambiarlas: si es baja, Bind primero.',
    'El margen estimado suma las ganancias medias de los cambios propuestos (si las tiradas salen a valor medio). Los costes de Synch Stones y Soul Codex: Reset no tienen precio Kinah público en el catálogo.',
  ];
  const summary = piecesWithRoll
    ? `${piecesWithRoll} pieza(s) con líneas a rolear (${linesBad} línea(s) no ideales) · margen estimado +${Math.round(margin)} CP${tierTxt ? ` · ${tierTxt}` : ''}`
    : (piecesWithLines ? 'Todas las líneas de alma son ideales o aceptables: no hace falta rolear.' : 'Sin líneas de alma que analizar.');
  return {
    id: 'soulroll', name: 'Líneas de alma · qué rolear (Sync/Reset)', short: 'Rolear alma', category: 'equipment',
    status: 'ok', quantifiable: true, countInTotal: true, currentCp: null, potentialCp: Math.round(margin),
    summary, details: [{ type: 'info', label: 'Qué rolear', text: piecesCovered ? `Analizadas ${piecesCovered} pieza(s) con líneas (cubiertas por la tabla de soulbind y la guía PvE): ${piecesWithRoll} con cambios recomendados, ${piecesOk} ya óptimas o sin mejora de CP.${tierTxt ? ` Etapas: ${tierTxt}.` : ''}` : 'Ninguna pieza con líneas está cubierta por la tabla de soulbind y la guía.' }, ...details], actions: actions.slice(0, 10), notes,
    meta: { piecesWithRoll, piecesOk, piecesCovered, linesBad, margin: Math.round(margin), tiers: [...tiers] },
  };
}

// ---------------------------------------------------------------- Potencial de Abismo (PvP)
function pvpSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const actions = [], details = [];
  let potentialCp = 0, abyss = 0, steps = 0;
  const perGear = [];
  for (const g of char.gear || []) {
    for (const st of g.pvpSteps || []) {
      const cost = st.cost || {};
      if (!cost.supported) continue;
      steps++;
      const gain = st.cpDelta || 0; potentialCp += gain; abyss += cost.abyssPoints || 0;
      const stone = (cost.materials || []).find(m => m.id === 537030001);
      const haveAP = ctx.inventoryKnown ? (ctx.inventory.get(930100003) || 0) : null;
      if (gain > 0) actions.push({
        title: `${g.name} → ${st.toLabel}`,
        detail: `Coste por intento: 100% de éxito · 100.000 Puntos de Abismo + ${stone ? Math.ceil(stone.expected) : '—'} × Piedra de amplificación de potencial: Abismo (único). Efecto PvP: ${st.diffText || '—'}.`,
        cpGain: gain, costText: `${Math.round(cost.abyssPoints || 0).toLocaleString('es-ES')} P. Abismo + ${stone ? Math.ceil(stone.expected) : 0} piedra(s)`, kind: 'abyss', estimated: true,
      });
      perGear.push({ slotLabel: g.slotLabel, item: g.name, to: st.toLabel, cp: gain, abyss: cost.abyssPoints || 0, stoneNeed: stone ? Math.ceil(stone.expected) : 0 });
    }
  }
  if (!steps) return { id: 'pvp', name: 'Potencial de Abismo (PvP)', short: 'PvP Abismo', category: 'pvp', status: 'ok', quantifiable: false, countInTotal: false, currentCp: null, potentialCp: 0, summary: 'Sin pasos de Potencial de Abismo disponibles para estas piezas.', details: [], actions: [], notes: [] };
  const haveAP = ctx.inventoryKnown ? (ctx.inventory.get(930100003) || 0) : null;
  details.push({ type: 'info', label: 'Puntos de Abismo', text: `Necesarios para todos los pasos: ${Math.round(abyss).toLocaleString('es-ES')} · ${haveAP != null ? `tienes ${haveAP.toLocaleString('es-ES')}` : 'inventario no disponible'} · ${steps} pasos.` });
  perGear.sort((a, b) => (a.abyss / Math.max(1, a.cp)) - (b.abyss / Math.max(1, b.cp)));
  return {
    id: 'pvp', name: 'Potencial de Abismo (PvP)', short: 'PvP Abismo', category: 'pvp', status: 'ok', quantifiable: true, countInTotal: false,
    currentCp: null, potentialCp: Math.round(potentialCp),
    summary: `${steps} mejoras PvP · ~${Math.round(potentialCp)} CP en el modelo Global (las stats PvP no cuentan CP) · ${Math.round(abyss).toLocaleString('es-ES')} P. de Abismo`,
    details, actions: actions.slice(0, 5), notes: [
      'El modelo de CP Global (atreia.app) no cuenta las estadísticas PvP (Ataque/Defensa PvP %, crítico PvP…): por eso las mejoras de Potencial de Abismo muestran ~0 CP. Sirven para PvP, no para subir CP ni para los requisitos de PvE.',
      'Cada paso consume 100.000 Puntos de Abismo + Piedra de amplificación de potencial: Abismo (único) (vinculada).',
      'El nivel de Potencial actual se toma de Questlog en personajes locales; en importados se asume 0.',
    ],
    meta: { perGear, abyss, haveAP },
  };
}

// ---------------------------------------------------------------- Habilidades y estigmas
const SKILL_LEVEL_CAP = 20;
const SKILL_POINTS_CAP = 10;
const SKILL_RING_CAP = 2;
const SKILL_DAEV_FALLBACK = 4;
const SKILL_ROLE_BY_CLASS = { templar: 'tank', cleric: 'healer', chanter: 'healer' };
const SKILL_OFF_TOKENS = new Set(['AmplifyFrontAttack', 'PvEAmplifyDamage', 'PvPAmplifyDamage', 'AmplifyBackAttack', 'AmplifyCriticalDamage', 'DamageRatio', 'Attack', 'Critical', 'Accuracy', 'ShockPropertyAccuracy', 'HardHit', 'CombatSpeed', 'APMax', 'PvEDecreaseDamage', 'PvESKillHPDrain', 'DoubleChance', 'MultiHit', 'SkillCritical', 'SkillCriticalDamage', 'Penetration', 'CriticalDamage']);
const SKILL_DEF_TOKENS = new Set(['DefenseRatio', 'Block', 'Evasion', 'HPMax', 'MaxHPRatio', 'AbnormalResistance', 'DecreaseWeaponBlock', 'DamageReduce', 'PvEDecreaseDamageTaken', 'Tolerance']);
const SKILL_SUP_TOKENS = new Set(['MPMax', 'BattleMPRegen', 'BattleHPRegen', 'HpHealGetReduce', 'HpPotionRate', 'Heal', 'Healing']);
const skillNorm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SKILL_OFF_RE = /dano|ataque|critic|golpe|precision|acierto|multigolpe|penetracion|\bira\b|furia|velocidad de combate|amplificacion de dano|poder/;
const SKILL_DEF_RE = /defensa|bloqueo|\bvida\b|evasion|tolerancia|resistencia|recibe menos|reduce el dano|dano recibido|absorbe|aguante/;
const SKILL_SUP_RE = /curacion|curado|recupera|mana|aliado|companero|resurreccion|bendicion|escudo|santuario|purifica/;

function skillKindLabel(type) {
  return type === 'stigma' ? 'Estigma' : type === 'passive' ? 'Habilidad pasiva' : 'Habilidad activa';
}
function skillCardHint(type) {
  return type === 'passive' ? 'Cáliz + Campana/Espejo' : 'Cáliz + Pergamino/Brújula';
}
// Nodos Daevanion que dan +1 nivel a una habilidad concreta. Se leen del catálogo (nodo -> habilidad)
// y de los nodos abiertos del personaje para saber cuántos niveles ya aporta Daevanion y cuántos quedan.
function skillDaevanionMap(char) {
  const openMap = char.daevanionOpen || {};
  const keys = Object.keys(openMap);
  const group = keys.length ? String(keys[0]).charAt(0) : null;
  const openSet = new Set();
  for (const arr of Object.values(openMap)) for (const id of arr || []) openSet.add(String(id));
  const nodes = [];
  try {
    for (const n of (catalogs.daevanion().nodes || [])) {
      if (n.type !== 'skilllevel') continue;
      for (const e of n.effect || []) {
        if (e.t !== 'skill_level' || !e.skill) continue;
        nodes.push({ id: String(n.id), board: String(n.boardId || ''), skill: String(e.skill), inc: Number(e.inc) || 1 });
      }
    }
  } catch {}
  const groupNodes = group ? nodes.filter(n => n.board.charAt(0) === group) : [];
  const known = groupNodes.length > 0;
  const maxBy = {}, openBy = {};
  for (const n of groupNodes) {
    maxBy[n.skill] = (maxBy[n.skill] || 0) + n.inc;
    if (openSet.has(n.id)) openBy[n.skill] = (openBy[n.skill] || 0) + n.inc;
  }
  return { known, maxOf: (id) => maxBy[String(id)] || 0, openOf: (id) => openBy[String(id)] || 0 };
}
// Cartas Arcana equipadas (ranuras 41-46). Cada carta aporta líneas base por grado (Común 1, Raro 2,
// Épico 3, Único 4) más 1 nivel de habilidad por cada mejora (+N). No sabemos a qué habilidades las
// asigna la API, pero sí cuántos niveles de habilidad lleva puestos el personaje.
function skillArcanaCards(char) {
  let eqCat = {};
  try { eqCat = catalogs.equipment() || {}; } catch {}
  const out = [];
  for (const g of char.gear || []) {
    const slot = Number(g.slot);
    const cat = eqCat[String(g.itemId)];
    const kindRaw = String(cat?.sc || '').toLowerCase();
    const isArc = (slot >= 41 && slot <= 46) || !!cat?.arc;
    if (!isArc) continue;
    const kind = (kindRaw === 'libra' || kindRaw === 'scales') ? 'libra' : kindRaw;
    if (!ARCANA_KIND_LABEL[kind]) continue;
    const grade = Number(cat?.g) || 0;
    const lines = Number(cat?.ei?.sk) || ({ 11: 1, 21: 2, 31: 3, 41: 4 }[grade] || 0);
    const level = Number(g.currentParam) || 0;
    const maxLevel = Math.max(1, Number(g.maxParam) || Number(cat?.arc?.max) || 5);
    out.push({
      slot, kind, kindLabel: ARCANA_KIND_LABEL[kind], name: cat?.n || g.name || 'Arcana', grade,
      lines, level, maxLevel, points: lines + level,
    });
  }
  return out.sort((a, b) => a.slot - b.slot);
}
// Afinidad de una pasiva con el rol del personaje, a partir de las estadísticas que toca (catálogo)
// y de su descripción.
function skillPassiveAffinity(c, role) {
  const tokens = Array.isArray(c?.st) ? c.st : [];
  const d = skillNorm(c?.desc || '');
  const off = (tokens.some(t => SKILL_OFF_TOKENS.has(t)) ? 1 : 0) + (SKILL_OFF_RE.test(d) ? 1 : 0);
  const def = (tokens.some(t => SKILL_DEF_TOKENS.has(t)) ? 1 : 0) + (SKILL_DEF_RE.test(d) ? 1 : 0);
  const sup = (tokens.some(t => SKILL_SUP_TOKENS.has(t)) ? 1 : 0) + (SKILL_SUP_RE.test(d) ? 1 : 0);
  const util = /resurrecc|convierte .*mana.*vida/.test(d);
  let aligned = false;
  if (role === 'dps') aligned = off > 0 && off >= def && sup === 0 && !util;
  else if (role === 'tank') aligned = def > 0 && !util;
  else aligned = (sup > 0 || def > 0) && !util;
  return { off, def, sup, util, aligned };
}

function skillsSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const skills = Array.isArray(char.skills) ? char.skills : [];
  const nodata = (summary) => ({ id: 'skills', name: 'Habilidades y estigmas', short: 'Habilidades', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false, currentCp: null, potentialCp: 0, summary, details: [], actions: [], notes: [] });
  if (!skills.length) return nodata('Sin datos de habilidades.');
  let cat = [];
  try { cat = catalogs.skills(); } catch {}
  const catMap = new Map(cat.map(s => [String(s.id), s]));
  const LEVEL_CAP = SKILL_LEVEL_CAP;
  const slots = cp.STIGMA_SLOTS || 4;
  const role = SKILL_ROLE_BY_CLASS[String(char.classId || '').toLowerCase()] || 'dps';
  const roleLabel = role === 'tank' ? 'tanque' : role === 'healer' ? 'sanador/soporte' : 'DPS';
  const daev = skillDaevanionMap(char);
  const cards = skillArcanaCards(char);
  const arcanaPts = cards.reduce((n, c) => n + c.points, 0);

  const rows = skills.map(s => {
    const id = String(s.skill);
    const c = catMap.get(id);
    if (!c) return null;
    const type = String(c.type || s.category || '').toLowerCase();
    if (!['active', 'passive', 'stigma'].includes(type)) return null;
    const level = Number(s.level) || 0;
    if (level <= 0) return null;
    const isStigma = type === 'stigma';
    const daevMax = isStigma ? 0 : (daev.known ? (daev.maxOf(id) || SKILL_DAEV_FALLBACK) : SKILL_DAEV_FALLBACK);
    const daevOpen = isStigma ? 0 : (daev.known ? Math.min(daevMax, daev.openOf(id)) : null);
    const effDaevOpen = daevOpen == null ? daevMax : daevOpen;
    const daevPending = Math.max(0, daevMax - (daevOpen == null ? daevMax : daevOpen));
    const capNoArcana = isStigma ? LEVEL_CAP : Math.min(LEVEL_CAP, SKILL_POINTS_CAP + daevMax + SKILL_RING_CAP);
    const arcanaMin = isStigma ? 0 : Math.max(0, level - (SKILL_POINTS_CAP + effDaevOpen + SKILL_RING_CAP));
    const cpAt = (lv) => isStigma ? cp.stigmaCp(lv, CP) : cp.skillCp(type === 'passive', lv, CP);
    const cur = cpAt(level);
    const nextGain = level < LEVEL_CAP ? Math.max(0, Math.round(cpAt(level + 1) - cur)) : 0;
    const gainNoArcana = level < capNoArcana ? Math.max(0, Math.round(cpAt(capNoArcana) - cur)) : 0;
    const arcanaStart = Math.max(level, capNoArcana);
    const gainWithArcana = isStigma || level >= LEVEL_CAP ? 0 : Math.max(0, Math.round(cpAt(LEVEL_CAP) - cpAt(arcanaStart)));
    const toCap = level < LEVEL_CAP ? Math.max(0, Math.round(cpAt(LEVEL_CAP) - cur)) : 0;
    const nextMsRaw = (Array.isArray(c.ms) ? c.ms : []).find(m => Number(m.lv) > level && Number(m.lv) <= LEVEL_CAP) || null;
    const nextMsJump = nextMsRaw ? Math.max(0, Math.round(cpAt(Number(nextMsRaw.lv)) - cpAt(Number(nextMsRaw.lv) - 1))) : 0;
    const needsArcana = !isStigma && level >= capNoArcana && level < LEVEL_CAP;
    const kind = c.kind || (type === 'passive' ? 'passive' : 'utility');
    const scales = c.scales === true;
    const specCount = Array.isArray(s.specializations) ? s.specializations.length : 0;
    const costArr = Array.isArray(c.cost) ? c.cost : [];
    const pointCost = level < SKILL_POINTS_CAP && costArr[level] != null ? Number(costArr[level]) : null;
    const ringRoom = Math.max(0, capNoArcana - Math.max(level, SKILL_POINTS_CAP + effDaevOpen));
    // --- rentabilidad para este personaje ---
    let score = 0, advice = '';
    if (type === 'active') {
      if (!s.equipped) { score = 0; advice = 'activa sin equipar: no cuenta para CP ni se usa'; }
      else {
        const base = { damage: 52, hybrid: 54, heal: role === 'healer' ? 54 : 44, buff: 44, utility: 28 }[kind] ?? 28;
        const invested = level >= 8 || (daevOpen || 0) > 0 || arcanaMin > 0;
        score = (base >= 44 && !invested) ? 38 : base;
        advice = (base >= 44 && !invested)
          ? (kind === 'damage' ? 'activa equipada de daño, pero sin invertir todavía (Nv. bajo y sin nodos Daevanion): no compensa ahora'
            : kind === 'heal' || kind === 'hybrid' ? 'activa equipada de sanación, pero sin invertir todavía (Nv. bajo y sin nodos Daevanion): no compensa ahora'
            : 'activa equipada de apoyo, pero sin invertir todavía (Nv. bajo y sin nodos Daevanion): no compensa ahora')
          : kind === 'damage' ? 'activa equipada de daño: su daño escala con el nivel'
          : kind === 'heal' ? (role === 'healer' ? 'activa equipada de sanación: escala con el nivel y encaja con tu rol' : 'activa equipada de sanación: escala con el nivel')
          : kind === 'hybrid' ? 'activa equipada de daño y sanación: escala con el nivel'
          : kind === 'buff' ? 'activa equipada de apoyo: su efecto mejora con el nivel'
          : 'activa equipada de utilidad: su efecto no escala con el nivel';
        if (level >= 12) score += 10; else if (level >= 8) score += 4;
        if (level >= 16) score += 8;
        if (arcanaMin > 0) score += 8;
        if (specCount > 0 && level >= 8) score += 5;
        score += Math.min(8, effDaevOpen * 2);
        if (nextMsRaw) {
          const dist = Number(nextMsRaw.lv) - level;
          if (dist === 1) score += nextMsJump >= 400 ? 16 : 8;
          else if (dist === 2) score += 4;
        }
        if (nextGain >= 300) score += 4;
        if (kind === 'utility' && level < 12 && (!nextMsRaw || Number(nextMsRaw.lv) - level > 1)) score -= 12;
      }
    } else if (type === 'passive') {
      const aff = skillPassiveAffinity(c, role);
      score = aff.util ? 30 : aff.aligned ? 50 : 38;
      advice = aff.util ? 'pasiva de utilidad (situacional)' : aff.aligned ? `pasiva alineada con tu rol (${roleLabel})` : 'pasiva secundaria para tu rol';
      if (level >= 15) score += 10; else if (level >= 12) score += 5;
      if (level >= 17) score += 6;
      score += Math.min(6, effDaevOpen);
      if (arcanaMin > 0) score += 8;
      if (level < 8) score -= 10;
      if (nextGain >= 300) score += 4;
    } else {
      const base = kind === 'utility' ? 42 : 52;
      score = s.equipped ? base : base - 28;
      advice = !s.equipped ? 'estigma sin equipar' : kind === 'utility' ? 'estigma equipado de utilidad que no escala con el nivel' : kind === 'buff' ? 'estigma equipado de apoyo que escala con el nivel' : 'estigma equipado que escala con el nivel';
      if (level >= 15) score += 10; else if (level >= 12) score += 5;
      if (level >= 18) score += 5;
      if (nextMsRaw) {
        const dist = Number(nextMsRaw.lv) - level;
        if (dist === 1) score += nextMsJump >= 400 ? 16 : 10;
        else if (dist <= 3) score += 3;
        else if (dist >= 4 && nextGain < 250) score -= 12;
      }
      if (nextGain >= 300) score += 6;
    }
    score = Math.max(0, Math.min(100, score));
    return {
      id, name: c.name || s.name || `#${id}`, type, kind, isStigma, level, equipped: !!s.equipped, specs: specCount, icon: s.icon || null,
      cp: Math.round(cur), nextGain, toCap, capNoArcana, gainNoArcana, gainWithArcana, arcanaMin, arcanaActive: arcanaMin > 0,
      daevOpen, daevMax, daevPending, ringRoom, needsArcana,
      nextMs: nextMsRaw ? { level: Number(nextMsRaw.lv), text: nextMsRaw.t || '', jump: nextMsJump, options: nextMsRaw.o || [] } : null,
      pointCost, scales, grow: Number(c.grow) || 1, score, tier: 'baja', advice, counted: false,
    };
  }).filter(Boolean);

  // --- qué habilidades cuentan (como el modelo) y rentabilidad final ---
  const active = rows.filter(r => r.type === 'active');
  const passive = rows.filter(r => r.type === 'passive');
  const stigmas = rows.filter(r => r.type === 'stigma');
  const equippedActiveRows = active.filter(r => r.equipped);
  const countedPassiveRows = passive.filter(r => r.level >= 2);
  const stigmaSorted = [...stigmas].sort((a, b) => b.level - a.level || Number(b.equipped) - Number(a.equipped) || a.id.localeCompare(b.id));
  const countedStigmaRows = stigmaSorted.slice(0, slots);
  const countedSet = new Set([...equippedActiveRows, ...countedPassiveRows, ...countedStigmaRows]);
  for (const r of rows) {
    r.counted = countedSet.has(r);
    if (r.isStigma && !r.counted) {
      r.tier = 'baja'; r.score = Math.min(r.score, 30);
      r.advice = r.equipped ? `estigma equipado fuera del top ${slots}: no aporta CP mientras no entre en el top ${slots}` : `estigma sin equipar y fuera del top ${slots}`;
    } else if (!r.counted) {
      r.tier = 'baja';
    } else {
      r.tier = r.score >= 68 ? 'alta' : r.score >= 48 ? 'media' : 'baja';
    }
  }
  const tierLabel = (t) => t === 'alta' ? 'prioridad alta' : t === 'media' ? 'prioridad media' : 'no compensa ahora';
  const countedRows = rows.filter(r => r.counted);
  const rentable = countedRows.filter(r => r.tier !== 'baja');
  const notWorth = countedRows.filter(r => r.tier === 'baja');
  const currentActive = equippedActiveRows.reduce((n, r) => n + r.cp, 0);
  const currentPassive = countedPassiveRows.reduce((n, r) => n + r.cp, 0);
  const currentStigma = countedStigmaRows.reduce((n, r) => n + r.cp, 0);
  const currentCp = currentActive + currentPassive + currentStigma;
  const sumBy = (list, fn) => list.reduce((n, r) => n + fn(r), 0);
  const potActive = sumBy(rentable.filter(r => r.type === 'active'), r => r.gainNoArcana);
  const potPassive = sumBy(rentable.filter(r => r.type === 'passive'), r => r.gainNoArcana);
  const potStigma = sumBy(rentable.filter(r => r.isStigma), r => r.gainNoArcana);
  const potentialCp = potActive + potPassive + potStigma;
  const highRows = rentable.filter(r => r.tier === 'alta');
  const arcanaPotActive = sumBy(highRows.filter(r => r.type === 'active'), r => r.gainWithArcana);
  const arcanaPotPassive = sumBy(highRows.filter(r => r.type === 'passive'), r => r.gainWithArcana);
  const arcanaPotentialCp = arcanaPotActive + arcanaPotPassive;

  const costTextFor = (r) => {
    if (r.isStigma) return 'Esquirlas de estigma (sin coste Kinah público)';
    if (r.needsArcana) return `Línea Arcana en ${skillCardHint(r.type)}: mejorar la carta o conseguir una con «${r.name}» (sin coste Kinah público)`;
    const parts = [];
    if (r.level < SKILL_POINTS_CAP && r.pointCost != null) parts.push(`Puntos de habilidad: ${r.pointCost} pt${r.pointCost === 1 ? '' : 's'} para este nivel`);
    if (r.daevPending > 0) parts.push(`${r.daevPending} nodo(s) Daevanion sin abrir (+1 Nv. cada uno)`);
    const ringReady = r.level >= SKILL_POINTS_CAP + (r.daevOpen == null ? r.daevMax : r.daevOpen);
    if (!parts.length && r.ringRoom > 0 && ringReady) parts.push(`Línea de anillo (+1 Nv.; quedan ${r.ringRoom} nivel(es) hasta Nv.${r.capNoArcana} sin Arcanas)`);
    if (!parts.length) parts.push('Puntos de habilidad / Daevanion / anillos (sin coste Kinah público)');
    return parts.join(' · ');
  };
  const mainRows = rentable.filter(r => r.nextGain > 0 && !r.needsArcana)
    .sort((a, b) => b.score - a.score || b.nextGain - a.nextGain || a.name.localeCompare(b.name));
  const arcanaGatedHigh = rentable.filter(r => r.nextGain > 0 && r.needsArcana && r.tier === 'alta')
    .sort((a, b) => b.score - a.score || b.nextGain - a.nextGain || a.name.localeCompare(b.name));
  const arcanaMediaGated = rentable.filter(r => r.needsArcana && r.tier === 'media');
  const marginText = (r) => `margen sin Arcanas hasta Nv.${r.capNoArcana}: +${r.gainNoArcana} CP${r.gainWithArcana > 0 ? ` · de Nv.${r.capNoArcana + 1} a 20 (+${r.gainWithArcana} CP) requiere Arcanas` : ''}`;
  const milestoneText = (r) => {
    if (!r.nextMs) return '';
    const dist = r.nextMs.level - r.level;
    if (dist === 1) return `el siguiente nivel desbloquea ${r.nextMs.text} (+${r.nextMs.jump} CP de golpe)`;
    return `próximo hito Nv.${r.nextMs.level}: ${r.nextMs.text} (+${r.nextMs.jump} CP, a ${dist} niveles)`;
  };
  const mainActions = mainRows.slice(0, 6).map(r => ({
    title: `Subir ${r.name} (Nv. ${r.level} → ${r.level + 1})`,
    detail: `${skillKindLabel(r.type)} · ${tierLabel(r.tier)} · +${r.nextGain} CP por este nivel · ${r.advice}${r.nextMs ? ` · ${milestoneText(r)}` : ''} · ${marginText(r)}.`,
    cpGain: r.nextGain, costText: costTextFor(r), estimated: true, kindLabel: r.type, tier: r.tier, requiresArcana: false, skillId: r.id, nextLevel: r.level + 1,
  }));
  const arcanaActions = arcanaGatedHigh.slice(0, 4).map(r => ({
    title: `Subir ${r.name} con Arcanas (Nv. ${r.level} → ${r.level + 1})`,
    detail: `${skillKindLabel(r.type)} · ${tierLabel(r.tier)} · +${r.nextGain} CP · ${r.arcanaActive ? `ya tiene ${r.arcanaMin} nivel(es) que solo pueden venir de Arcanas` : `ahora está en el techo sin Arcanas (Nv.${r.capNoArcana})`}; el siguiente nivel exige una línea Arcana en ${skillCardHint(r.type)} · ${r.advice}${r.nextMs ? ` · ${milestoneText(r)}` : ''} · hasta Nv.20 con Arcanas: +${r.gainWithArcana} CP.`,
    cpGain: r.nextGain, costText: costTextFor(r), estimated: true, kindLabel: r.type, tier: r.tier, requiresArcana: true, skillId: r.id, nextLevel: r.level + 1,
  }));
  const actions = [...mainActions, ...arcanaActions];

  // --- detalles ---
  const fmtRow = (r) => {
    const tag = r.level >= LEVEL_CAP ? 'máx.' : r.needsArcana ? 'siguiente con Arcana' : `sin Arcanas hasta Nv.${r.capNoArcana}`;
    const rent = !r.counted ? '' : r.tier === 'baja' ? ' · no compensa ahora' : r.tier === 'media' ? ' · prioridad media' : ' · prioridad alta';
    return `${r.name} Nv.${r.level} (~${r.cp} CP${r.nextGain > 0 ? `, siguiente +${r.nextGain}` : ''}${r.nextMs ? `, hito Nv.${r.nextMs.level} +${r.nextMs.jump}` : ''}; ${tag}${rent})`;
  };
  const cardLine = cards.map(c => `${c.name} +${c.level}/${c.maxLevel}: ${c.lines} línea(s) + ${c.level} de mejora = ${c.points} niveles`).join(' · ');
  const activeCap = Math.min(LEVEL_CAP, SKILL_POINTS_CAP + SKILL_DAEV_FALLBACK + SKILL_RING_CAP);
  const capText = `Puntos de habilidad hasta Nv.${SKILL_POINTS_CAP} → nodos Daevanion +${SKILL_DAEV_FALLBACK} (hasta Nv.${SKILL_POINTS_CAP + SKILL_DAEV_FALLBACK}) → anillos +${SKILL_RING_CAP} (hasta Nv.${activeCap}) → Arcanas el resto hasta Nv.${LEVEL_CAP}. Las Arcanas nunca suben estigmas (los estigmas van con esquirlas hasta Nv.${LEVEL_CAP}).`;
  const cardsText = cards.length
    ? `Tus cartas Arcana (${cards.length}): ${cardLine}. Total ≈${arcanaPts} niveles de habilidad en cartas (Cáliz/Balanza sirven a activas y pasivas; Pergamino/Brújula solo activas; Campana/Espejo solo pasivas).`
    : `No hay cartas Arcana equipadas en el perfil (o el personaje viene de Questlog sin ese dato): el techo sin Arcanas sigue siendo Nv.${activeCap}.`;
  const detailMain = mainRows.length
    ? mainRows.map(r => `${r.name} Nv.${r.level}→${r.level + 1}: +${r.nextGain} CP (${tierLabel(r.tier)}; ${r.advice}${r.nextMs ? `; ${milestoneText(r)}` : ''}; margen hasta Nv.${r.capNoArcana} +${r.gainNoArcana} CP).`).join(' · ')
    : `Ninguna ahora mismo: las habilidades que te rentan ya están en su techo sin Arcanas (Nv.${activeCap}) o al máximo.`;
  const detailArcana = arcanaGatedHigh.length
    ? arcanaGatedHigh.map(r => `${r.name} Nv.${r.level}→${r.level + 1}: +${r.nextGain} CP (${tierLabel(r.tier)}; requiere línea Arcana en ${skillCardHint(r.type)}${r.arcanaActive ? `; ya tiene ${r.arcanaMin} nivel(es) de Arcana` : ''}; ${r.advice}; hasta Nv.20 +${r.gainWithArcana} CP).`).join(' · ')
      + (arcanaMediaGated.length ? ` · También necesitarían Arcana, con prioridad media: ${arcanaMediaGated.map(r => `${r.name} Nv.${r.level} (${r.advice})`).join(', ')}.` : '')
    : (arcanaMediaGated.length ? `Solo con prioridad media: ${arcanaMediaGated.map(r => `${r.name} Nv.${r.level} (${r.advice})`).join(', ')} — no se recomienda gastar Arcanas en ellas.` : 'Ninguna: las habilidades que te rentan no necesitan Arcanas para seguir subiendo.');
  const detailBad = notWorth.length
    ? notWorth.map(r => `${r.name} Nv.${r.level} (${r.isStigma ? 'estigma' : r.type === 'passive' ? 'pasiva' : 'activa'}): ${r.advice}${r.isStigma && r.nextMs && r.nextMs.level - r.level >= 4 && r.nextGain < 250 ? `; su próximo hito (Nv.${r.nextMs.level}) queda a ${r.nextMs.level - r.level} niveles` : ''}`).join(' · ')
    : 'Ninguna: todas las habilidades contadas te rentan.';
  const details = [
    { type: 'info', label: 'Resumen', text: `${equippedActiveRows.length}/${active.length} activas equipadas · ${countedPassiveRows.length} pasivas con nivel · ${countedStigmaRows.length}/${stigmas.length} estigmas contados (top ${slots}) · ${rows.reduce((n, r) => n + r.specs, 0)} especializaciones · ${rentable.length} habilidades te rentan (${highRows.length} de prioridad alta) · ${notWorth.length} no compensan ahora.` },
    { type: 'info', label: 'Límites por Arcanas', text: `${capText} ${cardsText}` },
    { type: 'skill', label: `Recomendadas sin Arcanas (${mainRows.length})`, text: detailMain },
    { type: 'skill', label: `Solo con Arcanas (${arcanaGatedHigh.length}) · techo condicional +${Math.round(arcanaPotentialCp)} CP`, text: detailArcana },
    { type: 'info', label: `No compensan ahora (${notWorth.length})`, text: detailBad },
    { type: 'skill', label: `Activas equipadas (${equippedActiveRows.length}) · +${Math.round(currentActive)} CP`, text: [...equippedActiveRows].sort((a, b) => b.cp - a.cp).map(fmtRow).join(' · ') || 'Ninguna.' },
    { type: 'skill', label: `Pasivas (${countedPassiveRows.length}) · +${Math.round(currentPassive)} CP`, text: [...countedPassiveRows].sort((a, b) => b.cp - a.cp).map(fmtRow).join(' · ') || 'Ninguna.' },
    { type: 'skill', label: `Estigmas contados (${countedStigmaRows.length}) · +${Math.round(currentStigma)} CP`, text: [...countedStigmaRows].sort((a, b) => b.level - a.level).map(fmtRow).join(' · ') || 'Ninguno.' },
  ];
  const notEquippedActive = active.filter(r => !r.equipped);
  const lv1Passive = passive.filter(r => r.level < 2);
  const uncountedStigmas = stigmaSorted.slice(slots);
  if (uncountedStigmas.length) details.push({ type: 'info', label: `Estigmas fuera del top ${slots}`, text: uncountedStigmas.map(r => `${r.name} Nv.${r.level}${r.equipped ? ' (equipado)' : ''}`).join(' · ') + ` — no cuentan CP mientras no entren en el top ${slots} por nivel; subirlos no aporta CP ahora.` });
  if (notEquippedActive.length || lv1Passive.length) details.push({ type: 'info', label: 'Sin contar', text: `${notEquippedActive.length} activas sin equipar${notEquippedActive.length ? ' (' + notEquippedActive.slice(0, 6).map(r => `${r.name} Nv.${r.level}`).join(', ') + ')' : ''}${lv1Passive.length ? ` · ${lv1Passive.length} pasivas de utilidad Nv.1 (0 CP)` : ''}.` });

  return {
    id: 'skills', name: 'Habilidades y estigmas', short: 'Habilidades', category: 'progression', status: 'ok', quantifiable: true, countInTotal: true,
    currentCp: Math.round(currentCp), potentialCp: Math.round(potentialCp),
    summary: `${equippedActiveRows.length} activas · ${countedPassiveRows.length} pasivas · ${countedStigmaRows.length} estigmas · ~${Math.round(currentCp)} CP · margen +${Math.round(potentialCp)} CP sin Arcanas${Math.round(arcanaPotentialCp) > 0 ? ` · techo +${Math.round(arcanaPotentialCp)} CP con Arcanas` : ''}`,
    details, actions,
    notes: [
      `CP con las tablas de nivel del modelo Global de atreia.app (peso habilidad ${cp.MODEL.w.skill} · estigma ${cp.MODEL.w.stigma}) y tu nivel de objeto. Solo cuentan las habilidades activas equipadas, todas las pasivas con nivel ≥ 2 y los ${slots} estigmas de mayor nivel (como el modelo).`,
      `Límite por Arcanas: puntos de habilidad hasta Nv.${SKILL_POINTS_CAP}, nodos Daevanion +${SKILL_DAEV_FALLBACK} (hasta Nv.${SKILL_POINTS_CAP + SKILL_DAEV_FALLBACK}), anillos +${SKILL_RING_CAP} (hasta Nv.${activeCap}) y Arcanas solo desde ahí hasta Nv.${LEVEL_CAP}; las Arcanas nunca suben estigmas. El margen «sin Arcanas» (+${Math.round(potentialCp)} CP) suma solo niveles alcanzables con puntos/Daevanion/anillos en habilidades que te rentan; el margen «con Arcanas» (+${Math.round(arcanaPotentialCp)} CP) es un techo condicional que NO se suma al total de sistemas.`,
      `La API oficial no expone qué habilidades sube cada carta Arcana ni las líneas de los anillos: si una habilidad supera Nv.${activeCap} (o Nv.10 + nodos Daevanion abiertos + 2) se deduce que ya usa Arcanas; para pasar de Nv.${activeCap} a 20 hace falta una línea Arcana en esa habilidad (Cáliz + Pergamino/Brújula en activas; Cáliz + Campana/Espejo en pasivas; la Balanza cuenta como Cáliz).`,
      `Rentabilidad: no se recomienda subir una habilidad solo porque sume CP. Se priorizan activas equipadas que escalan con el nivel (daño/sanación) o están invertidas, pasivas alineadas con tu rol y estigmas equipados dentro del top ${slots} cerca de su siguiente hito (Nv. 5/10/15/20). Se descartan activas sin equipar, utilidad sin escalado, pasivas de utilidad/defensa fuera de rol y estigmas con saltos pequeños lejos de su hito. Las especializaciones no dan CP directo, pero desbloquean efectos en Nv. 8/12/16/20 (estigmas 5/10/15/20).`,
    ],
    meta: {
      count: rows.length, equipped: equippedActiveRows.length, stigma: stigmas.length, countedStigmas: countedStigmaRows.length, role,
      currentActive: Math.round(currentActive), currentPassive: Math.round(currentPassive), currentStigma: Math.round(currentStigma),
      potentialActive: Math.round(potActive), potentialPassive: Math.round(potPassive), potentialStigma: Math.round(potStigma), potentialCp: Math.round(potentialCp),
      arcanaPotentialCp: Math.round(arcanaPotentialCp), arcanaPotentialActive: Math.round(arcanaPotActive), arcanaPotentialPassive: Math.round(arcanaPotPassive),
      arcanaPts, arcanaCards: cards, rentable: rentable.length, highPriority: highRows.length, notWorth: notWorth.length,
      rows: [...countedRows].sort((a, b) => b.cp - a.cp).map(r => ({
        id: r.id, name: r.name, type: r.type, kind: r.kind, level: r.level, equipped: r.equipped, icon: r.icon || null, cp: r.cp, nextGain: r.nextGain, toCap: r.toCap,
        capNoArcana: r.capNoArcana, gainNoArcana: r.gainNoArcana, gainWithArcana: r.gainWithArcana, daevOpen: r.daevOpen, daevMax: r.daevMax,
        daevPending: r.daevPending, arcanaMin: r.arcanaMin, arcanaActive: r.arcanaActive, needsArcana: r.needsArcana, nextMs: r.nextMs,
        tier: r.tier, score: r.score, advice: r.advice,
      })).slice(0, 48),
    },
  };
}


// ---------------------------------------------------------------- Panteón, monolitos, skins
// ---------------------------------------------------------------- Panteón (estatuas, colosos y cuadros)
const DEITY_META = {
  destruction: { label: 'Destrucción', god: 'Zikel', effect: 'Aumento de ataque · Resistencia a Perfecto' },
  wisdom: { label: 'Sabiduría', god: 'Lumiel', effect: 'Coste de MP −% · Doble oportunidad (Double Chance)' },
  illusion: { label: 'Ilusión', god: 'Kaisinel', effect: 'Reducción de recarga · Penetración de aguante' },
  time: { label: 'Tiempo', god: 'Siel', effect: 'Velocidad de combate · Doble resistencia' },
  death: { label: 'Muerte', god: 'Triniel', effect: 'Aumento de crítico · Penetración de restauración' },
  justice: { label: 'Justicia', god: 'Nezekan', effect: 'Aumento de defensa · Probabilidad de Perfecto' },
  freedom: { label: 'Libertad', god: 'Vaizel', effect: 'Aumento de acierto · Aumento de evasión' },
  life: { label: 'Vida', god: 'Yustiel', effect: 'Aumento de PV · Restauración' },
  destiny: { label: 'Destino', god: 'Marchutan', effect: 'Aumento de MP · Aguante (Endurance)' },
  space: { label: 'Espacio', god: 'Israphel', effect: 'Velocidad de movimiento · Aumento de bloqueo' },
};
const PANTHEON_TYPE = { artwork: 'Cuadro', statue: 'Escultura', colossus: 'Coloso' };

function pantheonSystem(char, ctx) {
  const CP = (ctx && ctx.cpContext) || cp.contextFromChar(char);
  const eqCat = catalogs.equipment();
  // Cuadros que el usuario ha marcado como «ya lo tengo»: no se recomiendan ni cuentan para Kinah/CP.
  const ownedSet = new Set((Array.isArray(char.pantheonOwned) ? char.pantheonOwned : []).map(Number).filter(Number.isFinite));
  // 1) Stats divinos: CP por punto con tu contexto (factores de ofensiva/guardia y totales del personaje).
  const deities = Object.keys(DEITY_META).map(key => {
    const r = qlStats.cpForQlStat(key, 10, CP);
    const per = (Number(r.cp) || 0) / 10;
    return { key, label: DEITY_META[key].label, god: DEITY_META[key].god, effect: DEITY_META[key].effect, token: qlStats.tokenForQlId(key) || null, cpPerPoint: Math.round(per * 100) / 100, givesCp: per > 0 };
  }).sort((a, b) => b.cpPerPoint - a.cpPerPoint || a.label.localeCompare(b.label, 'es'));
  const bestDeity = deities.find(d => d.cpPerPoint > 0) || null;

  // 2) Piezas del catálogo: cuadros (artwork), esculturas (statue) y colosos (colossus).
  const items = [];
  for (const [id, it] of Object.entries(eqCat)) {
    if (!it || !it.pan) continue;
    const name = String(it.n || '');
    const bound = /\(vinculado\)/i.test(name);
    const stats = Object.entries(it.pan).map(([key, value]) => {
      const r = qlStats.cpForQlStat(key, Number(value) || 0, CP);
      return { key, label: (DEITY_META[key] && DEITY_META[key].label) || key, value: Number(value) || 0, cp: Math.round(r.cp || 0) };
    }).sort((a, b) => b.cp - a.cp || b.value - a.value);
    const cpTotal = stats.reduce((n, s) => n + s.cp, 0);
    const price = priceOf(ctx && ctx.priceMap, id);
    const shortName = name.replace(/^(Obra maestra|Escultura|Coloso):\s*/i, '').replace(/\s*\(vinculado\)\s*$/i, '').trim();
    items.push({
      id: Number(id), name, shortName, type: it.sc || 'artwork', typeLabel: PANTHEON_TYPE[it.sc] || 'Pieza',
      grade: Number(it.g) || 0, gradeEs: gradeName(it.g), bound, owned: ownedSet.has(Number(id)),
      stats, statsText: stats.map(s => `${s.label} +${s.value}`).join(' · '),
      cp: Math.round(cpTotal), price: price != null && price > 0 ? Math.round(price) : null,
      kinahPerCP: price > 0 && cpTotal > 0 ? Math.round(price / cpTotal) : null,
    });
  }
  items.sort((a, b) => b.cp - a.cp || a.grade - b.grade || a.shortName.localeCompare(b.shortName, 'es'));
  const byCp = [...items];
  const pricedAll = items.filter(x => x.price != null).sort((a, b) => (a.kinahPerCP ?? Infinity) - (b.kinahPerCP ?? Infinity) || b.cp - a.cp);
  // Recomendables: con precio, dan CP y el usuario no los ha marcado como suyos.
  const priced = pricedAll.filter(x => x.cp > 0 && !x.owned);
  const pricedOwned = pricedAll.filter(x => x.owned);
  const typeCounts = { artwork: 0, statue: 0, colossus: 0 };
  for (const x of items) typeCounts[x.type] = (typeCounts[x.type] || 0) + 1;
  const bestArtwork = byCp.find(x => x.type === 'artwork') || null;
  const bestStatue = byCp.find(x => x.type === 'statue') || null;
  const bestColossus = byCp.find(x => x.type === 'colossus') || null;
  const bestValue = priced[0] || null;
  // Mediana de Kinah/CP de las piezas recomendables (con precio, CP y no marcadas como tuyas).
  const kpcVals = priced.map(x => x.kinahPerCP).filter(v => v != null).sort((a, b) => a - b);
  const medianKpc = kpcVals.length ? kpcVals[Math.floor(kpcVals.length / 2)] : null;
  const valueTag = (x) => {
    if (x.price == null || x.kinahPerCP == null || !medianKpc) return null;
    if (x.cp <= 10) return 'sin CP útil';
    if (x.kinahPerCP <= medianKpc * 0.6) return 'chollo';
    if (x.kinahPerCP <= medianKpc * 1.1) return 'buen precio';
    if (x.kinahPerCP <= medianKpc * 1.6) return 'normal';
    return 'caro';
  };
  for (const x of items) x.valueTag = valueTag(x);

  // 3) Acciones: mejores compras por Kinah/CP (cuadros con precio en tu servidor; los vinculados no se venden).
  const buyActions = [];
  for (const x of priced.slice(0, 8)) {
    const tag = valueTag(x);
    buyActions.push({
      title: `Comprar cuadro: ${x.shortName} (+${x.cp} CP)`,
      detail: `${x.statsText} · ${x.cp} CP con tu contexto · ${Math.round(x.price).toLocaleString('es-ES')} Kinah en tu servidor (${Math.round(x.kinahPerCP).toLocaleString('es-ES')} Kinah/CP${tag ? ' · ' + tag : ''}${medianKpc ? ' frente a la mediana de ' + Math.round(medianKpc).toLocaleString('es-ES') + ' K/CP' : ''}). Grado ${x.gradeEs}.`,
      cpGain: x.cp, costKinah: x.price, costText: `${Math.round(x.price).toLocaleString('es-ES')} Kinah en el mercado`, estimated: false, kind: 'pantheon', itemId: x.id,
    });
  }
  buyActions.sort((a, b) => (a.costKinah / Math.max(1, a.cpGain)) - (b.costKinah / Math.max(1, b.cpGain)));

  const details = [
    { type: 'info', label: 'Mejores stats divinos', text: deities.filter(d => d.cpPerPoint > 0).slice(0, 6).map(d => `${d.label} ${d.cpPerPoint.toLocaleString('es-ES')} CP/punto`).join(' · ') + (deities.some(d => !d.givesCp) ? ` · sin CP en el modelo: ${deities.filter(d => !d.givesCp).map(d => d.label).join(', ')}` : '') + '.' },
    { type: 'info', label: 'Piezas del catálogo', text: `${items.length} piezas: ${typeCounts.artwork || 0} cuadros, ${typeCounts.statue || 0} esculturas y ${typeCounts.colossus || 0} colosos. Mejor por CP: ${bestColossus ? `Coloso ${bestColossus.shortName} (${bestColossus.cp} CP)` : '—'} · mejor cuadro: ${bestArtwork ? `${bestArtwork.shortName} (${bestArtwork.cp} CP)` : '—'} · mejor escultura: ${bestStatue ? `${bestStatue.shortName} (${bestStatue.cp} CP)` : '—'}.` },
    { type: 'info', label: 'Kinah por CP', text: pricedAll.length ? `${pricedAll.length} piezas con precio en tu servidor${pricedOwned.length ? ` (${pricedOwned.length} marcada(s) como tuya(s), fuera de las recomendaciones)` : ''}. Mejor Kinah/CP: ${bestValue ? `${bestValue.shortName} (${bestValue.cp} CP por ${Math.round(bestValue.price).toLocaleString('es-ES')} Kinah = ${bestValue.kinahPerCP.toLocaleString('es-ES')} K/CP)` : '—'}${medianKpc ? ` · mediana ${Math.round(medianKpc).toLocaleString('es-ES')} K/CP` : ''}. Los cuadros con Destino dan 0 CP en el modelo y hunden su Kinah/CP.` : 'Sin precios de Panteón en el mercado de tu servidor.' },
    ...(pricedOwned.length ? [{ type: 'info', label: 'Cuadros que ya tienes', text: `${pricedOwned.length} cuadro(s) marcados como tuyos (${pricedOwned.slice(0, 8).map(x => x.shortName).join(', ')}${pricedOwned.length > 8 ? '…' : ''}): no se recomiendan en Compras ni en Qué hacer ahora. Puedes quitar la marca en Panteón o en Compras.` }] : []),
    ...(Array.isArray(char.pantheon) && char.pantheon.length ? [{ type: 'info', label: 'Tu Panteón', text: `${char.pantheon.length} piezas colocadas (ranuras ${char.pantheon.map(p => p.slot).join(', ')}). Los IDs de decoración de Questlog no se pueden mapear al catálogo; marca en Panteón o Compras los cuadros que ya tienes para que no se te recomienden.` }] : []),
  ];
  return {
    id: 'panteon', name: 'Panteón · estatuas y cuadros', short: 'Panteón', category: 'progression', status: 'ok', quantifiable: false, countInTotal: false,
    currentCp: null, potentialCp: null,
    summary: `${items.length} piezas · mejor stat: ${bestDeity ? `${bestDeity.label} (${bestDeity.cpPerPoint.toLocaleString('es-ES')} CP/pt)` : '—'} · ${pricedAll.length} con precio · mejor K/CP: ${bestValue ? `${bestValue.kinahPerCP.toLocaleString('es-ES')} K/CP` : '—'}`,
    details, actions: buyActions.slice(0, 6), notes: [
      'Stats divinos: cada punto de un stat del Panteón vale el CP/punto indicado, calculado con tu contexto (factores de ofensiva/guardia y totales de tu personaje). El orden de mejores stats cambia según el personaje.',
      'El modelo empírico de CP no cuenta Destino (MP/Aguante) ni Espacio (velocidad de movimiento/bloqueo): dan 0 CP en la estimación aunque en el juego aportan utilidad. Los cuadros con Destino suelen tener peor Kinah/CP.',
      'Las esculturas y colosos del catálogo están vinculados (no se venden); los cuadros («Obra maestra») son los que aparecen en el mercado. El Kinah/CP se calcula con el precio de tu servidor (Questlog).',
      'No se pueden mapear los IDs de decoración de Questlog al catálogo, así que no se estima el CP de lo que ya tienes colocado: la comparativa sirve para elegir qué cuadros comprar o colocar. Abre la pestaña Panteón para la tabla completa.',
    ],
    meta: {
      deities, items, priced: pricedAll, recommendable: priced, pricedOwned, ownedCount: pricedOwned.length, bestByCp: byCp.slice(0, 12),
      bestArtwork, bestStatue, bestColossus, bestValue, medianKpc,
      typeCounts, totalCount: items.length, pricedCount: pricedAll.length,
    },
  };
}
function pantheonCount() { try { return Object.values(catalogs.equipment()).filter(i => i.pan).length; } catch { return 0; } }

function monolithSystem(char, ctx) {
  const list = Array.isArray(char.monoliths) ? char.monoliths : [];
  const details = list.map(m => ({ type: 'info', label: `Monolito #${m.monolith}`, text: `${Number(m.tokens || 0).toLocaleString('es-ES')} tokens acumulados.` }));
  return {
    id: 'monolitos', name: 'Monolitos', short: 'Monolitos', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false,
    currentCp: null, potentialCp: null,
    summary: list.length ? list.map(m => `#${m.monolith}: ${Number(m.tokens || 0).toLocaleString('es-ES')} tokens`).join(' · ') : 'Sin datos',
    details, actions: [], notes: ['Los monolitos mejoran con tokens y otorgan estadísticas divinas; no hay mapeo público entre los IDs locales y las tablas de niveles del catálogo, así que no se estima CP.'],
  };
}

function skinSystem(char, ctx) {
  const unique = char.skinsUnique || 0, count = char.skinsCount || 0;
  let summaryCat = null; try { summaryCat = catalogs.skinsSummary(); } catch {}
  const details = [
    { type: 'info', label: 'Colección de apariencias', text: unique ? `${unique} aspectos distintos registrados (${count} extracciones en total).` : 'Sin datos de Colección de apariencias (solo personajes locales).' },
    summaryCat ? { type: 'info', label: 'Catálogo', text: `${summaryCat.total} aspectos en el catálogo, repartidos en ${Object.keys(summaryCat.categories || {}).length} categorías; cada categoría otorga bonus de colección (defensa/ataque %).` } : null,
  ].filter(Boolean);
  return {
    id: 'skins', name: 'Colección de apariencias (Closet)', short: 'Apariencias', category: 'progression', status: 'nodata', quantifiable: false, countInTotal: false,
    currentCp: null, potentialCp: null,
    summary: unique ? `${unique} aspectos distintos · bonus de colección no cuantificado` : 'Sin datos',
    details, actions: [], notes: ['Los bonus de colección del Closet se aplican por categoría, pero los IDs locales de aspecto no coinciden con los del catálogo público; no se estima CP para evitar errores.'],
  };
}

// ---------------------------------------------------------------- ensamblado
function buildSystems(char, opts = {}) {
  const ctx = localContext(char, opts.priceMap || null);
  ctx.cpContext = opts.cpContext || char.cpContext || cp.contextFromChar(char);
  const builders = [manastoneSystem, arcanaSystem, daevanionSystem, titleSystem, wingSystem, genusSystem, petCollectionSystem, soulAddSystem, soulRollSystem, pvpSystem, skillsSystem, pantheonSystem, monolithSystem, skinSystem];
  const systems = [];
  for (const fn of builders) {
    try { const s = fn(char, ctx); if (s) systems.push(s); } catch (e) { console.error('[systems]', fn.name, e.message); }
  }
  const quant = systems.filter(s => s.quantifiable && s.countInTotal && Number.isFinite(s.potentialCp));
  const totalPotentialCp = quant.reduce((n, s) => n + (s.potentialCp || 0), 0);
  const pvp = systems.find(s => s.id === 'pvp');
  const categoriesOrder = ['equipment', 'progression', 'pvp'];
  const ordered = [...systems].sort((a, b) => categoriesOrder.indexOf(a.category) - categoriesOrder.indexOf(b.category));
  return {
    generatedAt: Date.now(),
    inventoryKnown: ctx.inventoryKnown,
    systems: ordered,
    totalPotentialCp: Math.round(totalPotentialCp),
    pvpPotentialCp: pvp ? pvp.potentialCp : 0,
    quantifiedCount: quant.length,
    topOpportunities: [...systems.filter(s => Number.isFinite(s.potentialCp) && s.potentialCp > 0 && s.id !== 'pvp')]
      .sort((a, b) => b.potentialCp - a.potentialCp)
      .map(s => ({ id: s.id, name: s.name, short: s.short, potentialCp: s.potentialCp, currentCp: s.currentCp, summary: s.summary })),
  };
}

module.exports = { buildSystems, gradeName, normalizeOfficialStatId, parseMagicValue };
