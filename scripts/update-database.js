'use strict';
/**
 * Actualiza los catálogos de contenido desde la base de datos pública de Questlog:
 *   - data/catalogs/dungeonsDb.json.gz  (mazmorras, raids, diarias, despertar: recompensas, probabilidades, jefes)
 *   - data/catalogs/sources.json.gz     (fuentes de obtención de materiales, almas de mascota, arcanas, magia, etc.)
 *
 * Uso:
 *   node scripts/update-database.js                 -> actualiza ambos (incremental: solo descarga lo que falta)
 *   node scripts/update-database.js --dungeons      -> solo mazmorras
 *   node scripts/update-database.js --sources       -> solo fuentes
 *   node scripts/update-database.js --fresh         -> vuelve a descargar todo
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const CAT_DIR = path.join(ROOT, 'data', 'catalogs');
const DUNGEONS_OUT = path.join(CAT_DIR, 'dungeonsDb.json.gz');
const SOURCES_OUT = path.join(CAT_DIR, 'sources.json.gz');
const QL_DIR = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Questlog', 'aion-2');
const API = 'https://questlog.gg/aion-2/api/database/trpc/';
const LANG = 'es';
const args = new Set(process.argv.slice(2));
const FRESH = args.has('--fresh');
let doDungeons = args.has('--dungeons');
let doSources = args.has('--sources');
if (!doDungeons && !doSources) { doDungeons = true; doSources = true; }
if (args.has('--all')) { doDungeons = true; doSources = true; }

const KEY_SOURCE_IDS = [
  310900001, 531110003, 531110002, 531110006, 516530001, 566530001, 536530001,
  631800004, 631800002, 661800004, 661800002, 611800002,
  536900001, 537030001, 930100023, 930100003, 930100018, 930100026, 930100027, 930100028, 930100034,
  531900003, 531900011, 531900012, 531900013, 531900014, 531900010, 531900027,
  631700001, 512000014,
  610610013, 610610014, 610610015, 610610016,
];
const EXTRA_DUNGEON_IDS = [
  160001, 160002, 160003, 900001, 900002, 900003,
  910011, 910012, 910013, 910014, 910015, 910016, 910021, 910022, 910023, 910024, 910025, 910026,
  910031, 910032, 910033, 910034, 910035, 910036, 910041, 910042, 910043, 910044, 910045, 910046,
  910051, 910052, 910053, 910054, 910055, 910056, 910057, 910061, 910062, 910063, 910064, 910065, 910066, 910067,
];
const ODYLE_IDS = new Set([610610013, 610610014, 610610015, 610610016]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function readGz(file) { try { return JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString('utf8')); } catch { return null; } }
function writeGz(file, obj) { const gz = zlib.gzipSync(Buffer.from(JSON.stringify(obj)), { level: 9 }); fs.writeFileSync(file, gz); return gz.length; }
async function trpc(proc, input) {
  const url = API + proc + '?input=' + encodeURIComponent(JSON.stringify(input));
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const t = await r.text();
      let j = null; try { j = JSON.parse(t); } catch {}
      if (j?.result?.data !== undefined) return j.result.data;
      if (r.status === 429 || r.status >= 500) { await sleep(1200 * (attempt + 1)); continue; }
      return null;
    } catch (e) { await sleep(800 * (attempt + 1)); }
  }
  return null;
}

function localRunItems() {
  const ids = new Set();
  try {
    for (const f of fs.readdirSync(path.join(QL_DIR, 'runs'))) {
      try { const r = JSON.parse(fs.readFileSync(path.join(QL_DIR, 'runs', f), 'utf8')); for (const it of r.items || []) ids.add(Number(it.item)); } catch {}
    }
  } catch {}
  return ids;
}
function localRunDungeonIds() {
  const ids = new Set();
  try {
    for (const f of fs.readdirSync(path.join(QL_DIR, 'runs'))) {
      try { const r = JSON.parse(fs.readFileSync(path.join(QL_DIR, 'runs', f), 'utf8')); if (r.dungeon) ids.add(String(r.dungeon)); } catch {}
    }
  } catch {}
  return ids;
}
function gameDataDungeonIds() {
  const ids = new Set();
  try {
    const gd = JSON.parse(fs.readFileSync(path.join(QL_DIR, 'game-data-v2.json'), 'utf8')).value;
    for (const d of gd.dungeons || []) if (d.id) ids.add(String(d.id));
  } catch {}
  return ids;
}
function equipmentCatalog() {
  const eq = readGz(path.join(CAT_DIR, 'equipment.json.gz')) || {};
  return eq;
}

function compactDungeon(d) {
  return {
    id: String(d.id), name: d.name, cat: d.mainCategory || 'unknown', type: d.dungeonType || null, diff: d.difficulty || null, tier: d.tier || null,
    stage: d.stage ?? null, stageItemLevel: d.stageItemLevel ?? 0,
    members: [d.recommendMinMembers ?? null, d.recommendMaxMembers ?? null], level: d.recommendLevel ?? null, mapId: d.mapId ?? null,
    odyleCost: d.odyleEnergyCost ?? null, ceiling: d.ceilingCount ?? null,
    rewards: (d.dungeonRewardsItems || []).map(x => ({ id: String(x.id), name: x.name, chance: x.chance ?? null, min: x.countMin ?? 1, max: x.countMax ?? 1, rt: x.rewardType || null, cat: x.mainCategory || null, sub: x.subCategory || null, grade: x.grade ?? null })),
    bosses: (d.dungeonHasBossNpcs || []).map(b => ({ id: String(b.id), name: b.name })),
    ach: (d.dungeonHasAchievements || []).length,
  };
}
function compactSource(d) {
  return {
    id: String(d.id), name: d.name, icon: d.icon, grade: d.grade, mainCategory: d.mainCategory, subCategory: d.subCategory || null,
    description: (d.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300),
    npcs: (d.itemIsDroppedByNpcs || []).map(x => ({ id: String(x.id), name: x.name, level: x.level, chance: x.chance, countMin: x.countMin, countMax: x.countMax })),
    dungeons: (d.itemIsRewardOfDungeons || []).map(x => ({ id: String(x.id), name: x.name, chance: x.chance, cat: x.mainCategory })),
    quests: (d.itemIsRewardOfQuests || []).length, ach: (d.itemIsRewardOfAchievements || []).length,
    containers: (d.itemIsContainedInItems || []).map(x => ({ id: String(x.id), name: x.name })),
    gather: (d.itemIsObtainedFromGatherables || []).map(x => ({ id: String(x.id), name: x.name })),
    pass: (d.itemIsRewardOfDaevaPasses || []).length, supply: (d.itemIsRewardOfSupplyRequests || []).length,
    sets: d.itemIsPartOfItemSets || null, recipeOut: (d.itemIsOutputOfRecipes || []).length, recipeIn: (d.itemIsInputOfRecipes || []).length,
    exchangeType: d.exchangeType || null, sellPrice: d.sellPrice ?? null,
  };
}

async function updateSources() {
  const existing = FRESH ? {} : (readGz(SOURCES_OUT) || {});
  const all = { ...existing };
  const eq = equipmentCatalog();
  const queue = []; const queued = new Map(); // id -> depth
  const enqueue = (id, depth = 0) => {
    id = String(Number(id)); if (!id || id === 'NaN') return;
    if (queued.has(id)) { if (depth < queued.get(id)) queued.set(id, depth); return; }
    queued.set(id, depth); queue.push(id);
  };
  for (const id of KEY_SOURCE_IDS) enqueue(id, 0);
  for (const [id, it] of Object.entries(eq)) { if (it.mg || it.mc === 'arcana' || it.mc === 'pantheon') enqueue(id, 0); }
  for (const id of localRunItems()) if (!ODYLE_IDS.has(id)) enqueue(id, 0);
  for (const id of Object.keys(existing)) enqueue(id, 0); // conservar lo que ya hubiera
  // contenedores de los items ya presentes en el catálogo (los actuales y los nuevos)
  const seedContainers = new Set();
  for (const s of Object.values(existing)) for (const c of s.containers || []) seedContainers.add(String(c.id));
  for (const id of seedContainers) enqueue(id, 1);

  let fetched = 0, errs = 0, processed = 0;
  const seen = new Set();
  while (queue.length) {
    const id = queue.shift(); if (seen.has(id)) continue; seen.add(id);
    const depth = queued.get(id) ?? 0;
    processed++;
    if (!FRESH && all[id]) {
      // ya existe: aún así revisamos sus contenedores por si faltan
      if (depth < 2) for (const c of all[id].containers || []) { const cid = String(c.id); if (!seen.has(cid) && !(cid in all)) enqueue(cid, depth + 1); }
      continue;
    }
    const d = await trpc('item.get', { id, language: LANG });
    if (!d) { errs++; console.error('  ! sin datos para item', id); continue; }
    all[id] = compactSource(d);
    fetched++;
    if (depth < 2) for (const c of all[id].containers || []) { const cid = String(c.id); if (!seen.has(cid) && !all[cid]) enqueue(cid, depth + 1); }
    if (fetched % 40 === 0) console.log(`  fuentes: ${fetched} descargadas (${processed}/${processed + queue.length})`);
    await sleep(70);
  }
  const sorted = {}; for (const k of Object.keys(all).sort((a, b) => Number(a) - Number(b))) sorted[k] = all[k];
  const bytes = writeGz(SOURCES_OUT, sorted);
  console.log(`sources.json.gz -> ${Object.keys(sorted).length} registros (${(bytes / 1024).toFixed(0)} KB), ${fetched} descargados, ${errs} errores`);
  return sorted;
}

async function updateDungeons() {
  const existing = FRESH ? {} : (readGz(DUNGEONS_OUT) || {});
  const raw = { ...existing };
  const ids = new Set();
  for (const id of EXTRA_DUNGEON_IDS) ids.add(String(id));
  for (const id of gameDataDungeonIds()) ids.add(id);
  for (const id of localRunDungeonIds()) ids.add(id);
  for (const id of Object.keys(existing)) ids.add(id); // conservar lo que ya hubiera
  // IDs de mazmorra donde caen los materiales clave
  for (const itemId of ['930100023', '536900001', '631800004']) {
    const d = await trpc('item.get', { id: itemId, language: LANG });
    for (const x of d?.itemIsRewardOfDungeons || []) if (x.id) ids.add(String(x.id));
    await sleep(70);
  }
  let fetched = 0, errs = 0;
  const list = [...ids];
  for (const id of list) {
    if (!FRESH && raw[id]) continue;
    const d = await trpc('dungeon.get', { id, language: LANG });
    if (!d) { errs++; console.error('  ! sin datos para mazmorra', id); continue; }
    raw[id] = compactDungeon(d); fetched++;
    if (fetched % 25 === 0) console.log(`  mazmorras: ${fetched} descargadas (${fetched}/${list.length})`);
    await sleep(70);
  }
  // eliminar registros vacíos o inválidos
  for (const [id, d] of Object.entries(raw)) if (!d || !d.name) delete raw[id];
  const sorted = {}; for (const k of Object.keys(raw).sort((a, b) => Number(a) - Number(b))) sorted[k] = raw[k];
  const bytes = writeGz(DUNGEONS_OUT, sorted);
  const byCat = {}; for (const d of Object.values(sorted)) byCat[d.cat] = (byCat[d.cat] || 0) + 1;
  console.log(`dungeonsDb.json.gz -> ${Object.keys(sorted).length} registros (${(bytes / 1024).toFixed(0)} KB), ${fetched} descargados, ${errs} errores; categorías: ${JSON.stringify(byCat)}`);
  return sorted;
}

(async () => {
  fs.mkdirSync(CAT_DIR, { recursive: true });
  if (doSources) { console.log('Actualizando fuentes de obtención…'); await updateSources(); }
  if (doDungeons) { console.log('Actualizando catálogo de mazmorras…'); await updateDungeons(); }
  console.log('Listo.');
})().catch(e => { console.error(e); process.exit(1); });
