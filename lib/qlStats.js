'use strict';
/**
 * Traduce las estadísticas internas de Questlog / catálogos (ids como "fixingdamage",
 * "combatspeed", "time", …) a tokens del modelo de CP de atreia (WeaponFixingDamage,
 * CombatSpeed, Time, …) y calcula su ΔCP con el contexto del personaje.
 *
 * Los valores de los catálogos de Questlog ya vienen en las unidades del juego:
 * los porcentajes van ×100 (450 = 4,5 %), igual que espera cp.js.
 */
const cp = require('./cp');
const catalogs = require('./catalogs');

let _gsById = null;
function gsById() {
  if (_gsById) return _gsById;
  const raw = catalogs.gameStats() || {};
  _gsById = {};
  for (const [num, v] of Object.entries(raw)) {
    if (v && v.id) _gsById[v.id] = { ...v, statId: Number(num) };
  }
  return _gsById;
}
function gameStats() { return catalogs.gameStats() || {}; }

// Nombres en español para líneas de vinculación (subStats) que el modelo de CP Global no cuenta.
const RAW_LABELS_ES = {
  abnormalaccuracy: 'Probabilidad de efecto de estado', abnormalresistance: 'Resistencia a estados',
  amplifyhphealget: 'Recibido de curación %', armorevasion: 'Evasión', evasion: 'Evasión',
  backattackdefense: 'Defensa trasera', backattackdamage: 'Ataque por la espalda', frontattackdamage: 'Ataque frontal',
  criticalresist: 'Resistencia crítica', decreaseweapondamage: 'Tolerancia al daño de arma %',
  decreasecriticaldamage: 'Tolerancia al daño crítico %',
  dex: 'Destreza', int: 'Inteligencia', wis: 'Voluntad', str: 'Fuerza (Might)', agi: 'Precisión', con: 'Constitución',
  fpmax: 'Poder de vuelo', hpregen: 'Regeneración de PV', mpregen: 'Regeneración de MP', hpregenratio: 'Regeneración de PV %',
  hardhitresist: 'Resistencia a golpe demoledor %', perfectresist: 'Resistencia a Perfecto %',
  ignoreironwall: 'Penetración de aguante %', ironwall: 'Fortaleza %', maxweaponblock: 'Reducción de parada',
  shieldblockdefense: 'Defensa de bloqueo con escudo', weaponblockdefense: 'Defensa de parada', pvedecreasedamage: 'Tolerancia al daño PvE %',
  bossnpcdefense: 'Defensa contra jefes', pveevasion: 'Evasión PvE', bossnpcamplifydamage: 'Daño a jefes %',
  pvpamplifydamage: 'Daño PvP %', pvpdamagedefense: 'Defensa PvP %', pvpadddamage: 'Ataque PvP', pvpdecreasedamage: 'Tolerancia al daño PvP %',
};

function gsFor(id) {
  if (!id) return null;
  const map = gsById();
  return map[id] || map[String(id).toLowerCase()] || null;
}

/** Id de Questlog o token oficial -> token del modelo CP (o null si el CP no lo cuenta). */
function tokenForQlId(id) {
  if (!id) return null;
  if (cp.isKnownToken(id)) return id;
  const gs = gsFor(id);
  if (!gs) return null;
  const tok = cp.tokenForStatId(gs.statId);
  return tok && cp.isKnownToken(tok) ? tok : null;
}

function isPercentQlId(id) {
  const tok = tokenForQlId(id);
  if (tok) return cp.isPercentToken(tok);
  const gs = gsFor(id);
  return gs?.ind === 'plusminuspercent';
}

function resolveMapping(id) {
  const tok = tokenForQlId(id);
  if (!tok) return null;
  return { key: tok, token: tok, pct: cp.isPercentToken(tok), estimated: cp.isEstimatedToken(tok) };
}

function labelFor(id) {
  const g = gsFor(id);
  if (g && g.n) return g.n;
  return id;
}

/** Convierte una estadística interna + valor bruto de catálogo a ΔCP. */
function cpForQlStat(id, rawValue, ctxOrCp) {
  const val = Number(rawValue) || 0;
  if (!val || id === '0' || id === 'none') return { cp: 0, parts: [] };
  const token = tokenForQlId(id);
  if (!token) return { cp: 0, parts: [], unknown: true };
  const d = Math.round(cp.tokenCp(token, val, ctxOrCp, { split: false }));
  const amount = cp.displayValue(token, val);
  const estimated = cp.isEstimatedToken(token);
  return {
    cp: d,
    token,
    estimated,
    parts: d ? [{
      key: token, token, label: cp.labelForToken(token), percent: cp.isPercentToken(token),
      amount: Math.round(amount * 1000) / 1000, cp: d, estimated,
    }] : [],
  };
}

/** Suma CP de un objeto de stats QL: { fixingdamage: 34, pveamplifydamage: 450 }. */
function cpForQlStats(stats, ctxOrCp) {
  const parts = []; let total = 0;
  for (const [id, raw] of Object.entries(stats || {})) {
    const r = cpForQlStat(id, raw, ctxOrCp);
    if (r.cp) {
      total += r.cp;
      for (const p of r.parts) parts.push({ ...p, id });
    }
  }
  return { cp: Math.round(total), parts };
}

/** Igual que cpForQlStat pero usando el statId numérico de game-data (para Genus Insight). */
function cpForOptionId(optionId, rawValue, ctxOrCp) {
  const g = gameStats()[optionId];
  if (!g) return { cp: 0, parts: [] };
  return cpForQlStat(g.id, rawValue, ctxOrCp);
}

function statName(id) {
  const token = tokenForQlId(id);
  if (token) return cp.labelForToken(token);
  const g = gsFor(id);
  const rawKey = String(g?.id || id || '').toLowerCase();
  if (RAW_LABELS_ES[rawKey]) return RAW_LABELS_ES[rawKey];
  if (RAW_LABELS_ES[String(id || '').toLowerCase()]) return RAW_LABELS_ES[String(id || '').toLowerCase()];
  return g ? g.n : labelFor(id);
}

module.exports = {
  cpForQlStat, cpForQlStats, cpForOptionId, statName, labelFor, resolveMapping,
  tokenForQlId, isPercentQlId, gsById, DIRECT: {}, DIVINE: {},
};
