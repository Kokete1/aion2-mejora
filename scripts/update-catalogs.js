'use strict';
/**
 * Descarga los catálogos públicos de Questlog (tRPC) y genera catálogos compactos
 * en data/catalogs/*.json.gz para:
 *  - costes exactos de mejora/ampliación/superación/posible ampliación de potencial y sus materiales
 *  - piedras de maná, piedras sagradas, arcanas, conjuntos
 *  - Daevanion, títulos, alas, mascotas, Genus, monolitos, habilidades
 * Uso: npm run update-catalogs
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { ROOT, DATA_DIR, readJson, ensureDir } = require('../lib/util');
const QUESTLOG_DIR = process.env.QUESTLOG_DIR || path.join(require('os').homedir(), 'AppData', 'Roaming', 'Questlog', 'aion-2');

const OUT = path.join(DATA_DIR, 'catalogs');
// Nombre de fichero del icono (PlayNC CDN) a partir de la ruta de Questlog:
// ".../Icon_WingA_011.Icon_WingA_011" -> "Icon_WingA_011.png".
function iconFile(p) { const s = String(p || ''); if (!s) return null; const tail = s.split('/').pop().split('.')[0]; return tail ? tail + '.png' : null; }
const BASE = 'https://questlog.gg/aion-2/api/trpc/';
const PROCS = {
  equipmentItems: ['characterBuilder.getEquipmentItems', { language: 'es' }],
  genusSlots: ['characterBuilder.getGenusInsightSlots', { language: 'es' }],
  titles: ['characterBuilder.getTitles', { language: 'es' }],
  wings: ['characterBuilder.getWings', { language: 'es' }],
  pets: ['characterBuilder.getPets', { language: 'es' }],
  monolithLevels: ['characterBuilder.getMonolithLevels', { language: 'es' }],
  skinCollections: ['characterBuilder.getSkinCollections', { language: 'es' }],
  itemSets: ['characterBuilder.getEquipmentItemSets', { language: 'es' }],
  daevanionBoards: ['daevanionPlanner.getDaevanionBoards', { language: 'es' }],
  daevanionNodes: ['daevanionPlanner.getDaevanionNodes', { language: 'es' }],
  skills: ['skillBuilder.getSkills', { language: 'es' }],
};
const RAW_DIR = path.join(ROOT, '.cache', 'catalogs-raw');

async function fetchProc(name, [proc, input], useRawCache) {
  const rawFile = path.join(RAW_DIR, name + '.json');
  if (useRawCache && fs.existsSync(rawFile)) return readJson(rawFile);
  const url = BASE + proc + '?input=' + encodeURIComponent(JSON.stringify(input));
  // Evita respuestas viejas en caché del CDN de Questlog (p. ej. catálogo de antes del parche).
  const res = await fetch(url, { headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache', 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${proc} -> HTTP ${res.status}`);
  const j = await res.json();
  if (j.result?.data === undefined) throw new Error(`${proc}: ${JSON.stringify(j).slice(0, 200)}`);
  ensureDir(RAW_DIR);
  fs.writeFileSync(rawFile, JSON.stringify(j.result.data));
  return j.result.data;
}

const slimItems = (arr) => (arr || []).map(c => [Number(c.id), c.name, c.quantity]);
const slimCost = (e) => {
  const o = {};
  if (e.level !== undefined) o.l = e.level;
  o.gold = e.costGold || 0;
  o.it = slimItems(e.costItems);
  o.p = e.successProb ?? 0;
  o.fc = e.failCorrectionProb ?? 0;
  if (e.failPenalty) o.fp = e.failPenalty;
  if (e.stats && Object.keys(e.stats).length) o.st = e.stats;
  if (e.itemLevel !== undefined) o.il = e.itemLevel;
  return o;
};

function slimEquipmentItem(it) {
  const o = { n: it.name, g: it.grade, mc: it.mainCategory, sc: it.subCategory, t: it.itemTier };
  if (it.icon) { const icTail = String(it.icon).split('/').pop().split('.')[0]; if (icTail) o.ic = icTail + '.png'; }
  if (it.equipmentInfo) {
    const e = it.equipmentInfo;
    o.ei = { il: e.itemLevel || 0, bl: e.itemBasicLevel || 0, ms: e.magicStoneSlotCount || 0, gs: e.godStoneSlotCount || 0, sr: e.soulbindRandomStatCount || 0, sk: e.soulbindRandomSkillCount || 0, ig: e.imprintMagicStoneCostGold || 0 };
  }
  if (it.itemEnchant && it.itemEnchant.length) o.ie = it.itemEnchant.map(slimCost);
  const st = it.itemStats || {};
  if (st.exceedEnchants && st.exceedEnchants.length) o.ee = st.exceedEnchants.map(slimCost);
  if (st.surpasses && st.surpasses.length) o.sp = st.surpasses.map(slimCost);
  if (it.itemSoulAdd) {
    const sa = it.itemSoulAdd;
    o.sa = { gold: sa.costGold || 0, it: sa.costItem ? [[Number(sa.costItem.id), sa.costItem.name, sa.costItemCount || 1]] : [], p: sa.successProb ?? 0 };
  }
  if (st.subStats && st.subStats.length) o.ss = st.subStats.map(s => [s.id, s.minValue, s.maxValue]);
  if (st.mainStats && Object.keys(st.mainStats).length) o.ms = st.mainStats;
  if (it.setId) o.set = it.setId;
  if (it.mainCategory === 'usable' && it.subCategory === 'magicstone' && it.usableInfo?.magicStoneStats) {
    o.mg = it.usableInfo.magicStoneStats.map(s => [s.statId, s.stats.map(x => [x.grade, x.value, x.probability])]);
  }
  if (it.mainCategory === 'usable' && it.subCategory === 'getgodstone') {
    o.gd = { desc: (it.description || '').replace(/<[^>]+>/g, '').slice(0, 500), g: it.grade };
  }
  if (it.mainCategory === 'pantheon' && st.pantheon) o.pan = st.pantheon;
  if (it.mainCategory === 'arcana') {
    // mainStats + bonificación por nivel (aplanada a números) + nivel máximo
    const flat = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, typeof v === 'object' && v !== null ? Number(v.value) || 0 : Number(v) || 0]));
    const maxLv = (st.enchants || []).reduce((m, e) => Math.max(m, Number(e.level) || 0), 0);
    o.arc = { ms: flat(st.mainStats), bonus: flat(st.enchants && st.enchants.length ? st.enchants[st.enchants.length - 1].stats : {}), max: maxLv || 5 };
  }
  return o;
}

// Habilidad enriquecida: tipo de efecto, escalado con el nivel, hitos de especialización y
// estadísticas que toca (para valorar si renta subirla en systems.js). Sin datos de servidor.
const SKILL_STAT_SKIP = new Set(['TRUE', 'FALSE', 'Normal', 'Critical', 'None', 'Debuff', 'Buff', 'MaxRatio', 'MinRatio', 'Millisecond', 'Second', 'Minute']);
function slimSkill(s) {
  const levels = (s.levels || []).map(l => l.level);
  const specs = (s.specializations || []).map(x => ({ lv: Number(x.parentSkillLvl) || 0, slot: Number(x.slot) || 0, text: String(x.specialized || '').replace(/\s+/g, ' ').trim().slice(0, 110) }));
  const phs = s.descriptionData?.placeholders || {};
  const toNum = (v) => { if (v == null) return null; const m = String(v).replace(',', '.').match(/-?\d+(?:\.\d+)?/); return m ? Number(m[0]) : null; };
  const valNum = (row) => { const vals = row?.values || []; return toNum(vals[0]) ?? toNum(vals[1]); };
  let hasDmg = false, hasHeal = false, dmgGrow = 1, healGrow = 1, otherGrow = 1, scales = false;
  const tokens = new Set();
  for (const [k, v] of Object.entries(phs)) {
    if (!v) continue;
    const pm = /^\{([a-z_0-9]+):/.exec(k);
    const p = pm ? pm[1] : '';
    const healKey = /heal|hot/.test(k.toLowerCase());
    if (p === 'se_dmg' || p === 'se_abe_dmg') { if (healKey) hasHeal = true; else hasDmg = true; }
    for (const row of [v.base || {}, ...Object.values(v.levels || {})]) {
      for (const x of (row.values || [])) if (typeof x === 'string' && /^[A-Z][A-Za-z]{2,}$/.test(x) && !SKILL_STAT_SKIP.has(x)) tokens.add(x);
    }
    if (v.levels) {
      const ls = Object.keys(v.levels).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
      if (!ls.length) continue;
      const a = v.levels[1] || v.levels[ls[0]];
      const b = v.levels[20] || v.levels[ls[ls.length - 1]];
      const n1 = valNum(a), n2 = valNum(b);
      if (n1 != null && n2 != null && n1 > 0 && n2 > 0 && Math.abs(n2 - n1) > 1e-9) {
        scales = true; const ratio = n2 / n1;
        if (p === 'se_dmg' || p === 'se_abe_dmg') { if (healKey) healGrow = Math.max(healGrow, ratio); else dmgGrow = Math.max(dmgGrow, ratio); }
        else if (!healKey) otherGrow = Math.max(otherGrow, ratio);
      }
    }
  }
  const type = s.type;
  let kind = 'utility';
  if (type === 'passive') kind = 'passive';
  else if (hasDmg && hasHeal) kind = 'hybrid';
  else if (hasDmg) kind = 'damage';
  else if (hasHeal) kind = 'heal';
  else if (scales) kind = 'buff';
  const grow = kind === 'damage' ? dmgGrow : kind === 'heal' ? healGrow : kind === 'hybrid' ? Math.max(dmgGrow, healGrow) : (scales ? otherGrow : 1);
  const ms = [];
  if (type === 'active' && specs.length) {
    const byLv = {}; for (const x of specs) (byLv[x.lv] = byLv[x.lv] || []).push(x.text);
    ms.push({ lv: 8, t: '1.ª ranura de especialización (elige 1 de 3)', o: byLv[8] || [] });
    ms.push({ lv: 12, t: '2.ª ranura de especialización (+1 opción)', o: byLv[12] || [] });
    ms.push({ lv: 16, t: '5.ª opción de especialización', o: byLv[16] || [] });
    ms.push({ lv: 20, t: '3.ª ranura de especialización', o: [] });
  } else if (type === 'stigma' && specs.length) {
    specs.forEach((x, i) => ms.push({ lv: x.lv, t: `Especialización ${i + 1}`, o: x.text ? [x.text] : [] }));
  }
  const desc = String(s.description || '').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, '…').replace(/\s+/g, ' ').trim().slice(0, 220);
  return {
    id: String(s.id), name: s.name, class: s.mainCategory, type, sub: s.subCategory || null, grade: s.grade,
    lv: levels, spec: specs.length, cost: s.skillPointCosts || [],
    kind, scales, grow: Math.round(grow * 100) / 100, desc, st: [...tokens].slice(0, 16), ms,
  };
}

function gzipWrite(name, data) {
  ensureDir(OUT);
  const raw = JSON.stringify(data);
  const gz = zlib.gzipSync(Buffer.from(raw), { level: 9 });
  fs.writeFileSync(path.join(OUT, name + '.json.gz'), gz);
  console.log(`  ${name}.json.gz  raw ${(raw.length / 1024).toFixed(0)} KB -> ${(gz.length / 1024).toFixed(0)} KB`);
}

(async () => {
  const useRaw = process.argv.includes('--raw');
  console.log('Descargando catálogos públicos de Questlog…');
  const raw = {};
  for (const [name, [proc, input]] of Object.entries(PROCS)) {
    process.stdout.write(`  ${name}… `);
    raw[name] = await fetchProc(name, [proc, input], useRaw);
    console.log(Array.isArray(raw[name]) ? raw[name].length + ' registros' : 'ok');
  }

  console.log('Generando catálogos compactos en data/catalogs/…');
  // 1) Equipo: costes, materiales, subStats, magicstones, godstones, pantheon, arcanas
  const eq = {};
  for (const it of raw.equipmentItems) eq[it.id] = slimEquipmentItem(it);
  gzipWrite('equipment', eq);

  // 2) Genus
  gzipWrite('genus', raw.genusSlots);

  // 3) Títulos
  gzipWrite('titles', raw.titles.map(t => ({ id: String(t.id), name: t.name, grade: t.grade, cat: t.equipCategory || null, sub: t.subCategory || null, race: t.race || null, eq: t.equipStats || {}, co: t.collectionStats || {} })));

  // 4) Alas (ic = fichero de icono en PlayNC CDN)
  gzipWrite('wings', raw.wings.map(w => ({ id: String(w.id), name: w.name, grade: w.grade, race: w.race, ic: iconFile(w.icon), main: w.equipStats?.mainStats || {}, ench: (w.equipStats?.enchants || []).map(e => ({ l: e.level, st: e.stats || {} })) })));

  // 5) Mascotas
  gzipWrite('pets', raw.pets.map(p => ({ id: String(p.id), name: p.name, type: p.creatureType, ic: iconFile(p.icon), main: p.equipStats?.mainStats || [], ench: (p.equipStats?.enchants || []).map(e => ({ l: e.level, st: e.stats || {} })), lv: (p.leveling || []).map(x => ({ l: x.level, souls: x.need_soul_count, exp: x.get_creature_exp })) })));

  // 6) Monolitos
  gzipWrite('monoliths', raw.monolithLevels.map(m => ({ id: m.id, l: m.level, need: m.needTokenCount, race: m.race || null, st: m.stats || {} })));

  // 7) Daevanion
  gzipWrite('daevanion', {
    boards: raw.daevanionBoards.map(b => ({ id: String(b.id), name: b.name, classId: b.classId, costType: b.costPointType, needLevel: b.needLevel, order: b.order, icon: b.icon })),
    nodes: raw.daevanionNodes.map(n => ({
      id: String(n.id), boardId: String(n.boardId), row: n.row, col: n.col, name: n.name, grade: n.grade, type: n.nodeType, cost: n.costDaevanionPoint || 0,
      effect: (n.effect || []).map(e => e.type === 'skill_level'
        ? { t: 'skill_level', skill: String(e.skill_id || e.skill?.id || ''), inc: Number(e.level_increase) || 1, s: null, v: null }
        : { t: e.type, s: e.stat_name || null, v: e.stat_value ?? null }),
    })),
  });

  // 8) Conjuntos de objetos
  gzipWrite('itemSets', raw.itemSets.map(s => ({ id: s.id, name: s.name, items: (s.itemSetMadeOfItems || []).map(i => String(i.id)), bonus: s.itemSetBonus || [] })));

  // 9) Habilidades (slim)
  const skillsSlim = raw.skills.map(slimSkill);
  gzipWrite('skills', skillsSlim);

  // 10) Resumen de Colección de apariencias (Closet)
  const cats = {};
  for (const s of raw.skinCollections) {
    const c = cats[s.skinCategory] || (cats[s.skinCategory] = { n: 0, maxPoint: 0, stats: {} });
    c.n++; c.maxPoint = Math.max(c.maxPoint, s.collectPoint || 0);
    for (const [k, v] of Object.entries(s.stats || {})) c.stats[k] = Math.max(c.stats[k] || 0, Math.abs(v));
  }
  gzipWrite('skinsSummary', { total: raw.skinCollections.length, categories: cats });

  // 11) Estadísticas: mapa id -> nombre/indicador desde game-data local de Questlog (o catálogo de stats si existiera)
  try {
    const gdPath = path.join(QUESTLOG_DIR, 'game-data-v2.json');
    const gd = readJson(gdPath).value;
    const map = {};
    for (const s of gd.stats || []) if (s.language === 'en') map[s.statId] = { id: s.id, n: s.name, ind: s.indicator || '', cat: s.category || '', d: (s.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 220) };
    gzipWrite('gameStats', map);
  } catch (e) { console.warn('No se pudo generar gameStats:', e.message); }

  // metadatos
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ generatedAt: Date.now(), source: 'questlog.gg tRPC (catálogos públicos)', counts: Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v.length : 0])) }, null, 2));
  console.log('Listo.');
})().catch(e => { console.error(e); process.exit(1); });
