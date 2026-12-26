'use strict';
/**
 * Consulta de armadura/equipo de cualquier personaje en la API oficial de Aion 2 Global.
 *
 * Questlog sólo expone clase, nivel, nivel de equipo y poder de combate de los
 * solicitantes de Party Finder; para ver su equipo consultamos directamente la
 * API pública de NC (búsqueda -> ficha -> equipo), con caché y límite de
 * concurrencia para no saturar la API cuando entran varios solicitantes.
 */
const { fetchJson } = require('./util');

const SEARCH_URL = 'https://api-search.plaync.com/aion2global/search/v2/character';
const API_BASE = 'https://aion2.plaync.com';
const LANG = 'en-US';

// Prefijo del id de servidor -> región global (11xx/21xx NA Este, 12xx/22xx NA Oeste, 13xx/23xx EU, 14xx/24xx LA, 15xx/25xx Asia).
const REGION_BY_PREFIX = {
  11: 'nae', 12: 'naw', 13: 'eu', 14: 'la', 15: 'as',
  21: 'nae', 22: 'naw', 23: 'eu', 24: 'la', 25: 'as',
};

const SLOT_ES = {
  MainHand: 'Arma principal', SubHand: 'Mano secundaria', Helmet: 'Casco', Shoulder: 'Hombreras',
  Torso: 'Peto', Pants: 'Grebas', Gloves: 'Guantes', Boots: 'Botas', Cape: 'Capa', Belt: 'Cinturón',
  Necklace: 'Collar', Earring1: 'Pendiente 1', Earring2: 'Pendiente 2', Ring1: 'Anillo 1', Ring2: 'Anillo 2',
  Bracelet1: 'Pulsera 1', Bracelet2: 'Pulsera 2', Amulet: 'Amuleto', Rune1: 'Runa 1', Rune2: 'Runa 2',
  Arcana1: 'Arcana 1', Arcana2: 'Arcana 2', Arcana3: 'Arcana 3', Arcana4: 'Arcana 4', Arcana5: 'Arcana 5', Arcana6: 'Arcana 6',
};
const GRADE_ES = {
  Common: 'Común', Rare: 'Raro', Hero: 'Heroico', Unique: 'Único', Epic: 'Épico', Legend: 'Legendario', Special: 'Especial',
};

function regionForServer(serverId) {
  const id = Number(serverId);
  if (!Number.isFinite(id) || id < 1000) return null;
  return REGION_BY_PREFIX[Math.floor(id / 100)] || null;
}

function stripTags(s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim(); }

function normalizeEquipment(json) {
  const list = json && json.equipment && Array.isArray(json.equipment.equipmentList) ? json.equipment.equipmentList : [];
  return list.map((it) => {
    const slotName = String(it.slotPosName || '');
    return {
      slot: Number(it.slotPos) || 0,
      slotName,
      slotLabel: SLOT_ES[slotName] || slotName || 'Objeto',
      name: stripTags(it.name || '') || 'Objeto',
      grade: String(it.grade || 'Common'),
      gradeLabel: GRADE_ES[it.grade] || String(it.grade || 'Común'),
      enchant: Number(it.enchantLevel) || 0,
      exceed: Number(it.exceedLevel) || 0,
      icon: it.icon || null,
      id: Number(it.id) || 0,
    };
  }).sort((a, b) => a.slot - b.slot);
}

// ---------- caché + cola de concurrencia ----------
const cache = new Map();     // key -> { at, ttl, res }
const inflight = new Map();  // key -> Promise
const TTL_FOUND = 10 * 60 * 1000;
const TTL_PARTIAL = 45 * 1000;
const TTL_MISSING = 2 * 60 * 1000;
const TTL_ERROR = 20 * 1000;
const MAX_CONCURRENT = 2;
let active = 0;
const queue = [];

function pump() {
  while (active < MAX_CONCURRENT && queue.length) {
    const job = queue.shift();
    active++;
    Promise.resolve().then(job.task).then(job.resolve, job.reject).finally(() => { active--; pump(); });
  }
}
function enqueue(task) {
  return new Promise((resolve, reject) => { queue.push({ task, resolve, reject }); pump(); });
}

async function doLookup(name, serverId, timeoutMs) {
  const region = regionForServer(serverId);
  if (!region) return { found: false, missing: true, reason: 'region' };
  const q = new URLSearchParams({
    region, localeInfo: LANG, keyword: name, serverId: String(serverId), page: '1', size: '30',
  });
  let s;
  try { s = await fetchJson(SEARCH_URL + '?' + q.toString(), {}, timeoutMs); }
  catch (e) { return { found: false, missing: false, error: 'Búsqueda: ' + (e.message || 'error de red') }; }
  if (!s.ok || !s.json || !Array.isArray(s.json.list)) {
    return { found: false, missing: s.status === 404, error: s.ok ? 'Respuesta de búsqueda inválida' : 'Búsqueda HTTP ' + s.status };
  }
  const want = name.toLowerCase();
  const hit = s.json.list.find((x) => Number(x.serverId) === serverId && stripTags(x.name).toLowerCase() === want);
  if (!hit || !hit.characterId) return { found: false, missing: true };
  let characterId;
  try { characterId = decodeURIComponent(String(hit.characterId)); } catch { characterId = String(hit.characterId); }

  const params = new URLSearchParams({ lang: LANG, region, characterId, serverId: String(serverId) });
  const infoUrl = `${API_BASE}/api/character/info?${params.toString()}`;
  const equipUrl = `${API_BASE}/api/character/equipment?${params.toString()}`;
  let infoRes; let eqRes;
  try {
    [infoRes, eqRes] = await Promise.all([
      fetchJson(infoUrl, {}, timeoutMs),
      fetchJson(equipUrl, {}, timeoutMs).catch((e) => ({ ok: false, status: 0, json: null, error: e.message })),
    ]);
  } catch (e) { return { found: false, missing: false, error: 'Ficha: ' + (e.message || 'error de red') }; }
  if (infoRes.status === 404 || !infoRes.json || !infoRes.json.profile || !infoRes.json.profile.characterName) {
    return { found: false, missing: infoRes.status === 404, error: infoRes.ok ? 'Ficha sin perfil' : 'Ficha HTTP ' + infoRes.status };
  }
  const profile = infoRes.json.profile;
  const stats = (infoRes.json.stat && Array.isArray(infoRes.json.stat.statList)) ? infoRes.json.stat.statList : [];
  const ilStat = stats.find((x) => x && x.type === 'ItemLevel');
  const equipment = eqRes && eqRes.ok ? normalizeEquipment(eqRes.json) : [];
  const className = String(profile.className || '');
  return {
    found: true,
    name: String(profile.characterName || name),
    serverId,
    serverName: String(profile.serverName || hit.serverName || ('Servidor ' + serverId)),
    region,
    characterId,
    className,
    classId: className.toLowerCase(),
    level: Number(profile.characterLevel) || 0,
    combatPower: Number(profile.combatPower) || 0,
    itemLevel: ilStat ? Number(ilStat.value) || 0 : 0,
    gearScore: ilStat ? Number(ilStat.value) || 0 : 0,
    legion: profile.regionName || null,
    raceName: profile.raceName || null,
    titleName: profile.titleName || null,
    equipment,
    partial: !(eqRes && eqRes.ok),
    at: Date.now(),
  };
}

/**
 * Busca un personaje por nombre + servidor y devuelve su ficha y equipo.
 * No lanza por errores de red: devuelve { found:false, missing, error }.
 */
async function lookup(name, serverId, opts = {}) {
  const cleanName = String(name || '').trim();
  const sid = Number(serverId);
  if (!cleanName || !Number.isFinite(sid) || sid <= 0) return { found: false, missing: true, reason: 'invalid' };
  const key = `${sid}:${cleanName.toLowerCase()}`;
  const cached = cache.get(key);
  if (!opts.fresh && cached && Date.now() - cached.at < cached.ttl) return cached.res;
  if (inflight.has(key)) return inflight.get(key);
  const timeoutMs = opts.timeoutMs || 10000;
  const p = enqueue(() => doLookup(cleanName, sid, timeoutMs)).then((res) => {
    res.at = res.at || Date.now();
    const ttl = res.found ? (res.partial ? TTL_PARTIAL : TTL_FOUND) : (res.missing ? TTL_MISSING : TTL_ERROR);
    cache.set(key, { at: Date.now(), ttl, res });
    if (cache.size > 400) { for (const k of [...cache.keys()].slice(0, 100)) cache.delete(k); }
    return res;
  }).finally(() => { inflight.delete(key); });
  inflight.set(key, p);
  return p;
}

function clearCache() { cache.clear(); }

/** Resumen compacto del equipo (para texto y leyendas). */
function equipmentSummary(equipment) {
  const list = Array.isArray(equipment) ? equipment : [];
  const counts = {};
  for (const it of list) counts[it.grade] = (counts[it.grade] || 0) + 1;
  return { count: list.length, grades: counts };
}

module.exports = { lookup, regionForServer, normalizeEquipment, equipmentSummary, clearCache, SLOT_ES, GRADE_ES, REGION_BY_PREFIX };
