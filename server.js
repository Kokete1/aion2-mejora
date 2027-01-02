'use strict';
/**
 * Aion 2 Planner — servidor local (sin dependencias externas).
 * Uso: node server.js   → http://localhost:3210
 * También se usa desde Electron (require('./server').startServer()).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const { ROOT, DATA_DIR, readJson, writeJson, ensureDir, cacheGet, cacheSet } = require('./lib/util');
const ql = require('./lib/questlog');
const nc = require('./lib/nc');
const market = require('./lib/market');
const plan = require('./lib/plan');
const content = require('./lib/content');
const cpWeightsModel = require('./lib/cp');
const builder = require('./lib/builder');
const costs = require('./lib/costs');
const systems = require('./lib/systems');
const farm = require('./lib/farm');
const whatNow = require('./lib/whatNow');
const shopping = require('./lib/shopping');
const guide = require('./lib/guide');
const catalogs = require('./lib/catalogs');
const liveEngine = require('./lib/aionLive');
const armoryLib = require('./lib/aionArmory');
const odylePantheon = require('./lib/odylePantheon');

let APP_VERSION = '1.15.0';
try { APP_VERSION = require('./package.json').version || APP_VERSION; } catch {}

const DEFAULT_PORT = Number(process.env.PORT || 3210);
const PUBLIC_DIR = path.join(ROOT, 'public');
const SEED_PATH = path.join(DATA_DIR, 'seed.json');
const CHAR_DIR = path.join(DATA_DIR, 'characters');
const CUSTOM_REG_PATH = path.join(DATA_DIR, 'custom-characters.json');
const HIDDEN_PATH = path.join(DATA_DIR, 'hidden-characters.json');

const SERVER_NAMES = { 1304: 'Kaisinel' };
const MATERIAL_NAMES = {
  516530001: 'Piedra de superación (único)', 516530002: 'Piedra de superación (héroe)', 516530003: 'Piedra de superación (legendaria)',
  537030001: 'Piedra de amplificación de potencial: Abismo (único)', 536900001: 'Piedra filosofal: Revelación',
  531110003: 'Pergamino de mejora de Runa de enfrentamiento', 531110002: 'Pergamino de mejora de amuleto', 531110006: 'Pergamino de mejora de cinturón',
};

// ---------- seed ----------
let seedCache = null;
let seedMtime = 0;
function getSeed() {
  try {
    const stat = fs.statSync(SEED_PATH);
    if (!seedCache || stat.mtimeMs !== seedMtime) {
      seedCache = readJson(SEED_PATH);
      seedMtime = stat.mtimeMs;
    }
    return seedCache;
  } catch {
    return { characters: {}, generatedAt: 0, cpModel: {} };
  }
}

let liveSelfKey = null; // clave del personaje detectado por la captura propia
function detectActiveCharacter() {
  // El personaje activo es el que la captura ve en el juego; si aún no se conoce, se usa el primero de la lista.
  return liveSelfKey || null;
}

// ---------- almacenamiento de personajes (overrides + registro de importados) ----------
function safeFile(key) { return String(key).replace(/[^a-zA-Z0-9_-]/g, '_') + '.json'; }
function overridePath(key) { return path.join(CHAR_DIR, safeFile(key)); }
function readOverride(key) {
  try { const f = overridePath(key); if (fs.existsSync(f)) return readJson(f); } catch {}
  return null;
}
function writeOverride(key, char) {
  ensureDir(CHAR_DIR);
  writeJson(overridePath(key), char);
}
// Cuadros de Panteón que el usuario marca como «ya los tengo» (por personaje) para no recomendárselos.
const PANTHEON_OWNED_FILE = path.join(DATA_DIR, 'pantheon-owned.json');
function readPantheonOwned() { try { const j = readJson(PANTHEON_OWNED_FILE, {}); return j && typeof j === 'object' && !Array.isArray(j) ? j : {}; } catch { return {}; } }
function pantheonOwnedOf(key) { const a = readPantheonOwned()[String(key)]; return Array.isArray(a) ? a.map(Number).filter(Number.isFinite) : []; }
function writePantheonOwned(key, ids) {
  const m = readPantheonOwned();
  const clean = [...new Set((ids || []).map(Number).filter(Number.isFinite))];
  if (clean.length) m[String(key)] = clean; else delete m[String(key)];
  ensureDir(DATA_DIR);
  writeJson(PANTHEON_OWNED_FILE, m);
  return clean;
}
function loadRegistry() {
  try { return readJson(CUSTOM_REG_PATH, { characters: [] }); } catch { return { characters: [] }; }
}
function saveRegistry(reg) { writeJson(CUSTOM_REG_PATH, reg); }
function registryEntry(key) {
  return (loadRegistry().characters || []).find(c => c.key === key) || null;
}
function customSourceFromKey(key) { return String(key || '').startsWith('nc:'); }
function readHidden() {
  try {
    const h = readJson(HIDDEN_PATH, { characters: [] });
    return { characters: Array.isArray(h.characters) ? h.characters : [] };
  } catch { return { characters: [] }; }
}
function writeHidden(h) { writeJson(HIDDEN_PATH, { characters: h.characters || [] }); }
function hiddenKeySet() { return new Set(readHidden().characters.map(c => c.key)); }

function resolveRecord(key) {
  if (!key) return null;
  if (hiddenKeySet().has(key)) return null;
  const ov = readOverride(key);
  if (ov) return { key, built: true, char: ov, source: ov.source || (customSourceFromKey(key) ? 'custom' : 'local'), override: true };
  const seed = getSeed();
  if (seed.characters && seed.characters[key]) {
    const c = seed.characters[key];
    return { key, built: true, char: c, source: c.source || (customSourceFromKey(key) ? 'custom' : 'local'), override: false };
  }
  const reg = registryEntry(key);
  if (reg) return { key, built: false, char: null, source: 'custom', meta: reg };
  const local = ql.loadCharacters().find(c => c.key === key);
  if (local) {
    return {
      key, built: false, char: null, source: 'local',
      meta: { key, name: local.name, serverId: local.serverId, region: 'eu', source: 'local', serverName: local.serverId === 1304 ? 'Kaisinel' : `Servidor ${local.serverId}`, classId: local.classId, className: local.classId, level: local.level },
    };
  }
  return null;
}

function characterList() {
  const seed = getSeed();
  const hiddenData = readHidden();
  const hidden = new Set(hiddenData.characters.map(c => c.key));
  const activeRaw = detectActiveCharacter();
  const active = activeRaw && !hidden.has(activeRaw) ? activeRaw : null;
  const entries = new Map();

  // 1) personajes del seed (con posible override actualizado)
  for (const [key, sc] of Object.entries(seed.characters || {})) {
    const onDisk = readOverride(key);
    const c = onDisk || sc;
    const q = ql.loadCharacters().find(x => x.key === key);
    entries.set(key, {
      key, name: c.name, className: c.className, classId: c.classId, level: c.level,
      serverId: c.serverId, serverName: c.serverName, region: c.region || 'eu',
      combatPower: c.combatPower, itemLevel: c.itemLevel, gearScore: c.gearScore,
      profileImage: c.profileImage, legion: c.legion,
      isMain: false, built: true, custom: false, local: true,
      questlogUpdatedAt: q?.updatedAt || c.updatedAt || null,
      updatedAt: c.buildMeta?.builtAt || c.updatedAt || null,
    });
  }

  // 2) overrides de personajes que no están en el seed (locales nuevos o importados)
  try {
    if (fs.existsSync(CHAR_DIR)) {
      for (const f of fs.readdirSync(CHAR_DIR)) {
        if (!f.endsWith('.json')) continue;
        try {
          const c = readJson(path.join(CHAR_DIR, f));
          if (!c || !c.key || entries.has(c.key)) continue;
          entries.set(c.key, {
            key: c.key, name: c.name, className: c.className, classId: c.classId, level: c.level,
            serverId: c.serverId, serverName: c.serverName, region: c.region || 'eu',
            combatPower: c.combatPower, itemLevel: c.itemLevel, gearScore: c.gearScore,
            profileImage: c.profileImage, legion: c.legion,
            isMain: false, built: true, custom: c.source === 'custom' || customSourceFromKey(c.key), local: c.source !== 'custom',
            questlogUpdatedAt: c.updatedAt || null, updatedAt: c.buildMeta?.builtAt || null,
          });
        } catch {}
      }
    }
  } catch {}

  // 3) importados registrados pero aún sin analizar
  for (const r of loadRegistry().characters || []) {
    if (entries.has(r.key)) continue;
    entries.set(r.key, {
      key: r.key, name: r.name, className: r.className || '—', classId: r.classId || '', level: r.level || 0,
      serverId: r.serverId, serverName: r.serverName || `Servidor ${r.serverId}`, region: r.region || 'eu',
      combatPower: 0, itemLevel: 0, gearScore: 0, profileImage: r.profileImage || null, legion: '—',
      isMain: false, built: false, needsBuild: true, custom: true, local: false,
      questlogUpdatedAt: null, updatedAt: null,
    });
  }

  // 4) personajes locales de Questlog que todavía no están analizados
  for (const lc of ql.loadCharacters()) {
    if (entries.has(lc.key)) continue;
    entries.set(lc.key, {
      key: lc.key, name: lc.name, className: lc.classId, classId: lc.classId, level: lc.level,
      serverId: lc.serverId, serverName: SERVER_NAMES[lc.serverId] || `Servidor ${lc.serverId}`, region: 'eu',
      combatPower: lc.combatPower || 0, itemLevel: lc.gearScore || 0, gearScore: lc.gearScore || 0,
      profileImage: null, legion: lc.legion || '—', isMain: false,
      built: false, needsBuild: true, custom: false, local: true, questlogUpdatedAt: lc.updatedAt || null, updatedAt: null,
    });
  }

  for (const k of hidden) entries.delete(k);
  const out = [...entries.values()];
  out.sort((a, b) => Number(b.isMain) - Number(a.isMain) || Number(b.built) - Number(a.built) || (b.combatPower || 0) - (a.combatPower || 0) || a.name.localeCompare(b.name));
  const firstBuilt = out.find(x => x.built)?.key || null;
  const activeKey = active || firstBuilt;
  for (const o of out) o.isMain = o.key === activeKey;
  const hiddenOut = hiddenData.characters
    .filter(h => !entries.has(h.key) && !customSourceFromKey(h.key))
    .map(h => ({ key: h.key, name: h.name || String(h.key).split(':').slice(1).join(':') || h.key, serverId: h.serverId || null, serverName: h.serverName || null, hiddenAt: h.hiddenAt || null }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return { active: activeKey, characters: out, hidden: hiddenOut, version: APP_VERSION };
}

// ---------- trabajos en segundo plano (importar / reconstruir equipos) ----------
const jobs = new Map();
let jobSeq = 0;
function sanitizeJob(j) {
  if (!j) return null;
  return { id: j.id, key: j.key, name: j.name, status: j.status, stage: j.stage, message: j.message, done: j.done, total: j.total, current: j.current || null, error: j.error || null, startedAt: j.startedAt, finishedAt: j.finishedAt || null, result: j.result || null };
}
function activeJobFor(key) {
  for (const j of jobs.values()) if (j.key === key && (j.status === 'running' || j.status === 'queued')) return j;
  return null;
}
function startBuildJob(opts) {
  const existing = activeJobFor(opts.key);
  if (existing) return existing;
  const id = 'job_' + (++jobSeq) + '_' + Date.now().toString(36);
  const job = {
    id, key: opts.key, name: opts.name, status: 'running', stage: 'init', message: 'Iniciando análisis…',
    done: 0, total: 0, current: null, error: null, startedAt: Date.now(), finishedAt: null, result: null,
  };
  jobs.set(id, job);
  (async () => {
    try {
      // Todos los análisis se hacen con la API oficial de NC (sin leer archivos de Questlog).
      const mode = 'custom';
      const char = await builder.buildCharacter({
        key: opts.key, name: opts.name, serverId: Number(opts.serverId), region: opts.region || 'eu',
        characterId: opts.characterId, mode,
        onProgress: (p) => {
          if (!p) return;
          if (p.stage) job.stage = p.stage;
          if (p.message) job.message = p.message;
          if (typeof p.done === 'number') job.done = p.done;
          if (typeof p.total === 'number') job.total = p.total;
          job.current = p.current || null;
        },
      });
      // Conservar los datos de sistemas que solo venían de Questlog (Genus, alas, mascotas,
      // Panteón, monolitos, apariencias, abismo, títulos en colección, checklist, monedas…) al
      // reconstruir un personaje que ya los tenía (seed antiguo o análisis anterior): la API
      // oficial de NC no los trae y, sin esto, un reanálisis los dejaría vacíos.
      try {
        const prevList = [readOverride(opts.key), (getSeed().characters && getSeed().characters[opts.key]) || null].filter(Boolean);
        const KEEP = ['genus', 'wingsOwned', 'equippedWingId', 'petsOwned', 'pantheon', 'monoliths', 'skinsUnique', 'skinsCount', 'abyss', 'currencies', 'checklist', 'ownedTitlesIds', 'ownedTitlesCount', 'totalTitlesCount'];
        const isEmpty = (v) => v == null || (Array.isArray(v) && v.length === 0);
        for (const k of KEEP) {
          if (!isEmpty(char[k])) continue;
          const src = prevList.find(p => !isEmpty(p[k]));
          if (src) char[k] = src[k];
        }
      } catch {}
      writeOverride(opts.key, char);
      try { nc.memItemCache.save(); } catch {}
      try { costs.flush(); } catch {}
      if (String(opts.key).startsWith('nc:')) {
        const reg = loadRegistry();
        const idx = reg.characters.findIndex(c => c.key === opts.key);
        const entry = {
          key: opts.key, name: char.name, serverId: char.serverId, region: char.region || 'eu',
          characterId: char.ncCharacterId, serverName: char.serverName, className: char.className, classId: char.classId,
          level: char.level, profileImage: char.profileImage,
          addedAt: idx >= 0 ? reg.characters[idx].addedAt : Date.now(), updatedAt: Date.now(),
        };
        if (idx >= 0) reg.characters[idx] = entry; else reg.characters.push(entry);
        saveRegistry(reg);
      }
      job.status = 'done'; job.stage = 'done'; job.message = 'Análisis completado'; job.done = job.total || job.done;
      job.finishedAt = Date.now();
      job.result = { key: opts.key, name: char.name, combatPower: char.combatPower, itemLevel: char.itemLevel };
    } catch (e) {
      job.status = 'error'; job.error = e.message || String(e); job.message = 'Error: ' + job.error; job.finishedAt = Date.now();
      console.error('[job error]', opts.key, e);
    }
  })();
  return job;
}
// limpiar jobs antiguos
setInterval(() => {
  const now = Date.now();
  for (const [id, j] of jobs) if (j.finishedAt && now - j.finishedAt > 30 * 60 * 1000) jobs.delete(id);
}, 10 * 60 * 1000).unref?.();

// ---------- live profile cache ----------
const profileCache = new Map(); // key -> {at, data}
async function liveProfile(key, char, force) {
  const ttl = 5 * 60 * 1000;
  const hit = profileCache.get(key);
  if (!force && hit && Date.now() - hit.at < ttl) return { ...hit.data, source: 'live-cache' };
  if (!char.ncCharacterId) throw new Error('Sin characterId de NC');
  const prof = await nc.getProfile(char.serverId, char.ncCharacterId, char.region || 'eu');
  const profile = prof.profile || {};
  const statList = prof.stat?.statList || [];
  const itemLevelStat = statList.find(s => s.type === 'ItemLevel' || /item.?level/i.test(s.name || ''));
  const data = {
    combatPower: Number(profile.combatPower || char.combatPower),
    itemLevel: Number(itemLevelStat?.value || char.itemLevel),
    titleName: profile.titleName || char.titleName,
    titleGrade: profile.titleGrade || char.titleGrade,
    level: profile.characterLevel || char.level,
    className: profile.className || char.className,
    ownedTitles: prof.title?.ownedCount ?? char.ownedTitles,
    daevanionBoards: (prof.daevanion?.boardList || []).map(b => ({ id: b.id, name: b.name, openNodes: b.openNodeCount, totalNodes: b.totalNodeCount, openPercent: b.openPercent, icon: b.icon || null })),
    daevanionOpenNodeCount: (prof.daevanion?.boardList || []).reduce((n, b) => n + (b.openNodeCount || 0), 0),
    statsSummary: statList.slice(0, 18).map(s => ({ name: s.name, type: s.type, value: s.value })),
    fetchedAt: Date.now(),
  };
  profileCache.set(key, { at: Date.now(), data });
  return { ...data, source: 'live' };
}

// ---------- market ----------
async function liveMarket(serverId, force) {
  const seed = getSeed();
  let listings = null;
  let exchange = null;
  let priceSource = 'none';
  let marketError = null;
  try {
    listings = await market.getListings(serverId, { force: !!force });
    priceSource = 'live';
  } catch (e) {
    marketError = e.message;
    if (seed.prices && Number(seed.prices.serverId) === Number(serverId)) listings = { ...seed.prices, stale: true };
  }
  try {
    exchange = await market.getExchangeRates(serverId, { force: !!force });
  } catch (e) {
    if (seed.exchange && Number(seed.exchange.serverId) === Number(serverId)) exchange = { ...seed.exchange, stale: true };
  }
  const items = listings ? Object.values(listings.items || {}).map(x => ({ ...x })) : [];
  items.sort((a, b) => a.itemId - b.itemId);
  let all = {};
  if (listings && listings.all) all = listings.all;
  else if (listings && listings.items) {
    for (const [id, v] of Object.entries(listings.items)) all[id] = v;
  }
  return {
    serverId,
    items,
    all,
    updatedAt: listings?.updatedAt || listings?.capturedAt || null,
    totalListings: listings?.totalListings ?? null,
    exchange: exchange ? { kinahPerQuna: exchange.kinahPerQuna, chests: exchange.chests || [], trend: exchange.trend || [], capturedAt: exchange.capturedAt || null } : null,
    priceSource,
    marketError,
  };
}

// ---------- overview ----------
function charDataFresh(record) {
  const char = JSON.parse(JSON.stringify(record.char));
  char.region = char.region || 'eu';
  char.source = record.source;
  if (char.source !== 'custom') {
    try { const cur = ql.getCurrencies(char.key); if (cur.length) char.currencies = cur; } catch {}
  } else if (!Array.isArray(char.currencies)) char.currencies = [];
  return char;
}

async function buildOverview(key, { refresh = false, offline = false } = {}) {
  const seed = getSeed();
  const record = resolveRecord(key);
  if (!record) { const err = new Error('Personaje no encontrado: ' + key); err.status = 404; throw err; }
  if (!record.built) {
    const err = new Error('El personaje aún no está analizado.'); err.status = 409; err.code = 'NEEDS_BUILD'; err.meta = record.meta; throw err;
  }
  const char = charDataFresh(record);
  char.pantheonOwned = pantheonOwnedOf(key);
  const sources = { profile: 'seed', prices: 'none' };
  if (!offline) {
    try {
      const p = await liveProfile(key, char, refresh);
      char.combatPower = p.combatPower;
      char.itemLevel = p.itemLevel;
      char.titleName = p.titleName;
      char.titleGrade = p.titleGrade;
      char.ownedTitles = p.ownedTitles;
      char.daevanionBoards = p.daevanionBoards;
      char.daevanionOpenNodeCount = p.daevanionOpenNodeCount;
      if (p.statsSummary) char.statsSummary = p.statsSummary;
      sources.profile = p.source;
    } catch (e) {
      sources.profile = 'seed (API NC no disponible: ' + e.message + ')';
    }
  }
  // Contexto del modelo de CP (atreia.app): stats reales del juego para
  // personajes locales de Questlog; equipo+sistemas reconstruidos para importados.
  try {
    const isLocal = char.source !== 'custom';
    const localRec = isLocal ? ql.loadCharacters().find(c => c.key === char.key) : null;
    const ctxIl = Number(char.itemLevel || char.gearScore || 0);
    if (localRec?.raw?.stats?.length) {
      char.cpContext = cpWeightsModel.contextFromRawStats(localRec.raw.stats, { itemLevel: ctxIl, className: char.className, totalCp: char.combatPower, source: 'frame' });
    } else if (char.cpContext) {
      char.cpContext = cpWeightsModel.refreshContext(char.cpContext, { itemLevel: ctxIl, totalCp: char.combatPower });
    } else {
      char.cpContext = cpWeightsModel.contextFromChar(char, { itemLevel: ctxIl, totalCp: char.combatPower });
    }
  } catch (e) { console.error('[cp context]', e.message); }

  const mkt = await liveMarket(char.serverId, refresh && !offline);
  sources.prices = mkt.priceSource;
  const priceMap = new Map(Object.entries(mkt.all || {}).map(([id, v]) => [Number(id), v]));
  const planCtx = plan.contextFor(char, priceMap);

  const options = plan.allOptions(char, planCtx);
  const next = plan.bestNextOptions(char, planCtx);
  const summary = plan.upgradeSummary(char, planCtx);
  const pvpOptions = plan.allPvpOptions(char, planCtx);

  const pricesObj = { items: Object.fromEntries(mkt.items.map(i => [i.itemId, i])) };
  const contentData = content.contentPlan(char, pricesObj);
  let systemsData = null;
  try { systemsData = systems.buildSystems(char, { priceMap, cpContext: char.cpContext }); } catch (e) { console.error('[systems error]', e.message); }
  let farmData = null;
  try {
    farmData = farm.buildFarm(char, {
      priceMap, inventory: planCtx.inventory, inventoryKnown: planCtx.inventoryKnown,
      upgrades: { next, all: options, pvp: pvpOptions }, systems: systemsData,
    });
  } catch (e) { console.error('[farm error]', e.message, e.stack); }
  let whatNowData = null;
  try {
    whatNowData = whatNow.buildWhatNow(char, {
      upgrades: { next, all: options, summary }, systems: systemsData, farm: farmData, resources: plan.resourcesOf(char),
    });
  } catch (e) { console.error('[whatNow error]', e.message, e.stack); }
  let shoppingData = null;
  try {
    shoppingData = shopping.buildShopping(char, {
      priceMap, next, systems: systemsData,
      market: { serverId: mkt.serverId, updatedAt: mkt.updatedAt, priceSource: mkt.priceSource, totalListings: mkt.totalListings },
    });
  } catch (e) { console.error('[shopping error]', e.message, e.stack); }

  const gearView = char.gear.map(g => {
    const enriched = (g.steps || []).map((st, i) => plan.enrichStep(char, g, st, i, planCtx));
    const pvpEnriched = (g.pvpSteps || []).map((st, i) => plan.enrichStep(char, g, st, i, planCtx));
    const { steps, pvpSteps, ...rest } = g;
    let soul = null;
    try { soul = builder.analyzeSoulLines(g, catalogs.equipmentItem(g.itemId), char.cpContext); } catch {}
    return {
      ...rest, nextStep: enriched[0] || null, stepCount: (g.steps || []).length, costedStepCount: enriched.filter(x => x.costSupported).length, pvpSteps: pvpEnriched,
      ...(soul ? { soulLines: soul.lines, soulCp: soul.totalCp, soulCpLines: soul.cpLines, soulLinesCount: soul.totalLines, soulAdd: soul.soulAdd || g.soulAdd, soulTable: soul.table || null, soulReroll: soul.reroll || null } : {}),
    };
  });

  const cpWeightTokens = ['WeaponFixingDamage', 'DamageRatio', 'CombatSpeed', 'AmplifyAllDamage', 'AmplifyWeaponDamage', 'PvEAmplifyDamage', 'Critical', 'ArmorDefense', 'HPMax', 'DecreaseDamage', 'MoveSpeed'];
  const cpCtxForWeights = char.cpContext;
  const cpWeights = cpWeightTokens.map(token => {
    const per = cpWeightsModel.perUnit(token, cpCtxForWeights);
    const fmtN = (v) => (Math.round(v * 100) / 100).toLocaleString('es-ES', { maximumFractionDigits: 2 });
    const isPct = cpWeightsModel.isPercentToken(token);
    let perUnitText;
    if (isPct) perUnitText = `+1% ≈ ${fmtN(per)} CP`;
    else if (per < 5) perUnitText = `+100 ≈ ${fmtN(per * 100)} CP`;
    else perUnitText = `+1 ≈ ${fmtN(per)} CP`;
    return { key: token, token, label: cpWeightsModel.labelForToken(token), confidence: cpWeightsModel.confidenceForToken(token), perUnit: Math.round(per * 1000) / 1000, perUnitText };
  });

  return {
    generatedAt: Date.now(),
    appVersion: APP_VERSION,
    seedGeneratedAt: seed.generatedAt,
    cpWeights,
    character: {
      key: char.key, name: char.name, className: char.className, classId: char.classId, level: char.level,
      serverId: char.serverId, serverName: char.serverName, region: char.region, raceName: char.raceName, legion: char.legion,
      ncCharacterId: char.ncCharacterId, profileImage: char.profileImage, titleName: char.titleName, titleGrade: char.titleGrade,
      combatPower: char.combatPower, itemLevel: char.itemLevel, gearScore: char.gearScore,
      daevanionBoards: char.daevanionBoards || [], daevanionOpenNodeCount: char.daevanionOpenNodeCount,
      ownedTitles: char.ownedTitles, currencies: char.currencies, statsSummary: char.statsSummary || null,
      updatedAt: char.updatedAt, source: char.source, custom: char.source === 'custom' || customSourceFromKey(char.key),
      builtAt: char.buildMeta?.builtAt || null,
      sources: { profile: sources.profile, prices: sources.prices },
    },
    resources: plan.resourcesOf(char),
    gear: gearView,
    upgrades: { summary, next, all: options, pvp: pvpOptions },
    systems: systemsData,
    content: contentData,
    farm: farmData,
    whatNow: whatNowData,
    shopping: shoppingData,
    guide: guide.publicGuide(),
    market: (() => {
      const { all, ...pub } = mkt;
      // materiales de mejora relevantes con precio de mercado
      const eqCat = catalogs.equipment();
      const matIds = [516530001, 537030001, 511351003, 511360004, 513551003, 513560004, 511351002, 511360003, 511360001, 513560003, 511351001, 513551001, 536900001, 531110003];
      const materials = matIds.map(id => {
        const p = priceMap.get(Number(id));
        if (!p) return null;
        return { id: Number(id), name: eqCat[String(id)]?.n || MATERIAL_NAMES[id] || ('Material #' + id), price: p.price, minPrice: p.minPrice, median7d: p.median7d, change24h: p.change24h ?? null, listings: p.listings ?? null };
      }).filter(Boolean).sort((a, b) => b.price - a.price);
      pub.materials = materials;
      return pub;
    })(),
    cpModel: 'atreia.app CP model (Global) + Questlog catalog',
    cpModelInfo: {
      name: 'atreia.app CP model', fit: cpWeightsModel.MODEL.fit || null,
      source: char.cpContext?.source || null,
      scale: char.cpContext?.scale ?? 1,
      percentFactor: char.cpContext?.percentFactor ?? 1,
      guardFactor: char.cpContext?.guardFactor ?? 1,
      offense: Math.round(char.cpContext?.offense || 0),
      guard: Math.round(char.cpContext?.guard || 0),
      itemLevel: char.cpContext?.itemLevel || char.itemLevel || 0,
    },
    lootBaseline: seed.lootBaseline || null,
  };
}

// ---------- Panteón · modelo OdyleLab (ideales, precio por CP y comparativa por clase) ----------
function odyRosterEntry(c, m, combatPower, active) {
  const missing = m.missingIdeal || [];
  const topMissing = missing.slice(0, 3).map((id) => { const it = m.items.find((x) => x.id === id); return it ? it.shortName : id; });
  return {
    key: c.key, name: c.name, className: c.className, classId: c.classId, isActive: !!active,
    combatPower: Math.round(Number(combatPower) || 0), scale: m.character.scale,
    currentCp: m.currentTotalCp, idealCp: m.idealTotalCp, gain: m.gain,
    placedCount: m.current.count, missingIdealCount: missing.length,
    unknownCount: (m.current.unknown || []).length, topMissing,
  };
}
function buildPantheonOdyRoster(activeChar, activeModel) {
  const roster = [];
  for (const c of (characterList().characters || [])) {
    if (!c.built) continue;
    try {
      if (c.key === activeChar.key) {
        roster.push(odyRosterEntry({ key: activeChar.key, name: activeChar.name, className: activeChar.className, classId: activeChar.classId }, activeModel, activeChar.combatPower, true));
        continue;
      }
      const rec = resolveRecord(c.key);
      if (!rec || !rec.built) continue;
      const ch = charDataFresh(rec);
      const m = odylePantheon.buildModel(ch, null);
      roster.push(odyRosterEntry({ key: c.key, name: c.name || ch.name, className: c.className || ch.className, classId: c.classId || ch.classId }, m, ch.combatPower, false));
    } catch {}
  }
  roster.sort((a, b) => Number(b.isActive) - Number(a.isActive) || b.combatPower - a.combatPower || a.name.localeCompare(b.name));
  return roster;
}
async function pantheonOdyPayload(characterKey, { refresh = false } = {}) {
  const key = characterKey || characterList().active;
  const record = resolveRecord(key);
  if (!record || !record.built) { const err = new Error('Personaje no encontrado o sin analizar'); err.status = 404; throw err; }
  const char = charDataFresh(record);
  char.pantheonOwned = pantheonOwnedOf(key);
  // CP actual del personaje: usa el perfil de NC que ya cacheó /api/overview (sin otra llamada de red);
  // si no hay caché reciente, se queda el CP guardado del personaje.
  try {
    const hit = profileCache.get(key);
    if (hit && Date.now() - hit.at < 5 * 60 * 1000 && hit.data && Number(hit.data.combatPower) > 0) char.combatPower = Number(hit.data.combatPower);
  } catch {}
  let marketData = await odylePantheon.getMarket(char.serverId, { force: refresh });
  if (!marketData || !marketData.ok || !marketData.pricedCount) {
    // Respaldo: precios del mercado de Questlog (mismos ids de objeto) si OdyleLab no responde.
    try {
      const listings = await market.getListings(char.serverId, { force: refresh });
      const fb = odylePantheon.marketFromListings(listings);
      if (fb && fb.pricedCount) marketData = fb;
    } catch {}
  }
  const model = odylePantheon.buildModel(char, marketData);
  model.roster = buildPantheonOdyRoster(char, model);
  return model;
}

// ---------- comprobar si el equipo cambió y reconstruir ----------
// `force: true` (botón «Actualizar») rehace el análisis siempre, aunque el equipo no haya cambiado de
// nivel: así se releen las piedras de maná, las líneas de alma y la vinculación de cada pieza, que
// pueden cambiar en el juego sin tocar +nivel/ampliación (el chequeo automático solo mira el equipo).
async function syncCharacter(key, opts = {}) {
  const force = !!opts.force;
  const record = resolveRecord(key);
  if (!record) { const e = new Error('Personaje no encontrado'); e.status = 404; throw e; }
  if (!record.built) {
    const meta = record.meta || {};
    const job = startBuildJob({ key, name: meta.name, serverId: meta.serverId, region: meta.region || 'eu', characterId: meta.characterId || meta.ncCharacterId, mode: record.source === 'custom' ? 'custom' : 'local' });
    return { gearChanged: false, needsBuild: true, job: sanitizeJob(job) };
  }
  const char = record.char;
  const region = char.region || 'eu';
  if (force) {
    const job = startBuildJob({
      key, name: char.name, serverId: char.serverId, region, characterId: char.ncCharacterId,
      mode: char.source === 'custom' ? 'custom' : 'local',
    });
    return { gearChanged: false, needsBuild: false, job: sanitizeJob(job), forced: true };
  }
  const equip = await nc.getEquipment(char.serverId, char.ncCharacterId, region);
  const oldFp = char.buildMeta?.fingerprint || builder.fingerprintFromGearList(char.gear || []);
  const newFp = builder.fingerprintFromEquipment(equip);
  if (newFp !== oldFp) {
    const job = startBuildJob({
      key, name: char.name, serverId: char.serverId, region, characterId: char.ncCharacterId,
      mode: char.source === 'custom' ? 'custom' : 'local',
    });
    return { gearChanged: true, needsBuild: false, job: sanitizeJob(job), fingerprintChanged: true };
  }
  return { gearChanged: false, needsBuild: false, job: null };
}

// ---------- estado en vivo (Questlog: Party Finder, grupo y DPS) ----------
let liveCtl = null;
const liveSseClients = new Set();
let liveHeartbeat = null;

function broadcastLive(snap) {
  if (!liveSseClients.size) return;
  let payload;
  try { payload = 'data: ' + JSON.stringify(snap) + '\n\n'; } catch { return; }
  for (const res of liveSseClients) {
    try { res.write(payload); } catch {}
  }
}
function liveSnapshot() {
  const snap = liveCtl ? liveCtl.snapshot() : liveEngine.emptySnapshot();
  // Completar el CP/clase del propio personaje con su ficha de la app (la captura no siempre lo trae en solo).
  try {
    const me = snap.self;
    if (me && me.name) {
      const lower = String(me.name).toLowerCase();
      const ch = characterList().characters.find(c => Number(c.serverId) === Number(me.serverId) && String(c.name).toLowerCase() === lower);
      if (ch) {
        me.combatPower = ch.combatPower || 0; me.classId = ch.classId || me.classId; me.className = ch.className || me.className;
        if (!me.gearScore) me.gearScore = ch.gearScore || 0;
        if (snap.fight) for (const p of snap.fight.participants) if (p.self && !p.combatPower) { p.combatPower = ch.combatPower || 0; if (!p.class) p.class = ch.classId; }
        if (snap.partyFrames) for (const m of snap.partyFrames.members) if (m.self && !m.combatPower) m.combatPower = ch.combatPower || 0;
        if (snap.party && snap.party.self && !snap.party.self.combatPower) { snap.party.self.combatPower = ch.combatPower || 0; if (!snap.party.self.class) snap.party.self.class = ch.classId; }
      }
    }
  } catch {}
  return snap;
}

// ---------- detección automática del personaje propio (captura propia + API oficial NC) ----------
const liveAutoAdding = new Set();

async function onLiveSelf(info) {
  try {
    const name = String((info && info.name) || '').trim();
    const serverId = Number(info && info.serverId);
    if (!name || !(serverId > 0)) return;
    const lower = name.toLowerCase();
    const existing = characterList().characters.find(c => Number(c.serverId) === serverId && String(c.name).toLowerCase() === lower) || null;
    if (existing) {
      liveSelfKey = existing.key;
      if (!existing.built && !activeJobFor(existing.key) && !liveAutoAdding.has(existing.key)) {
        const meta = registryEntry(existing.key) || {};
        const region = meta.region || armoryLib.regionForServer(serverId) || 'eu';
        if (existing.custom) {
          liveAutoAdding.add(existing.key);
          startBuildJob({ key: existing.key, name: existing.name, serverId, region, characterId: meta.characterId || null, mode: 'custom' });
          liveAutoAdding.delete(existing.key);
        }
      }
      return;
    }
    // Respetar personajes que el usuario quitó a propósito.
    const hiddenData = readHidden();
    if (hiddenData.characters.some(h => Number(h.serverId) === serverId && String(h.name || '').toLowerCase() === lower)) return;
    const key = `nc:${serverId}:${name}`;
    if (hiddenData.characters.some(h => h.key === key)) return;
    if (liveAutoAdding.has(key) || activeJobFor(key)) return;
    liveAutoAdding.add(key);
    try {
      const region = armoryLib.regionForServer(serverId) || 'eu';
      let hit = null;
      try {
        const found = await nc.searchCharacters(name, region, 12, serverId);
        hit = ((found && found.results) || []).find(r => Number(r.serverId) === serverId && String(r.name).toLowerCase() === lower) || null;
      } catch (e) { console.warn('[live] La búsqueda oficial falló:', e.message); }
      if (!hit) { console.warn('[live] La API oficial aún no encuentra a', name, 'en el servidor', serverId); return; }
      const reg = loadRegistry();
      let entry = (reg.characters || []).find(c => c.key === key);
      if (!entry) {
        let pcData = {}; try { pcData = await nc.getPcData(hit.region || region); } catch {}
        const rawPc = info.pcId != null ? pcData[info.pcId] : null;
        entry = {
          key, name, serverId, region: hit.region || region, characterId: hit.characterId,
          serverName: hit.serverName || `Servidor ${serverId}`,
          className: rawPc?.classText || info.className || hit.className || '—', classId: rawPc?.className || hit.classId || info.classId || '',
          level: hit.level || info.level || 0, profileImage: hit.profileImage || null,
          addedAt: Date.now(), updatedAt: Date.now(), auto: true,
        };
        reg.characters.push(entry); saveRegistry(reg);
      } else if (hit.characterId && entry.characterId !== hit.characterId) {
        entry.characterId = hit.characterId; entry.updatedAt = Date.now(); saveRegistry(reg);
      }
      liveSelfKey = key;
      startBuildJob({ key, name, serverId, region: hit.region || region, characterId: hit.characterId, mode: 'custom' });
      console.log(`[live] Personaje detectado en el juego: ${name} (servidor ${serverId}). Analizando con la API oficial…`);
    } finally { liveAutoAdding.delete(key); }
  } catch (e) { console.warn('[live] auto-add:', e.message); }
}

// ---------- HTTP helpers ----------
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
// CSP estricta para las páginas de la app: solo scripts y estilos propios (los estilos en línea se
// usan en attributos style="" de las plantillas); las imágenes externas permitidas son solo https.
const HTML_CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; media-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'";

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    ...SECURITY_HEADERS,
  });
  res.end(body);
}
function safeTokenEquals(a, b) {
  if (!a || !b) return false;
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}
function hostAllowed(hostHeader, port) {
  const h = String(hostHeader || '').toLowerCase();
  return h === `127.0.0.1:${port}` || h === `localhost:${port}`;
}
function originAllowed(origin, port) {
  const o = String(origin || '').toLowerCase();
  return o === `http://127.0.0.1:${port}` || o === `http://localhost:${port}`;
}
async function readBody(req, limit = 1e6) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('Body demasiado grande')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { const t = Buffer.concat(chunks).toString('utf8'); resolve(t ? JSON.parse(t) : {}); } catch (e) { reject(new Error('JSON inválido')); } });
    req.on('error', reject);
  });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
function serveStatic(res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  try { rel = decodeURIComponent(rel); } catch {}
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end('Forbidden'); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
  const ext = path.extname(file).toLowerCase();
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', ...SECURITY_HEADERS };
  if (ext === '.html') headers['Content-Security-Policy'] = HTML_CSP;
  res.writeHead(200, headers);
  fs.createReadStream(file).pipe(res);
}

function candidateKeyForResult(r) { return `nc:${r.serverId}:${r.name}`; }
function findExistingKey(r, entries) {
  const lower = String(r.name).toLowerCase();
  for (const e of entries) {
    if (Number(e.serverId) === Number(r.serverId) && String(e.name).toLowerCase() === lower) return e.key;
  }
  return null;
}

// ---------- router ----------
// Protecciones del servidor local (solo escucha en 127.0.0.1):
//  - Host permitido: solo 127.0.0.1:<puerto> o localhost:<puerto> (bloquea DNS rebinding).
//  - Origin: si viene, debe ser el de la propia app (bloquea llamadas desde webs abiertas en el navegador).
//  - Token de sesión aleatorio por arranque para toda la API (salvo /api/health, solo informativo):
//    se entrega a las páginas en /a2-session.js (mismo origen) y viaja en la cabecera X-A2-Token o,
//    para EventSource, en ?token=.
async function handleRequest(req, res, ctx = {}) {
  try {
    const port = ctx.port || DEFAULT_PORT;
    const token = ctx.token || '';
    const hostHeader = req.headers.host || '';
    if (!hostAllowed(hostHeader, port)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
      return res.end('Forbidden');
    }
    const u = new URL(req.url, `http://${hostHeader || 'localhost'}`);
    const p = u.pathname;
    const method = req.method || 'GET';
    const origin = req.headers.origin;
    if (origin && !originAllowed(origin, port)) return sendJson(res, 403, { error: 'Origen no permitido' });

    if (p === '/a2-session.js' && method === 'GET') {
      const body = `window.__A2_TOKEN__=${JSON.stringify(token)};\n`;
      res.writeHead(200, {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Length': Buffer.byteLength(body),
        ...SECURITY_HEADERS,
      });
      return res.end(body);
    }

    if (p.startsWith('/api/') && p !== '/api/health') {
      const provided = req.headers['x-a2-token'] || u.searchParams.get('token') || '';
      if (!safeTokenEquals(provided, token)) return sendJson(res, 401, { error: 'Token de sesión requerido' });
    }

    if (p === '/api/health') {
      let liveInfo = null;
      try { const b = liveSnapshot().bridge; liveInfo = { connected: !!b.connected, status: b.status, port: (b.capture && b.capture.port) || null }; } catch {}
      return sendJson(res, 200, { ok: true, app: 'aion2-mejora', version: APP_VERSION, features: ['dynamic-characters', 'sync', 'overlay', 'live-party-finder', 'dps-meter', 'own-capture', 'independent', 'local-token'], time: Date.now(), seedGeneratedAt: getSeed().generatedAt, live: liveInfo });
    }

    if (p === '/api/live' && method === 'GET') return sendJson(res, 200, liveSnapshot());
    if (p === '/api/live/debug' && method === 'GET') {
      let capture = {};
      try { if (liveCtl && liveCtl.capture && typeof liveCtl.capture.debugStats === 'function') capture = liveCtl.capture.debugStats(); } catch {}
      const live = liveCtl && typeof liveCtl.debugInfo === 'function' ? liveCtl.debugInfo() : null;
      return sendJson(res, 200, { capture, live });
    }
    if (p === '/api/live/stream' && method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
        ...SECURITY_HEADERS,
      });
      res.write('retry: 2000\n\n');
      try { res.write('data: ' + JSON.stringify(liveSnapshot()) + '\n\n'); } catch {}
      liveSseClients.add(res);
      const cleanup = () => { liveSseClients.delete(res); };
      req.on('close', cleanup);
      res.on('close', cleanup);
      res.on('error', cleanup);
      return;
    }

    if (p === '/api/live/armory' && (method === 'POST' || method === 'GET')) {
      let name; let serverId; let fresh = true;
      if (method === 'POST') {
        const body = await readBody(req);
        name = body.name; serverId = body.serverId; fresh = body.fresh !== false;
      } else {
        name = u.searchParams.get('name'); serverId = u.searchParams.get('serverId'); fresh = u.searchParams.get('fresh') !== '0';
      }
      if (!String(name || '').trim() || !(Number(serverId) > 0)) return sendJson(res, 400, { error: 'Faltan datos (name, serverId).' });
      const result = liveCtl ? await liveCtl.refreshArmory(name, Number(serverId), { fresh }) : { found: false, missing: false, error: 'Motor en vivo no iniciado' };
      return sendJson(res, 200, result);
    }

    if (p === '/api/characters' && method === 'GET') return sendJson(res, 200, characterList());

    if (p === '/api/characters/servers' && method === 'GET') {
      const region = nc.REGIONS_SUPPORTED.includes(u.searchParams.get('region')) ? u.searchParams.get('region') : 'eu';
      try {
        const servers = await nc.getServers(region);
        return sendJson(res, 200, { region, servers });
      } catch (e) {
        return sendJson(res, 502, { error: 'No se pudo obtener la lista de servidores: ' + e.message, region, servers: [] });
      }
    }

    if (p === '/api/characters/search' && method === 'GET') {
      const q = u.searchParams.get('q') || '';
      const region = nc.REGIONS_SUPPORTED.includes(u.searchParams.get('region')) ? u.searchParams.get('region') : 'eu';
      const serverId = Number(u.searchParams.get('serverId')) > 0 ? Number(u.searchParams.get('serverId')) : null;
      const found = await nc.searchCharacters(q, region, 24, serverId);
      const entries = characterList().characters;
      const results = found.results.map(r => {
        const existingKey = findExistingKey(r, entries);
        return { ...r, existingKey, existing: !!existingKey };
      });
      return sendJson(res, 200, { results, total: found.total, region, serverId });
    }

    if (p === '/api/characters/import' && method === 'POST') {
      const body = await readBody(req);
      const name = String(body.name || '').trim();
      const serverId = Number(body.serverId);
      const region = nc.REGIONS_SUPPORTED.includes(body.region) ? body.region : 'eu';
      const characterId = body.characterId ? decodeURIComponent(String(body.characterId)) : null;
      if (!name || !serverId || !characterId) return sendJson(res, 400, { error: 'Faltan datos del personaje (name, serverId, characterId).' });
      const entries = characterList().characters;
      // Si el personaje local estaba oculto, restaurarlo en vez de duplicarlo como importado.
      const hiddenData = readHidden();
      const hiddenLocal = hiddenData.characters.find(c => !customSourceFromKey(c.key) && Number(c.serverId) === serverId && String(c.name).toLowerCase() === name.toLowerCase());
      if (hiddenLocal) {
        hiddenData.characters = hiddenData.characters.filter(c => c.key !== hiddenLocal.key);
        writeHidden(hiddenData);
        const rec = resolveRecord(hiddenLocal.key);
        if (rec && rec.built) return sendJson(res, 200, { key: hiddenLocal.key, existing: true, job: null, restored: true });
        const job = startBuildJob({ key: hiddenLocal.key, name: hiddenLocal.name || name, serverId, region, characterId, mode: 'local' });
        return sendJson(res, 200, { key: hiddenLocal.key, existing: false, job: sanitizeJob(job), restored: true });
      }
      // Si ya existe localmente o importado con el mismo nombre/servidor, reutilizarlo.
      const existing = entries.find(e => Number(e.serverId) === serverId && String(e.name).toLowerCase() === name.toLowerCase());
      if (existing) {
        if (existing.built) return sendJson(res, 200, { key: existing.key, existing: true, job: null });
        const job = startBuildJob({ key: existing.key, name: existing.name, serverId, region: existing.region || region, characterId: existing.characterId || characterId, mode: existing.custom ? 'custom' : 'local' });
        return sendJson(res, 200, { key: existing.key, existing: false, job: sanitizeJob(job) });
      }
      const key = `nc:${serverId}:${name}`;
      // Si el usuario lo había quitado antes, al volver a añadirlo se limpia el descarte.
      const beforeHidden = hiddenData.characters.length;
      hiddenData.characters = hiddenData.characters.filter(c => !(c.key === key || (customSourceFromKey(c.key) && Number(c.serverId) === serverId && String(c.name || '').toLowerCase() === name.toLowerCase())));
      if (hiddenData.characters.length !== beforeHidden) writeHidden(hiddenData);
      // registrar ya para que aparezca aunque se cierre la app a mitad
      const reg = loadRegistry();
      if (!reg.characters.find(c => c.key === key)) {
        const pcData = await nc.getPcData(region).catch(() => ({}));
        const rawPc = body.pcId != null ? pcData[body.pcId] : null;
        reg.characters.push({
          key, name, serverId, region, characterId, serverName: body.serverName || `Servidor ${serverId}`,
          className: body.className || rawPc?.classText || '—', classId: body.classId || (rawPc?.className || '').toLowerCase(),
          level: body.level || 0, profileImage: body.profileImage || null, addedAt: Date.now(), updatedAt: Date.now(),
        });
        saveRegistry(reg);
      }
      const job = startBuildJob({ key, name, serverId, region, characterId, mode: 'custom' });
      return sendJson(res, 200, { key, existing: false, job: sanitizeJob(job) });
    }

    if (p === '/api/characters/build' && method === 'POST') {
      const body = await readBody(req);
      const key = String(body.key || '');
      const rec = resolveRecord(key);
      if (!rec) return sendJson(res, 404, { error: 'Personaje no encontrado' });
      if (rec.built) return sendJson(res, 200, { key, alreadyBuilt: true, job: null });
      const meta = rec.meta || {};
      const job = startBuildJob({ key, name: meta.name, serverId: meta.serverId, region: meta.region || 'eu', characterId: meta.characterId || meta.ncCharacterId, mode: rec.source === 'custom' ? 'custom' : 'local' });
      return sendJson(res, 200, { key, alreadyBuilt: false, job: sanitizeJob(job) });
    }

    if (p === '/api/characters/remove' && method === 'POST') {
      const body = await readBody(req);
      const key = String(body.key || '');
      if (!key) return sendJson(res, 400, { error: 'Falta la clave del personaje.' });
      const entries = characterList().characters;
      const ch = entries.find(e => e.key === key) || null;
      const regEntry = registryEntry(key);
      const isCustom = customSourceFromKey(key) || !!regEntry || !!(ch && ch.custom);
      if (isCustom) {
        const reg = loadRegistry();
        reg.characters = (reg.characters || []).filter(c => c.key !== key);
        saveRegistry(reg);
        try { const f = overridePath(key); if (fs.existsSync(f)) fs.unlinkSync(f); } catch {}
        const hiddenData = readHidden();
        hiddenData.characters = hiddenData.characters.filter(c => c.key !== key);
        // Recordar el descarte para que la captura en vivo no lo vuelva a añadir solo.
        hiddenData.characters.push({ key, name: ch?.name || String(key).split(':').slice(2).join(':') || key, serverId: ch?.serverId || Number(String(key).split(':')[1]) || null, serverName: ch?.serverName || null, hiddenAt: Date.now(), dismissed: true });
        writeHidden(hiddenData);
        if (liveSelfKey === key) liveSelfKey = null;
        profileCache.delete(key);
        return sendJson(res, 200, { ok: true, key, type: 'custom', name: ch?.name || key });
      }
      if (!ch) return sendJson(res, 404, { error: 'Personaje no encontrado en la lista.' });
      // Personaje local de Questlog: no se borra de Questlog; se oculta de la app y se puede restaurar.
      const hiddenData = readHidden();
      if (!hiddenData.characters.some(c => c.key === key)) {
        hiddenData.characters.push({ key, name: ch.name, serverId: ch.serverId || null, serverName: ch.serverName || null, hiddenAt: Date.now() });
        writeHidden(hiddenData);
      }
      profileCache.delete(key);
      return sendJson(res, 200, { ok: true, key, type: 'local', name: ch.name, restorable: true });
    }

    if (p === '/api/characters/restore' && method === 'POST') {
      const body = await readBody(req);
      const key = String(body.key || '');
      if (!key) return sendJson(res, 400, { error: 'Falta la clave del personaje.' });
      const hiddenData = readHidden();
      const hit = hiddenData.characters.find(c => c.key === key);
      if (!hit) return sendJson(res, 404, { error: 'El personaje no está oculto.' });
      hiddenData.characters = hiddenData.characters.filter(c => c.key !== key);
      writeHidden(hiddenData);
      const list = characterList();
      return sendJson(res, 200, { ok: true, key, character: list.characters.find(c => c.key === key) || null });
    }

    if (p === '/api/pantheon-owned' && method === 'GET') {
      const key = u.searchParams.get('character') || '';
      return sendJson(res, 200, { key, ids: key ? pantheonOwnedOf(key) : [] });
    }

    if (p === '/api/pantheon-owned' && method === 'POST') {
      const body = await readBody(req);
      const key = String(body.key || '');
      const rec = key ? resolveRecord(key) : null;
      if (!key || !rec) return sendJson(res, 404, { error: 'Personaje no encontrado' });
      let ids = pantheonOwnedOf(key);
      if (Array.isArray(body.ids)) ids = body.ids;
      else {
        const id = Number(body.id);
        if (!Number.isFinite(id)) return sendJson(res, 400, { error: 'Falta el id del cuadro.' });
        ids = body.owned === false ? ids.filter(x => Number(x) !== id) : [...ids, id];
      }
      const saved = writePantheonOwned(key, ids);
      return sendJson(res, 200, { ok: true, key, ids: saved });
    }

    if (p === '/api/pantheon/odyle' && method === 'GET') {
      const key = u.searchParams.get('character') || characterList().active;
      const refreshOdy = u.searchParams.get('refresh') === '1';
      try {
        const data = await pantheonOdyPayload(key, { refresh: refreshOdy });
        return sendJson(res, 200, data);
      } catch (e) {
        return sendJson(res, e.status || 500, { error: e.message || 'No se pudo calcular el Panteón de OdyleLab' });
      }
    }

    if (p === '/api/jobs' && method === 'GET') {
      const id = u.searchParams.get('id');
      const j = jobs.get(id);
      if (!j) return sendJson(res, 404, { error: 'Trabajo no encontrado' });
      return sendJson(res, 200, sanitizeJob(j));
    }

    if (p === '/api/update/sync' && method === 'POST') {
      const body = await readBody(req);
      const key = String(body.key || '');
      const result = await syncCharacter(key, { force: !!body.force });
      return sendJson(res, 200, { key, ...result });
    }

    if (p === '/api/overview' && method === 'GET') {
      const key = u.searchParams.get('character') || characterList().active;
      const refresh = u.searchParams.get('refresh') === '1';
      const offline = u.searchParams.get('offline') === '1';
      const data = await buildOverview(key, { refresh, offline });
      return sendJson(res, 200, data);
    }

    if (p === '/api/plan' && method === 'GET') {
      const key = u.searchParams.get('character') || characterList().active;
      const budget = Number(u.searchParams.get('budget') || 10000000);
      const useInventory = u.searchParams.get('useInventory') !== '0';
      const record = resolveRecord(key);
      if (!record || !record.built) return sendJson(res, 404, { error: 'Personaje no encontrado o sin analizar' });
      const char = charDataFresh(record);
      let priceMap = null;
      try {
        const l = await market.getListings(char.serverId);
        if (l && l.all) priceMap = new Map(Object.entries(l.all).map(([id, v]) => [Number(id), v]));
      } catch {}
      const includeRunes = u.searchParams.get('runes') === '1';
      const result = plan.buildBudgetPlan(char, budget, { priceMap, useInventory, includeRunes });
      return sendJson(res, 200, { character: key, ...result });
    }

    if (p === '/api/debug/content' && method === 'GET') {
      const key = u.searchParams.get('character') || characterList().active;
      const record = resolveRecord(key);
      if (!record || !record.built) return sendJson(res, 404, { error: 'Personaje no encontrado' });
      const char = charDataFresh(record);
      const seed = getSeed();
      const prices = { items: Object.fromEntries((seed.prices?.items ? Object.values(seed.prices.items) : []).map(i => [i.itemId, i])) };
      return sendJson(res, 200, { runStats: ql.getRunStats(char.name), allRunStats: ql.getRunStats(null), content: content.contentPlan(char, prices) });
    }

    if (p.startsWith('/api/')) return sendJson(res, 404, { error: 'Ruta API no encontrada' });
    return serveStatic(res, p);
  } catch (e) {
    console.error('[error]', e.message || e);
    return sendJson(res, e.status || 500, { error: e.message || 'Error interno', code: e.code || null, meta: e.meta || null });
  }
}

// ---------- startServer ----------
function startServer({ port = DEFAULT_PORT, host = '127.0.0.1' } = {}) {
  ensureDir(DATA_DIR);
  ensureDir(CHAR_DIR);
  const apiToken = crypto.randomBytes(32).toString('hex');
  const ctx = { port, token: apiToken };
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => handleRequest(req, res, ctx));
    srv.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        const url = `http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}`;
        resolve({ existing: true, port, url, server: null });
      } else reject(err);
    });
    srv.listen(port, host, () => {
      const url = `http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}`;
      console.log(`\n  Aion 2 Planner v${APP_VERSION} escuchando en ${url}\n`);
      // Motor en vivo propio: captura Npcap + protocolo Aion 2 (sin Questlog).
      try {
        liveCtl = liveEngine.createLive();
        liveCtl.on('change', broadcastLive);
        liveCtl.on('self', (info) => { onLiveSelf(info).catch((e) => console.warn('[live] self:', e.message)); });
        liveCtl.start();
        if (!liveHeartbeat) {
          liveHeartbeat = setInterval(() => {
            for (const client of liveSseClients) { try { client.write(': ping\n\n'); } catch {} }
          }, 15000);
          if (liveHeartbeat.unref) liveHeartbeat.unref();
        }
        srv.on('close', () => {
          try { liveCtl.stop(); } catch {}
          liveCtl = null;
          for (const client of liveSseClients) { try { client.end(); } catch {} }
          liveSseClients.clear();
        });
      } catch (e) { console.warn('[live] No se pudo iniciar el motor en vivo:', e.message); }
      resolve({ server: srv, port, url, existing: false, token: apiToken });
    });
  });
}

if (require.main === module) {
  startServer({ port: DEFAULT_PORT }).then((r) => {
    if (r.existing) console.log(`Ya había un servidor escuchando en ${r.url}`);
  }).catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { startServer, buildOverview, syncCharacter, characterList, resolveRecord, readOverride, writeOverride, loadRegistry, saveRegistry, liveSnapshot, APP_VERSION };
