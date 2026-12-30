'use strict';
const { rateLimited, fetchJson, cacheGet, cacheSet, sleep } = require('./util');

const NC_HOST = 'aion2.plaync.com';
const REGION = 'eu';
const LANG = 'en-US';

const CATEGORY_KO = {
  'Dagger': '단검',
  'Sword': '장검',
  'Greatsword': '대검',
  'Polearm': '전곤',
  'Staff': '법봉',
  'Spellbook': '법서',
  'Orb': '보주',
  'Bow': '활',
  'Gauntlet': '권갑',
  'Guarder': '가더',
  'Shield': '가더',
  'Guard': '가더',
  'Top': '상의',
  'Breastplate': '상의',
  'Pants': '하의',
  'Legs': '하의',
  'Greaves': '하의',
  'Helm': '투구',
  'Helmet': '투구',
  'Shoulder': '견갑',
  'Pauldrons': '견갑',
  'Gloves': '장갑',
  'Boots': '신발',
  'Shoes': '신발',
  'Cloak': '망토',
  'Cape': '망토',
  'Belt': '허리띠',
  'Necklace': '목걸이',
  'Earring': '귀걸이',
  'Earrings': '귀걸이',
  'Ring': '반지',
  'Bracelet': '팔찌',
  'Amulet': '아뮬렛',
  'Rune': '인장',
  'Arcana': '아르카나',
  'Card': '아르카나',
};

// Categorías que la calculadora pública de Atool soporta para costes de mejora.
const ENHANCE_COST_SUPPORTED = new Set(['단검','장검','대검','전곤','법봉','법서','보주','활','권갑','가더','상의','하의','투구','견갑','장갑','신발','망토','목걸이','귀걸이','반지','팔찌']);
const BREAKTHROUGH_COST_SUPPORTED = new Set(['단검','장검','대검','전곤','법봉','법서','보주','활','권갑','가더','상의','하의','투구','견갑','장갑','신발','망토','목걸이','귀걸이','반지','팔찌','브로치','펜던트','인장']);

const GRADE_KO = {
  'Common': '일반',
  'Rare': '희귀',
  'Hero': '영웅',
  'Legend': '전승',
  'Unique': '유일',
  'Special': '특수',
};

const CATEGORY_ES = {
  'Dagger': 'Daga', 'Sword': 'Espada', 'Greatsword': 'Mandoble', 'Polearm': 'Lanza',
  'Staff': 'Bastón', 'Spellbook': 'Libro de hechizos', 'Orb': 'Orbe', 'Bow': 'Arco',
  'Gauntlet': 'Guantelete', 'Guarder': 'Escudo', 'Shield': 'Escudo', 'Guard': 'Escudo',
  'Top': 'Peto', 'Breastplate': 'Peto', 'Pants': 'Grebas', 'Greaves': 'Grebas', 'Legs': 'Grebas',
  'Helm': 'Casco', 'Helmet': 'Casco', 'Shoulder': 'Hombreras', 'Pauldrons': 'Hombreras',
  'Gloves': 'Guantes', 'Boots': 'Botas', 'Shoes': 'Botas', 'Cloak': 'Capa', 'Cape': 'Capa',
  'Belt': 'Cinturón', 'Necklace': 'Collar', 'Earring': 'Pendientes', 'Earrings': 'Pendientes',
  'Ring': 'Anillo', 'Bracelet': 'Pulsera', 'Amulet': 'Amuleto', 'Rune': 'Runa',
  'Arcana': 'Arcana', 'Card': 'Arcana',
  'Chalice': 'Cáliz', 'Parchment': 'Pergamino', 'Compass': 'Brújula', 'Bell': 'Campana', 'Mirror': 'Espejo',
};

const GRADE_ES = {
  Common: 'Común', Rare: 'Raro', Hero: 'Heroico', Legend: 'Legendario', Unique: 'Único', Special: 'Especial',
};

function categoryKo(categoryName) {
  return CATEGORY_KO[categoryName] || null;
}
function categoryEs(categoryName) {
  return CATEGORY_ES[categoryName] || categoryName || '';
}
function gradeKo(grade) {
  return GRADE_KO[grade] || null;
}
function gradeEs(grade) {
  return GRADE_ES[grade] || grade || '';
}
function canCostEnhance(catKo, grade) {
  return !!catKo && ENHANCE_COST_SUPPORTED.has(catKo) && !!grade && grade !== '특수';
}
function canCostBreakthrough(catKo, grade) {
  return !!catKo && BREAKTHROUGH_COST_SUPPORTED.has(catKo) && !!grade && grade !== '특수';
}

async function getJson(url, timeout = 15000) {
  const res = await fetchJson(url, {}, timeout);
  if (!res.ok) {
    const err = new Error(`NC API ${res.status}: ${(res.text || '').slice(0, 160)}`);
    err.status = res.status;
    err.body = res.json || res.text;
    throw err;
  }
  return res.json;
}

const REGIONS_SUPPORTED = ['eu', 'nae', 'naw', 'as', 'la'];

function cleanSearchName(s) {
  return String(s || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .trim();
}

/** Busca un personaje en la API oficial de búsqueda (Global, todas las razas). */
async function searchOfficial(name, serverId = null, region = 'eu') {
  const url = `https://api-search.plaync.com/aion2global/search/v2/character?keyword=${encodeURIComponent(name)}&page=1&size=40&region=${region}&localeInfo=${LANG}${serverId ? '&serverId=' + serverId : ''}`;
  const j = await getJson(url);
  return (j.list || []).map(x => ({
    ...x,
    cleanName: cleanSearchName(x.name),
    characterIdDecoded: decodeURIComponent(x.characterId || ''),
  }));
}

/** Mapa pcId -> clase/raza/género (gameinfo/pcdata) cacheado por región. */
async function getPcData(region = 'eu') {
  const cacheName = `pcdata-${region}`;
  let data = cacheGet(cacheName);
  if (!data) {
    const j = await getJson(`https://${NC_HOST}/en-us/api/gameinfo/pcdata?lang=${LANG}&region=${region}`);
    data = {};
    for (const row of j.pcDataList || []) data[row.id] = row;
    cacheSet(cacheName, data, 1000 * 60 * 60 * 24 * 30);
  }
  return data;
}

/** Lista oficial de servidores de una región (para elegir servidor al añadir personaje). */
async function getServers(region = 'eu') {
  if (!REGIONS_SUPPORTED.includes(region)) region = 'eu';
  const cacheName = `servers-${region}`;
  let list = cacheGet(cacheName);
  if (!Array.isArray(list) || !list.length) {
    const j = await getJson(`https://${NC_HOST}/en-us/api/gameinfo/servers?lang=${LANG}&region=${region}`);
    list = (j.serverList || []).map(s => ({
      serverId: Number(s.serverId),
      serverName: String(s.serverName || `Servidor ${s.serverId}`),
      serverShortName: s.serverShortName || null,
      raceId: Number(s.raceId) || 0,
      raceName: Number(s.raceId) === 1 ? 'Elyos' : Number(s.raceId) === 2 ? 'Asmodian' : null,
    })).filter(s => s.serverId > 0).sort((a, b) => a.serverId - b.serverId);
    if (list.length) cacheSet(cacheName, list, 1000 * 60 * 60 * 24 * 30);
  }
  return list;
}

/** Búsqueda de personajes para la UI (cualquier servidor de la región o uno concreto). */
async function searchCharacters(query, region = 'eu', limit = 24, serverId = null) {
  if (!REGIONS_SUPPORTED.includes(region)) region = 'eu';
  const sid = Number(serverId) > 0 ? Number(serverId) : null;
  const q = String(query || '').trim();
  if (q.length < 2) return { results: [], total: 0 };
  const [rows, pc] = await Promise.all([
    searchOfficial(q, sid, region),
    getPcData(region).catch(() => ({})),
  ]);
  const ql = q.toLowerCase();
  const mapped = rows.map(x => {
    const p = pc[x.pcId] || {};
    let classId = (p.className || '').toLowerCase();
    if (classId === 'elementalist') classId = 'spiritmaster';
    const charKey = x.characterIdDecoded || '';
    return {
      name: x.cleanName || cleanSearchName(x.name),
      characterId: charKey,
      serverId: Number(x.serverId),
      serverName: x.serverName || '',
      level: Number(x.level || 0),
      raceId: x.race,
      raceName: p.raceName === 'Light' ? 'Elyos' : p.raceName === 'Dark' ? 'Asmodian' : (x.race === 1 ? 'Elyos' : 'Asmodian'),
      classId: classId || null,
      className: classId === 'spiritmaster' ? 'Spiritmaster' : (p.classText || null),
      region,
      profileImage: x.profileImageUrl ? (String(x.profileImageUrl).startsWith('http') ? x.profileImageUrl : 'https://profileimg.plaync.com' + x.profileImageUrl) : null,
    };
  }).filter(x => x.name.toLowerCase().includes(ql) && (!sid || Number(x.serverId) === sid));
  mapped.sort((a, b) => {
    const ax = a.name.toLowerCase() === ql ? 0 : a.name.toLowerCase().startsWith(ql) ? 1 : 2;
    const bx = b.name.toLowerCase() === ql ? 0 : b.name.toLowerCase().startsWith(ql) ? 1 : 2;
    return ax - bx || b.level - a.level || a.name.localeCompare(b.name) || a.serverId - b.serverId;
  });
  // evitar duplicados exactos (mismo personaje repetido por paginación)
  const seen = new Set();
  const out = [];
  for (const x of mapped) {
    const id = x.characterId || `${x.serverId}:${x.name}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(x);
    if (out.length >= limit) break;
  }
  return { results: out, total: mapped.length };
}

async function getProfile(serverId, characterId, region = 'eu') {
  const enc = encodeURIComponent(characterId);
  const url = `https://${NC_HOST}/api/character/info?lang=${LANG}&region=${region}&serverId=${serverId}&characterId=${enc}`;
  return rateLimited(NC_HOST, 170, () => getJson(url));
}

async function getEquipment(serverId, characterId, region = 'eu') {
  const enc = encodeURIComponent(characterId);
  const url = `https://${NC_HOST}/api/character/equipment?lang=${LANG}&region=${region}&serverId=${serverId}&characterId=${enc}`;
  return rateLimited(NC_HOST, 170, () => getJson(url));
}

async function getDaevanionDetail(serverId, characterId, boardId, region = 'eu') {
  const enc = encodeURIComponent(characterId);
  const url = `https://${NC_HOST}/api/character/daevanion/detail?lang=${LANG}&region=${region}&serverId=${serverId}&characterId=${enc}&boardId=${boardId}`;
  return rateLimited(NC_HOST, 170, () => getJson(url));
}

// El detalle de una pieza en la API oficial es del PERSONAJE (incluye sus piedras de maná, líneas de
// alma, tasa de vinculación…), no del objeto en abstracto. Por eso la clave de caché lleva servidor y
// personaje: antes se cacheaba solo por objeto+ranura+nivel y un personaje podía heredar (o dejar
// pegadas) las piedras/líneas de otro, o datos viejos durante 30 días. Las claves antiguas sin
// personaje se descartan al cargar.
const ITEM_CACHE_SEP = '|';
const validItemCacheKey = (k) => typeof k === 'string' && k.split(ITEM_CACHE_SEP).length === 5;
const memItemCache = (() => {
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    const d = cacheGet('nc-items');
    if (d) for (const [k, v] of Object.entries(d)) if (validItemCacheKey(k)) map.set(k, v);
  };
  const map = new Map();
  return {
    get(key) { load(); return map.get(key); },
    set(key, val) { load(); map.set(key, val); },
    save() { load(); cacheSet('nc-items', Object.fromEntries(map), 1000 * 60 * 60 * 24 * 30); },
    map,
  };
})();
function itemCacheKey(serverId, characterId, itemId, slotPos, levelParam) {
  return [serverId, characterId, itemId, slotPos, levelParam].join(ITEM_CACHE_SEP);
}

/**
 * Devuelve el detalle oficial de un objeto de ESE personaje en un nivel total concreto
 * (1-15 normal, 16-20 ampliado). `useCache: false` fuerza a releer la pieza de la API
 * (se usa para el nivel actual equipado: las piedras de maná y las líneas de alma pueden
 * cambiar sin que cambie el nivel de mejora).
 */
async function getItemDetail(serverId, characterId, itemId, slotPos, levelParam, { useCache = true, region = 'eu' } = {}) {
  const key = itemCacheKey(serverId, characterId, itemId, slotPos, levelParam);
  if (useCache) {
    const hit = memItemCache.get(key);
    if (hit) return hit;
  }
  const enc = encodeURIComponent(characterId);
  const url = `https://${NC_HOST}/api/character/equipment/item?lang=${LANG}&region=${region}&serverId=${serverId}&characterId=${enc}&id=${itemId}&enchantLevel=${levelParam}&slotPos=${slotPos}`;
  const data = await rateLimited(NC_HOST, 170, () => getJson(url));
  memItemCache.set(key, data);
  return data;
}

module.exports = {
  NC_HOST, REGION, LANG, REGIONS_SUPPORTED,
  categoryKo, categoryEs, gradeKo, gradeEs, canCostEnhance, canCostBreakthrough,
  searchOfficial, searchCharacters, getServers, getPcData, getProfile, getEquipment, getDaevanionDetail, getItemDetail, memItemCache,
  cleanSearchName,
  CATEGORY_KO, GRADE_KO, CATEGORY_ES, GRADE_ES,
};
