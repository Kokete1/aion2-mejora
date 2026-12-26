'use strict';

/**
 * Modelo de Poder de Combate (CP) basado en el modelo empírico de atreia.app
 * (Global, ajustado semanalmente sobre miles de personajes reales; ver
 * data/cp-model.json, copia del modelo público del 16-dic-2026).
 *
 * Ideas clave del modelo:
 *  - Cada estadística vale un peso base por punto (o por 1 %).
 *  - El CP escala con el nivel de objeto: Scale = max(0.5, 1 + ilMult*(IL-2500)/1000).
 *  - Los porcentajes ofensivos (daño, velocidad de combate, daño crítico…) se
 *    multiplican por PercentFactor = clamp(Ofensiva/170000, 0.05, 1.5).
 *  - Los porcentajes defensivos (tolerancia, restauración) se multiplican por
 *    GuardFactor = clamp(Guardia/15700, 0.05, 1.5).
 *  - Las líneas "share" (Might, Destruction, Precision, HP %…) valen un % del
 *    total correspondiente (ataque, crítico, acierto, PV, defensa).
 *  - Los aumentos (Attack increase, Crit increase…) incrementan el valor de
 *    cada punto de ataque/crítico/acierto/PV/defensa.
 *
 * Para un CAMBIO de una pieza (subir +1, ampliar…) se usa el valor marginal
 * (Split=false), igual que la calculadora de atreia: es lo que sube el CP al
 * aplicar ese cambio. Para importes que ya están incluidos en totales (share)
 * se usa el total actual del personaje.
 */
const path = require('path');
const { DATA_DIR, readJson } = require('./util');

const MODEL = readJson(path.join(DATA_DIR, 'cp-model.json'));
const W = MODEL.w || {};
const OWN = MODEL.own || {};
const PCENT_KEYS = new Set(['dmg', 'wdb', 'cdmg', 'front', 'cspd', 'multi', 'perf', 'dbl', 'pve', 'cdr']);
const GUARD_KEYS = new Set(['dmgRed', 'regen']);
const PCT_TOKENS = new Set(MODEL.pct || []);
const OFFENSE_REF = 170000;
const GUARD_REF = 15700;
const SHARE_HALF_TOTALS = new Set(['atk', 'def', 'hp', 'crit', 'acc', 'critacc']);

// Etiquetas en español de las estadísticas (tokens de atreia / API oficial NC).
const TOKEN_LABELS = {
  WeaponFixingDamage: 'Ataque', FixingDamage: 'Ataque adicional', WeaponDamage: 'Ataque máximo', WeaponMinDamage: 'Ataque mínimo',
  Critical: 'Crítico', Accuracy: 'Acierto', WeaponAccuracy: 'Acierto de arma', PvEAccuracy: 'Acierto PvE',
  CriticalAddDamage: 'Ataque crítico', PvEAddDamage: 'Ataque PvE', BossNpcAddDamage: 'Ataque a jefes',
  DefensePierce: 'Penetración', AmplifyAllDamage: 'Amplificación de daño %', AmplifyWeaponDamage: 'Amplificación de arma %',
  AmplifyCriticalDamage: 'Amplificación de crítico %', AmplifyFrontAttack: 'Amplificación frontal %', AmplifyBackAttack: 'Amplificación trasera %',
  CombatSpeed: 'Velocidad de combate %', AdditionalHitRate: 'Probabilidad de golpe múltiple %', Perfect: 'Probabilidad de Perfecto %',
  HardHit: 'Golpe demoledor %', PvEAmplifyDamage: 'Daño PvE %', BossNpcAmplifyDamage: 'Daño a jefes %', CoolTimeDecrease: 'Reducción de recarga %',
  HPMax: 'PV', ArmorDefense: 'Defensa', Defense: 'Defensa adicional', PvEDamageDefense: 'Defensa PvE', Block: 'Bloqueo',
  DecreaseDamage: 'Tolerancia al daño %', PvEDecreaseDamage: 'Tolerancia al daño PvE %', DecreaseWeaponDamage: 'Tolerancia al daño de arma %',
  BossNpcDecreaseDamage: 'Tolerancia al daño de jefes %', Restoration: 'Restauración %', MPMax: 'MP',
  FrontAttackDefense: 'Defensa frontal', FrontAttackDamage: 'Ataque frontal', CriticalDamageDefense: 'Defensa al daño crítico',
  BackAttackCriticalResist: 'Resistencia crítica trasera', MoveSpeed: 'Velocidad de movimiento %',
  STR: 'Fuerza (Might)', DEX: 'Destreza', INT: 'Inteligencia', CON: 'Constitución', AGI: 'Precisión', WIS: 'Voluntad',
  Justice: 'Justicia', Freedom: 'Libertad', Illusion: 'Ilusión', Life: 'Vida', Time: 'Tiempo', Destruction: 'Destrucción',
  Death: 'Muerte', Wisdom: 'Sabiduría', Destiny: 'Destino', Space: 'Espacio',
  DamageRatio: 'Aumento de ataque %', DefenseRatio: 'Aumento de defensa %', MaxHPRatio: 'PV %',
  PvPAmplifyDamage: 'Daño PvP %', PvPAddDamage: 'Ataque PvP', PvPDamageDefense: 'Defensa PvP', PvPCritical: 'Crítico PvP',
  PvPAccuracy: 'Acierto PvP', PvPEvasion: 'Evasión PvP', PvPBlock: 'Bloqueo PvP', Evasion: 'Evasión',
  CriticalResist: 'Resistencia crítica', HpPotionRate: 'Recuperación de poción de PV %',
};

// Nombres en español de claves antiguas (compatibilidad con fichas guardadas antes de v1.3.4).
const STAT_LABELS_ES = {
  '공격력': 'Ataque', '추가공격력': 'Ataque adicional', '공격력%': 'Ataque %', '방어력': 'Defensa', '추가방어력': 'Defensa adicional',
  '방어력%': 'Defensa %', '생명력': 'PV', '생명력%': 'PV %', '치명타': 'Crítico', '치명타피해증폭%': 'Daño crítico %',
  '명중': 'Acierto', '추가명중': 'Acierto adicional', '전투속도%': 'Velocidad de combate %', '피해증폭%': 'Amplificación de daño %',
  '무기피해증폭%': 'Amplificación de arma %', 'PVE피해증폭%': 'Daño PvE %', '보스피해증폭%': 'Daño a jefes %',
  '피해내성%': 'Tolerancia al daño %', 'bloqueo': 'Bloqueo', 'evasión': 'Evasión', 'penetración': 'Penetración', '정신력': 'Voluntad', '기타': 'Otro',
};

const ENGLISH_STAT_LABELS_ES = {
  'HP Potion Recovery increase': 'Recuperación de poción de PV', 'Restoration': 'Restauración', 'Penetration': 'Penetración',
  'Power Shard Damage Bonus': 'Daño de fragmento de poder', 'Perfect Chance': 'Probabilidad de Perfecto', 'PvE Damage Tolerance': 'Tolerancia al daño PvE',
  'Multi-Hit Chance': 'Probabilidad de golpe múltiple', 'PvE Damage Boost': 'Daño PvE', 'HP increase': 'Incremento de PV',
  'Damage Tolerance': 'Tolerancia al daño', 'Attack': 'Ataque', 'Defense': 'Defensa', 'Critical Hit': 'Crítico',
  'Magic Resist': 'Resistencia mágica', 'Stun Hit': 'Golpe aturdidor', 'Stun Hit Resist': 'Resistencia a golpe aturdidor',
  'Combat Speed': 'Velocidad de combate', 'Weapon Damage Boost': 'Amplificación de arma', 'Damage Boost': 'Amplificación de daño',
  'Critical Damage Boost': 'Amplificación de crítico', 'Accuracy Bonus': 'Acierto adicional', 'Evasion Bonus': 'Evasión adicional',
  'HP': 'PV', 'MP': 'MP', 'Block': 'Bloqueo', 'Attack Bonus': 'Ataque adicional', 'Max Attack': 'Ataque máximo', 'Min Attack': 'Ataque mínimo',
  'Critical Hit Resist': 'Resistencia crítica', 'Natural HP Regen': 'Regeneración natural de PV', 'Natural MP Regen': 'Regeneración natural de MP',
  'Front Defense': 'Defensa frontal', 'Status Effect Resist': 'Resistencia a estados', 'Critical Damage Defense': 'Defensa al daño crítico',
  'Weapon Damage Tolerance': 'Tolerancia al daño de arma', 'PvE Attack': 'Ataque PvE', 'PvE Damage': 'Daño PvE',
};

// Compatibilidad con el código antiguo que mapeaba ids oficiales a claves coreanas.
const OFFICIAL_ID_TO_KEY = {
  WeaponFixingDamage: '공격력', AddDamage: '추가공격력', AmplifyAllDamage: '피해증폭%', AmplifyWeaponDamage: '무기피해증폭%',
  PvEAmplifyDamage: 'PVE피해증폭%', BossAmplifyDamage: '보스피해증폭%', CombatSpeed: '전투속도%', Critical: '치명타',
  CriticalDamage: '치명타피해증폭%', CriticalAddDamage: '치명타피해증폭%', ArmorDefense: '방어력', AddDefense: '추가방어력',
  Defense: '추가방어력', DefenseRatio: '방어력%', HPMax: '생명력', AddHPMax: '생명력', MaxHPRatio: '생명력%',
  DecreaseDamage: '피해내성%', PvEDecreaseDamage: '피해내성%', WeaponAccuracy: '명중', AddAccuracy: '추가명중', Accuracy: '명중',
  Block: 'bloqueo', Evasion: 'evasión', DefensePierce: 'penetración', WeaponDamage: '공격력', Stigma: '정신력', Mentality: '정신력', MaxMP: '정신력',
};

const _IDS = MODEL.ids || {};
const _MAP = MODEL.map || {};
const _SHARE = MODEL.share || {};
const _PCT = PCT_TOKENS;

function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function parseNumeric(v) {
  if (v === null || v === undefined) return 0;
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  const s = String(v).replace(/%/g, '').replace(/,/g, '').trim();
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}
function weightOf(key) {
  if (W[key] !== undefined) return W[key];
  if (OWN[key] !== undefined) return OWN[key];
  return 0;
}
function counts(key) {
  return Object.prototype.hasOwnProperty.call(W, key) || Object.prototype.hasOwnProperty.call(OWN, key);
}
function isKnownToken(token) {
  if (!token) return false;
  return Object.prototype.hasOwnProperty.call(_MAP, token)
    || Object.prototype.hasOwnProperty.call(_SHARE, token)
    || Object.prototype.hasOwnProperty.call(OWN, token);
}
function isPercentToken(token) {
  if (!token) return false;
  return _PCT.has(token) || (_MAP[token] && _MAP[token][1] === 100);
}
function tokenForStatId(statId) {
  return _IDS[String(statId)] || _IDS[Number(statId)] || null;
}
function confidenceForToken(token) {
  if (_SHARE[token]) {
    const t = _SHARE[token][0];
    return MODEL.confidence?.[t === 'critacc' ? 'crit' : t] || null;
  }
  if (_MAP[token]) return MODEL.confidence?.[_MAP[token][0]] || null;
  return null;
}
function isEstimatedToken(token) {
  const c = confidenceForToken(token);
  return !c || c === 'rough' || c === 'disputed';
}
function isPercentKey(key) {
  if (!key) return false;
  if (isPercentToken(key)) return true;
  return String(key).includes('%') || ['otro:HP Potion Recovery increase', 'otro:Restoration', 'otro:Perfect Chance', 'otro:Multi-Hit Chance', 'otro:PvE Damage Tolerance', 'otro:PvE Damage Boost'].includes(key);
}
function labelForToken(token) {
  if (TOKEN_LABELS[token]) return TOKEN_LABELS[token];
  if (_SHARE[token]) return TOKEN_LABELS[token] || token;
  return token || '—';
}
function labelForStatKey(key) {
  if (TOKEN_LABELS[key]) return TOKEN_LABELS[key];
  if (STAT_LABELS_ES[key]) return STAT_LABELS_ES[key];
  if (key && key.startsWith('otro:')) {
    const raw = key.slice(5);
    return ENGLISH_STAT_LABELS_ES[raw] || raw;
  }
  return key;
}

/** Progresión por nivel de objeto: Scale = max(0.5, 1 + ilMult*(IL-ilRef)/1000). */
function progression(itemLevel) {
  const il = Number(itemLevel) || 0;
  return MODEL.ilMult > 0 && il > 0 ? Math.max(0.5, 1 + MODEL.ilMult * (il - MODEL.ilRef) / 1000) : 1;
}
function averageBase() {
  const vals = Object.values(MODEL.base || {}); return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
}
function baseOfClass(className) {
  const bases = MODEL.base || {};
  let key = String(className || '').replace(/^the\s+/i, '');
  if (/^elementalist$/i.test(key)) key = 'Spiritmaster';
  const found = Object.keys(bases).find(k => k.toLowerCase() === key.toLowerCase());
  return found ? bases[found] : averageBase();
}

// ---------- contexto del personaje ----------
function blankTokens() { return new Map(); }
function tokenValue(tokens, tok) {
  if (!tokens) return 0;
  if (typeof tokens.get === 'function') return Math.max(0, num(tokens.get(tok)));
  return Math.max(0, num(tokens[tok]));
}
function factorFor(ctx, key) {
  if (PCENT_KEYS.has(key)) return ctx.percentFactor != null ? ctx.percentFactor : 1;
  if (GUARD_KEYS.has(key)) return ctx.guardFactor != null ? ctx.guardFactor : 1;
  return 1;
}
/**
 * Construye el contexto CP a partir de un mapa de tokens (Map o {token: valor}).
 * mode 'frame': replica exactamente CpCalc.Totals/Strength de atreia sobre la
 * lista de stats del juego (Questlog raw.stats). mode 'aggregate': aproximación
 * para personajes importados a partir de equipo + sistemas + atributos finales.
 */
function contextFromTokens(tokens, opts = {}) {
  const mode = opts.mode || 'aggregate';
  const A = (tok) => tokenValue(tokens, tok);
  const attack = A('WeaponDamage') + A('WeaponFixingDamage') + A('FixingDamage');
  const critical = A('Critical');
  const accuracy = A('Accuracy') + A('WeaponAccuracy');
  const strengthAccuracy = accuracy + A('PvEAccuracy');
  const hp = A('HPMax');
  const defense = A('Defense') + A('ArmorDefense');
  const critAtk = A('CriticalAddDamage');
  const pveAtk = A('PvEAddDamage') + A('BossNpcAddDamage');
  const attackIncrease = A('DamageRatio') / 10000 + (mode === 'frame' ? 1 : 2) * 0.001 * (A('STR') + A('Destruction'));
  const critIncrease = 0.001 * (A('AGI') + A('Death'));
  const accuracyIncrease = 0.001 * (A('AGI') + A('Freedom'));
  const hpIncrease = 0.001 * (A('CON') + A('Life'));
  const defenseIncrease = mode === 'frame' ? 0 : A('DefenseRatio') / 10000;
  const offense = attack * weightOf('atk') * (1 + attackIncrease) + critical * weightOf('crit') * (1 + critIncrease)
    + strengthAccuracy * weightOf('acc') * (1 + accuracyIncrease) + critAtk * weightOf('critAtk') + pveAtk * weightOf('pveAtk');
  const guard = hp * weightOf('hp') * (1 + hpIncrease) + defense * weightOf('def') * (1 + defenseIncrease);
  const itemLevel = Number(opts.itemLevel) || 0;
  const pctF = offense > 0 ? Math.min(1.5, Math.max(0.05, offense / OFFENSE_REF)) : 1;
  const guardF = guard > 0 ? Math.min(1.5, Math.max(0.05, guard / GUARD_REF)) : 1;
  const baseCp = baseOfClass(opts.className);
  return {
    source: opts.source || mode, itemLevel, className: opts.className || null, scale: progression(itemLevel),
    attack, critical, accuracy, hp, defense,
    attackIncrease, critIncrease, accuracyIncrease, hpIncrease, defenseIncrease,
    offense, guard, percentFactor: pctF, guardFactor: guardF,
    baseCp, totalCp: Number(opts.totalCp) || 0,
  };
}

/** Contexto exacto desde la lista de stats crudas de Questlog ({stat, value}[]). */
function contextFromRawStats(rawStats, opts = {}) {
  const tokens = new Map();
  for (const st of rawStats || []) {
    const tok = tokenForStatId(st.stat);
    if (!tok) continue;
    const v = num(st.value);
    if (!isKnownToken(tok)) continue;
    tokens.set(tok, (tokens.get(tok) || 0) + v);
  }
  return contextFromTokens(tokens, { ...opts, mode: 'frame', source: 'frame' });
}

function contextNeutral(opts = {}) {
  const itemLevel = Number(opts.itemLevel) || 0;
  return {
    source: 'neutral', itemLevel, className: opts.className || null, scale: progression(itemLevel),
    attack: 0, critical: 0, accuracy: 0, hp: 0, defense: 0,
    attackIncrease: 0, critIncrease: 0, accuracyIncrease: 0, hpIncrease: 0, defenseIncrease: 0,
    offense: 0, guard: 0, percentFactor: 1, guardFactor: 1,
    baseCp: baseOfClass(opts.className), totalCp: Number(opts.totalCp) || 0,
  };
}

function refreshContext(ctx, overrides = {}) {
  if (!ctx) return null;
  const out = { ...ctx, ...overrides };
  out.scale = progression(out.itemLevel);
  out.baseCp = out.baseCp != null ? out.baseCp : baseOfClass(out.className);
  return out;
}

function normalizeContext(ctxOrCp) {
  if (ctxOrCp && typeof ctxOrCp === 'object' && ctxOrCp.scale !== undefined && ctxOrCp.percentFactor !== undefined) return ctxOrCp;
  const cpNum = typeof ctxOrCp === 'number' ? ctxOrCp : 0;
  return contextNeutral({ totalCp: cpNum });
}

/**
 * Contexto para un personaje guardado. Si tiene cpContext (creado al construir
 * con el equipo/sistemas) se reutiliza actualizando IL/CP oficiales. Si no,
 * contexto neutro con su IL/CP (no usa la tabla antigua).
 */
function contextFromChar(char, opts = {}) {
  if (!char) return contextNeutral();
  const itemLevel = Number(opts.itemLevel ?? char.itemLevel ?? char.gearScore ?? 0);
  const totalCp = Number(opts.totalCp ?? char.combatPower ?? 0);
  const base = char.cpContext;
  if (base && base.scale !== undefined) return refreshContext(base, { itemLevel, totalCp, className: base.className || char.className });
  return contextNeutral({ itemLevel, className: char.className, totalCp });
}

// ---------- CP de una estadística ----------
function at(ctx, key) {
  return (ctx.scale || 1) * factorFor(ctx, key);
}

/**
 * CP marginal (o repartido si split=true) de `value` unidades de juego de un
 * token. Para porcentajes, 100 = 1 %.
 */
function tokenCp(token, value, ctxOrCp, opts = {}) {
  if (!token || !value) return 0;
  const ctx = normalizeContext(ctxOrCp);
  const v = Number(value) || 0;
  if (!v) return 0;
  const split = !!opts.split;
  if (_MAP[token]) {
    const [key, unit] = _MAP[token];
    if (!counts(key)) return 0;
    const w = weightOf(key);
    const raise = key === 'atk' ? ctx.attackIncrease : key === 'crit' ? ctx.critIncrease : key === 'acc' ? ctx.accuracyIncrease : key === 'hp' ? ctx.hpIncrease : key === 'def' ? (ctx.defenseIncrease || 0) : 0;
    return (v / (unit || 1)) * w * (1 + (split ? raise / 2 : raise)) * at(ctx, key);
  }
  if (_SHARE[token]) {
    const [total, per] = _SHARE[token];
    const part = per * v * (split && SHARE_HALF_TOTALS.has(total) ? 0.5 : 1);
    if (total === 'atk') return ctx.attack * part * weightOf('atk') * at(ctx, 'atk');
    if (total === 'def') return ctx.defense * part * weightOf('def') * at(ctx, 'def');
    if (total === 'hp') return ctx.hp * part * weightOf('hp') * at(ctx, 'hp');
    if (total === 'crit') return ctx.critical * part * weightOf('crit') * at(ctx, 'crit');
    if (total === 'acc') return ctx.accuracy * part * weightOf('acc') * at(ctx, 'acc');
    if (total === 'critacc') return ctx.critical * part * weightOf('crit') * at(ctx, 'crit') + ctx.accuracy * part * weightOf('acc') * at(ctx, 'acc');
    return part * weightOf(total) * at(ctx, total);
  }
  if (Object.prototype.hasOwnProperty.call(OWN, token)) {
    // Pesos propios de atreia para stats sin peso en el modelo (dmgRed, regen, mp, frontDef, critDef, backCritRes, move).
    return v * OWN[token] * at(ctx, token);
  }
  return 0;
}

/** CP de una cantidad en unidades "de pantalla": +1 punto, o +1 % si es porcentual. */
function perUnit(token, ctxOrCp) {
  return tokenCp(token, isPercentToken(token) ? 100 : 1, ctxOrCp, { split: false });
}

/** Suma CP de un mapa de tokens ya existente (Split=true: sin doble conteo). */
function evaluateTokens(tokens, ctxOrCp, opts = {}) {
  const ctx = normalizeContext(ctxOrCp);
  let total = 0; const parts = [];
  const entries = typeof tokens?.entries === 'function' ? [...tokens.entries()] : Object.entries(tokens || {});
  for (const [token, value] of entries) {
    const c = tokenCp(token, value, ctx, { split: opts.split !== false });
    if (!c) continue;
    total += c;
    parts.push({ token, key: token, cp: Math.round(c) });
  }
  return { cp: Math.round(total), parts };
}

/**
 * Convierte mainStats de la API oficial (value + extra) a un mapa token→valor
 * en unidades de juego (porcentajes ×100). Los ids oficiales coinciden con los
 * tokens del modelo (WeaponFixingDamage, AmplifyAllDamage, ArmorDefense…).
 */
function parseOfficialMainStats(mainStats) {
  const out = {};
  for (const s of mainStats || []) {
    const token = s.id;
    if (!token) continue;
    const total = parseNumeric(s.value) + parseNumeric(s.extra);
    if (!total) continue;
    const pct = isPercentToken(token) || String(s.value || '').includes('%') || String(s.extra || '').includes('%');
    const raw = pct ? total * 100 : total;
    out[token] = (out[token] || 0) + raw;
  }
  return out;
}

function displayValue(token, raw) {
  const v = num(raw);
  return isPercentToken(token) ? v / 100 : v;
}
function formatDelta(key, delta) {
  const label = labelForStatKey(key);
  const isPct = isPercentKey(key);
  const val = (delta > 0 ? '+' : '') + (Math.round(delta * 100) / 100).toLocaleString('es-ES') + (isPct ? '%' : '');
  return `${label} ${val}`;
}

/**
 * Calcula el delta de CP marginal entre dos estados de stats (mapas de tokens).
 * Devuelve { cp, diff: [{key, token, label, percent, from, to, delta, cp, estimated}] }.
 * from/to/delta van en unidades de pantalla (los % se dividen /100).
 */
function compareStats(fromStats, toStats, ctxOrCp) {
  const ctx = normalizeContext(ctxOrCp);
  const keys = new Set([...Object.keys(fromStats || {}), ...Object.keys(toStats || {})]);
  const diff = [];
  let cp = 0;
  for (const token of keys) {
    const a = num((fromStats || {})[token]);
    const b = num((toStats || {})[token]);
    const rawDelta = Math.round((b - a) * 1000) / 1000;
    if (Math.abs(rawDelta) < 1e-9) continue;
    const pct = isPercentToken(token);
    const dcp = tokenCp(token, rawDelta, ctx, { split: false });
    cp += dcp;
    const disp = pct ? (x) => Math.round((x / 100) * 10000) / 10000 : (x) => Math.round(x * 1000) / 1000;
    diff.push({
      key: token, token, label: labelForToken(token), percent: pct,
      from: disp(a), to: disp(b), delta: disp(rawDelta), cp: Math.round(dcp),
      estimated: isEstimatedToken(token),
    });
  }
  return { cp: Math.round(cp), diff };
}

/**
 * CP adicional por subir el nivel de objeto (afecta al factor Scale de todas
 * las estadísticas, habilidades y estigmas; no a la base de clase).
 */
function scaleDeltaCp(ctxOrCp, ilFrom, ilTo) {
  const ctx = normalizeContext(ctxOrCp);
  const sFrom = progression(ilFrom), sTo = progression(ilTo);
  if (!(sFrom > 0) || !(sTo > sFrom)) return 0;
  const scalable = Math.max(0, (Number(ctx.totalCp) || 0) - (Number(ctx.baseCp) || 0));
  return scalable * (sTo / sFrom - 1);
}

// ---------- habilidades y estigmas (tablas de nivel del modelo atreia) ----------
function levelTableCp(table, level) {
  if (!table) return 0;
  const lv = Math.max(0, Math.floor(Number(level) || 0));
  let cp = 0;
  for (let l = 2; l <= lv; l++) {
    let v;
    if (table.at && table.at[l] != null) v = Number(table.at[l]);
    else if (l <= (table.to || 0)) v = Number(table.per) || 0;
    else if (table.cap != null && l > table.cap) v = Number(table.beyond != null ? table.beyond : table.above) || 0;
    else v = Number(table.above) || 0;
    cp += v;
  }
  return cp;
}
function skillCp(passive, level, ctxOrCp) {
  const ctx = normalizeContext(ctxOrCp);
  const tbl = MODEL.levels ? (passive ? MODEL.levels.passive : MODEL.levels.active) : null;
  return levelTableCp(tbl, level) * (W.skill != null ? W.skill : 1) * (ctx.scale || 1);
}
function stigmaCp(level, ctxOrCp) {
  const ctx = normalizeContext(ctxOrCp);
  const tbl = MODEL.levels ? MODEL.levels.stigma : null;
  return levelTableCp(tbl, level) * (W.stigma != null ? W.stigma : 1) * (ctx.scale || 1);
}
const STIGMA_SLOTS = MODEL.levels?.stigma?.slots || 4;

/** Compatibilidad: CP por unidad de una clave antigua o token. */
function cpPerUnit(key, ctxOrCp) {
  if (isKnownToken(key)) return perUnit(key, ctxOrCp);
  const opt = {
    '공격력': 'WeaponFixingDamage', '추가공격력': 'FixingDamage', '치명타': 'Critical', '명중': 'WeaponAccuracy', '추가명중': 'Accuracy',
    '방어력': 'ArmorDefense', '추가방어력': 'Defense', '생명력': 'HPMax', '생명력%': 'MaxHPRatio', '전투속도%': 'CombatSpeed',
    '피해증폭%': 'AmplifyAllDamage', '무기피해증폭%': 'AmplifyWeaponDamage', 'PVE피해증폭%': 'PvEAmplifyDamage',
    '치명타피해증폭%': 'AmplifyCriticalDamage', '피해내성%': 'DecreaseDamage', '방어력%': 'DefenseRatio', '공격력%': 'DamageRatio',
  }[key];
  if (opt) return perUnit(opt, ctxOrCp);
  return 0;
}

module.exports = {
  MODEL, TOKEN_LABELS, STAT_LABELS_ES, ENGLISH_STAT_LABELS_ES, OFFICIAL_ID_TO_KEY,
  parseNumeric, parseOfficialMainStats, parseOfficialValue: (tok, v) => (isPercentToken(tok) ? parseNumeric(v) * 100 : parseNumeric(v)),
  tokenForStatId, isKnownToken, isPercentToken, isPercentKey, labelForToken, labelForStatKey, confidenceForToken, isEstimatedToken,
  progression, scaleDeltaCp, baseOfClass, levelTableCp, skillCp, stigmaCp, STIGMA_SLOTS,
  contextFromTokens, contextFromRawStats, contextNeutral, contextFromChar, refreshContext,
  tokenCp, perUnit, evaluateTokens, cpPerUnit, compareStats, displayValue, formatDelta,
};
