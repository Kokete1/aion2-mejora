'use strict';
/**
 * Estado "en vivo" propio (sin Questlog): captura los paquetes de Aion 2 con Npcap
 * (lib/aionCapture.js + lib/aionProtocol.js) y construye:
 *   - Party Finder: grupo publicado, miembros, solicitantes y su equipo (API oficial NC)
 *   - Grupo actual: miembros con clase, nivel, GS, CP y vida
 *   - Combate: daño y DPS por jugador (auto, grupo y mascotas no incluidas)
 *   - Personaje propio: nombre/servidor/clase detectados al entrar en zona
 *
 * Expone la misma interfaz que usaba el motor anterior basado en Questlog:
 *   live.start(), live.stop(), live.snapshot(), live.on('change'), live.refreshArmory()
 */
const { EventEmitter } = require('events');
const fs = require('fs');
const path = require('path');
const { AionCapture } = require('./aionCapture');
const { classFromPcId } = require('./aionProtocol');
const armory = require('./aionArmory');
const { DATA_DIR } = require('./util');

const ARMORY_TTL = 10 * 60 * 1000;
const ARMORY_MISSING_TTL = 2 * 60 * 1000;
const ARMORY_ERROR_TTL = 25 * 1000;
const FIGHT_PAUSE_MS = 5000;   // sin daño contabilizado: el combate sigue abierto pero "en pausa" (fases sin daño, mecánicas…)
const FIGHT_IDLE_MS = 25000;   // sin daño tanto tiempo (mobs / sin jefe): se cierra el combate y pasa a "último combate"
// Con un jefe VIVO en el encuentro, una mecánica puede obligar a alejarse, esconderse o parar de pegar
// bastante tiempo: el combate no se cierra por inactividad hasta pasados 5 minutos (sigue "en pausa"
// y al volver a pegar continúa el mismo encuentro, sin resetear el medidor).
const BOSS_FIGHT_IDLE_MS = 5 * 60 * 1000;
const BOSS_RESET_JUMP_MS = 800; // margen para detectar que el jefe ha vuelto a vida completa (reset/leash)
const BOSS_GONE_SWITCH_MS = 1500; // jefe desaparecido (sin cadáver) este tiempo: si se ataca a otro jefe, el anterior terminó
const LATE_BOSS_HIT_MS = 1500; // golpes al jefe recién muerto que llegan tarde (orden de paquetes): siguen en su combate
const BOSS_DEATH_CONFIRM_MS = 12000; // vida 0 de un jefe: margen amplio por si revive en una fase/transición antes de cerrar el encuentro
const HIT_LOG_MAX = 40000;     // golpes guardados del combate actual (para recortar si el jefe se reconoce tarde)
const SIGNAL_STALE_MS = 30000;
const CACHE_MAX_AGE = 12 * 60 * 60 * 1000;
const PARTY_CACHE_MAX_AGE = 30 * 60 * 1000; // party/sala/entidades: sólo de la misma sesión

let EXCL = { nl: [], tl: [], il: [], ol: [], al: [], rl: [] };
try { EXCL = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'effect-exclusions.json'), 'utf8')); } catch {}
const SET_NL = new Set(EXCL.nl || []), SET_TL = new Set(EXCL.tl || []), SET_IL = new Set(EXCL.il || []),
  SET_OL = new Set(EXCL.ol || []), SET_AL = new Set(EXCL.al || []), SET_RL = new Set(EXCL.rl || []);

// Base de jefes: NPC id -> { name, dungeon, enrage (segundos o null) }. Se usa el id de variante
// (dificultad) del spawn para saber el nombre del jefe y su tiempo de Frenzy/rage.
const BOSS_DB = new Map();
try {
  const bossData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'bosses.json'), 'utf8'));
  for (const [id, b] of Object.entries((bossData && bossData.bosses) || {})) BOSS_DB.set(Number(id), b);
} catch {}
const BOSS_MIN_HP = 2000000; // NPC sin ficha de jefe con esta vida máxima también se muestra como jefe
// Entidades con vida alta que no son jefes: 2920091 = «Roca gaseosa» (Gas Rock) de Fire Temple (8.208.000 PV).
const NON_BOSS_NPCS = new Set([2920091]);
// Jefes sin identificar (barra genérica «Jefe» por Gauges_NT, sin Spawn_NT): si su vida máxima coincide
// con la de jefes de la base que comparten el mismo rage, se adopta ese rage (p. ej. 15.504.000 PV =
// Kromede's Desire / Ferocious Horn Nuakum, ambos 300 s) para poder mostrar la barra blanca de enrage.
const BOSS_HP_ENRAGE = new Map(); // hpMax -> enrage (s)
try {
  const byHp = new Map(); // hp -> { enr, ok }
  for (const b of BOSS_DB.values()) {
    if (!b || b.ps) continue; // los escalados por grupo no tienen vida fija comparable
    const hp = Number(b.hp) || 0; if (hp <= 0) continue;
    const enr = b.enrage != null && Number(b.enrage) > 0 ? Number(b.enrage) : null;
    const cur = byHp.get(hp);
    if (!cur) byHp.set(hp, { enr, ok: enr != null });
    else if (enr == null || cur.enr !== enr) cur.ok = false;
  }
  for (const [hp, v] of byHp) if (v.ok && v.enr != null) BOSS_HP_ENRAGE.set(hp, v.enr);
} catch {}
function enrageForGenericHp(hpMax) {
  const e = BOSS_HP_ENRAGE.get(Number(hpMax));
  return e != null ? e : null;
}

function armoryKey(name, server) { return `${Number(server) || 0}:${String(name || '').trim().toLowerCase()}`; }
function normName(n) { return String(n || '').trim().toLowerCase(); }

function emptySnapshot() {
  return {
    updatedAt: Date.now(),
    bridge: { connected: false, status: 'stopped', error: null, since: null, lastMessageAt: null, lastDataAt: null, capture: null },
    party: { active: false, id: null, leader: null, isLeader: false, self: null, members: [], groupMembers: [], applicants: [], applicantCount: 0 },
    partyFrames: { members: [] },
    fight: null,
    self: null,
  };
}

function createLive(opts = {}) {
  const emitter = new EventEmitter();
  const capture = opts.capture || new AionCapture();
  const armoryLookup = opts.armoryLookup || armory.lookup;
  const enrichEnabled = opts.enrich !== false;
  const cacheFile = opts.cacheFile === undefined ? path.join(DATA_DIR, 'live-cache.json') : opts.cacheFile;

  let started = false;
  let consentGiven = opts.consentGiven !== false; // sin permiso explícito no se abre Npcap
  let self = { dbid: null, entity: null, name: null, serverId: 0, pcId: 0, class: null, level: 0, gearScore: 0, at: 0, mapId: 0 };
  let entities = new Map(); // entity (number) -> player record
  let npcs = new Map();     // entity -> { entity, npcId, name, dungeon, enrage, isBoss, hp, hpMax, spawnHp, hpAt, alive, owner }
  const spawnLog = [];      // últimos Spawn_NT decodificados (diagnóstico de jefes)
  let party = null;         // { key, leaderDbid, members: Map(dbid -> member) }
  let pendingHp = new Map(); // entity -> { hp, hpMax, mp, mpMax, live }
  let room = null;          // Party Finder: { id, title, kind, dungeonId, dungeonLevel, leaderDbid, members: Map(dbid -> member) }
  let applicants = new Map(); // Party Finder: dbid -> applicant (con appliedAt/expireAt)
  let serverOffset = null;   // reloj del servidor (MapFrame_NT) - reloj local, en ms
  let roomAnswerTimer = null; // respuesta del líder (0x9709) esperando AddMember para distinguir aceptar de rechazar
  let lastRoomAddAt = 0;
  let applicantsTimer = null;
  const ROOM_ACCEPT_WINDOW_MS = 600; // AddMember + respuesta 0x9709 llegan juntos al aceptar
  const ROOM_REFUSE_GRACE_MS = 1000; // margen para distinguir rechazo de aceptación
  const APPLY_FALLBACK_TTL_MS = 60000;
  const APPLY_MAX_TTL_MS = 15 * 60 * 1000;
  const MAX_HIT_DMG = 1000000000; // 1e9: un golpe mayor es un valor corrupto y se descarta
  const REVIVE_KEEP_FIGHT_MS = 5 * 60 * 1000; // ventana tras morir en la que un MyCharAppear se considera revivir
  let selfDeadAt = 0; // última muerte del personaje propio (CharDie_NT): conserva el combate al revivir
  const dpsFilters = { ignoredMiss: 0, ignoredInvalid: 0, ignoredCaster: 0, staleKeyIgnored: 0, keyCollisions: 0, demotedBosses: 0 };
  // Trazas de diagnóstico del medidor (solo memoria; se ven en /api/live/debug). Sirven para depurar
  // por qué un golpe no cuenta, por qué se cierra un combate o por qué la barra de jefe no avanza.
  const diag = { casters: new Map(), ignored: [], events: [], gauges: [], bossEvents: [], hits: [] };
  function diagPush(arr, item, max = 60) { try { arr.push(item); if (arr.length > max) arr.splice(0, arr.length - max); } catch {} }
  function diagEvent(t, data) { diagPush(diag.events, Object.assign({ at: Date.now(), t }, data || {}), 120); }
  function diagHit(d, actor) {
    try {
      const k = String(d.casterKey);
      let c = diag.casters.get(k);
      if (!c) { c = { key: d.casterKey, pkts: 0, dmg: 0, resolved: 0, name: '', dbid: null, self: false, lastAt: 0 }; diag.casters.set(k, c); if (diag.casters.size > 90) diag.casters.delete(diag.casters.keys().next().value); }
      c.pkts++; c.dmg += Number(d.dmg) || 0; c.lastAt = Date.now();
      if (actor) { c.resolved++; c.name = actor.name || c.name; c.dbid = actor.dbid || c.dbid; c.self = !!actor.self || c.self; }
    } catch { /* diagnóstico: nunca romper la captura */ }
  }
  function diagIgnored(entity, e, km) {
    try {
      diagPush(diag.ignored, {
        at: Date.now(), entity, hasE: !!e, eDbid: e && e.dbid != null ? String(e.dbid) : null, eSelf: !!(e && e.self), eSynth: !!(e && e.synthetic),
        partyKeyOf: km ? km.name : null, partySelf: km ? !!km.self : null, partyVerified: km ? km.keyVerified === true : null,
        selfEntity: self.entity, partySize: party ? party.members.size : 0, selfDbid: self.dbid ? String(self.dbid) : null,
      }, 40);
    } catch { /* diagnóstico */ }
  }
  const multiNpcIds = new Set(); // NPCs desconocidos que aparecen en oleada (≥2 vivos con el mismo id): no son jefes
  let fight = null;
  let lockSince = null;
  const armoryState = new Map();
  const fetching = new Set();
  let changeTimer = null;
  let saveTimer = null;
  let checkTimer = null;
  let selfAnnouncedKey = '';
  let dirtyCache = false;

  // ---------------------------------------------------------------- caché local
  function loadCache() {
    if (!cacheFile) return;
    try {
      const c = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      if (!c || Date.now() - (c.updatedAt || 0) > CACHE_MAX_AGE) return;
      if (c.self) self = { ...self, ...c.self };
      // La party/sala/entidades sólo se restauran si son de la misma sesión, del mismo personaje
      // (partyOwner/roomOwner) y confirmadas hace poco: una party de ayer o de otro personaje de la
      // cuenta no debe pisar el grupo real ni el reparto de DPS.
      const sameOwner = (o) => !!(o && self.name && normName(o.name) === normName(self.name) &&
        Number(o.serverId || 0) === Number(self.serverId || 0) &&
        (!Number(o.pcId) || !Number(self.pcId) || Number(o.pcId) === Number(self.pcId)));
      const partyFresh = !!(c.partyAt && Date.now() - c.partyAt <= PARTY_CACHE_MAX_AGE && sameOwner(c.partyOwner));
      const roomFresh = !!(c.room && c.roomAt && Date.now() - c.roomAt <= PARTY_CACHE_MAX_AGE && sameOwner(c.roomOwner));
      if (roomFresh) {
        const members = new Map();
        for (const rm of c.room.members || []) {
          if (!rm || rm.dbid == null) continue;
          const id = String(rm.dbid);
          members.set(id, { ...rm, dbid: id, leader: id === String(c.room.leaderDbid) });
        }
        if (members.size) {
          room = {
            id: c.room.id, title: c.room.title || '', kind: c.room.kind, dungeonId: c.room.dungeonId, dungeonLevel: c.room.dungeonLevel,
            dungeonState: c.room.dungeonState, leaderDbid: String(c.room.leaderDbid), members, at: c.roomAt,
          };
        }
      }
      if (partyFresh && c.party && Array.isArray(c.party.members) && c.party.members.length > 0) {
        party = {
          key: c.party.key || null, leaderDbid: c.party.leaderDbid || null, fromRoom: !!c.party.fromRoom, at: c.partyAt,
          // Claves restauradas = sin verificar: se confirmarán con PartyInfo/CharAppear/HPMP de esta sesión.
          members: new Map(c.party.members.filter((m) => m && m.dbid != null).map((m) => [String(m.dbid), { ...m, dbid: String(m.dbid), keyVerified: false }])),
        };
      }
      if (Array.isArray(c.entities) && (party || room)) {
        entities = new Map(c.entities.map((e) => [e.entity, e]));
        // Sólo conservar entidades que sean de jugadores (no NPCs) y con nombre
        for (const [k, e] of entities) if (!e || !e.name) entities.delete(k);
      }
      // El dbid propio solo se conserva si lo confirma la party/sala restaurada del mismo personaje
      // (cachés antiguas podían traer el dbid heredado de otro personaje de la cuenta).
      let selfId = null;
      if (party) for (const m of party.members.values()) {
        if (m.self || (self.name && normName(m.name) === normName(self.name) && (m.server === self.serverId || m.bornServerId === self.serverId))) { selfId = m.dbid; m.self = true; break; }
      }
      if (!selfId && room) for (const rm of room.members.values()) {
        if (isSelfMember(rm)) { selfId = rm.dbid; break; }
      }
      self.dbid = selfId || null;
      // Si se restauró una sala ya dentro de la mazmorra sin party (o con party de otro grupo), se
      // reconstruye la party con los miembros de la sala (las claves salen de las entidades restauradas).
      if (room) syncPartyFromRoom();
      // Jefes ya identificados antes de un reinicio de la app (p. ej. reinicio estando dentro de la mazmorra):
      // se conservan 1 hora para no perder nombre/vida máxima/rage si su Spawn_NT no vuelve a llegar.
      if (Array.isArray(c.bossNpcs)) {
        const cutoff = Date.now() - 60 * 60 * 1000;
        for (const b of c.bossNpcs) {
          if (!b || b.entity == null || !(Number(b.npcId) > 0) || !(Number(b.hpMax) > 0) || (b.seenAt || 0) < cutoff) continue;
          if (!BOSS_DB.has(Number(b.npcId))) continue; // sólo jefes conocidos (fuera «Jefe» genéricos de NPCs desconocidos)
          const db = BOSS_DB.get(Number(b.npcId));
          npcs.set(b.entity, {
            ...b, npcId: Number(b.npcId), hpMax: Number(b.hpMax), hp: Number(b.hp) || 0, spawnHp: Number(b.spawnHp) || Number(b.hpMax),
            // El rage de un jefe restaurado sale siempre de bosses.json, no del valor que tuviera la caché.
            enrage: db && db.enrage != null ? Number(db.enrage) : null, isBoss: true, restored: true, hpAt: 0,
            alive: b.alive !== false && (Number(b.hp) || 0) > 0, seenAt: b.seenAt || Date.now(),
          });
        }
      }
      // Las claves de entidad sólo son válidas si la partida sigue viva; se validan al recibir paquetes.
    } catch {}
  }
  function markDirty() { dirtyCache = true; if (!cacheFile) return; clearTimeout(saveTimer); saveTimer = setTimeout(saveCache, 2500); }
  function saveCache() {
    saveTimer = null; if (!dirtyCache || !cacheFile) return; dirtyCache = false;
    try {
      const owner = self.name ? { name: self.name, serverId: self.serverId, pcId: self.pcId } : null;
      const snap = {
        updatedAt: Date.now(), self: { ...self },
        party: party ? { key: party.key, leaderDbid: party.leaderDbid, fromRoom: !!party.fromRoom, members: [...party.members.values()].map((m) => ({ ...m })) } : null,
        partyAt: party && party.at ? party.at : 0,
        partyOwner: party && owner ? owner : null,
        room: room ? {
          id: room.id, title: room.title || '', kind: room.kind, dungeonId: room.dungeonId, dungeonLevel: room.dungeonLevel,
          dungeonState: room.dungeonState, leaderDbid: room.leaderDbid,
          members: [...room.members.values()].map((m) => ({ ...m })),
        } : null,
        roomAt: room && room.at ? room.at : 0,
        roomOwner: room && owner ? owner : null,
        entities: [...entities.values()].filter((e) => e && e.name).map((e) => ({ ...e })),
        bossNpcs: [...npcs.values()].filter((n) => n && n.isBoss && Number(n.npcId) > 0 && Number(n.hpMax) > 0 && BOSS_DB.has(Number(n.npcId))).map((n) => ({
          entity: n.entity, npcId: n.npcId, name: n.name, dungeon: n.dungeon || '', enrage: n.enrage != null ? n.enrage : null,
          hp: Math.round(Number(n.hp) || 0), hpMax: Math.round(Number(n.hpMax) || 0), spawnHp: Math.round(Number(n.spawnHp || n.hpMax) || 0),
          hpMaxServer: !!n.hpMaxServer, partyScaled: !!n.partyScaled, hpMult: n.hpMult || 1, owner: n.owner || '',
          alive: n.alive !== false, seenAt: n.seenAt || Date.now(),
        })),
      };
      fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
      fs.writeFileSync(cacheFile, JSON.stringify(snap));
    } catch {}
  }

  // ---------------------------------------------------------------- armory (equipo de solicitantes / miembros)
  function applyArmory(member) {
    if (!member) return member;
    const st = armoryState.get(armoryKey(member.name, member.server));
    const out = { ...member, armoryStatus: st ? st.status : 'idle' };
    if (st && st.status === 'found' && st.data) {
      const d = st.data;
      out.armory = {
        name: d.name, className: d.className, classId: d.classId, level: d.level, combatPower: d.combatPower,
        itemLevel: d.itemLevel, gearScore: d.gearScore, serverName: d.serverName, region: d.region,
        legion: d.legion, raceName: d.raceName, titleName: d.titleName,
        equipment: Array.isArray(d.equipment) ? d.equipment : [], partial: !!d.partial, at: d.at,
      };
      if (!out.combatPower && out.armory.combatPower) out.combatPower = out.armory.combatPower;
      if (!out.gearScore && out.armory.gearScore) out.gearScore = out.armory.gearScore;
      if (!out.class && out.armory.classId) out.class = out.armory.classId;
      if (!out.level && out.armory.level) out.level = out.armory.level;
      if (!out.serverName && out.armory.serverName) out.serverName = out.armory.serverName;
    } else if (st && st.error) out.armoryError = st.error;
    return out;
  }
  function ensureEnrich(member) {
    if (!enrichEnabled || !member || member.self) return;
    if (!member.name || member.name === '—' || !member.server) return;
    const key = armoryKey(member.name, member.server);
    const now = Date.now(); const cur = armoryState.get(key);
    if (cur) {
      if (cur.status === 'loading') return;
      if (cur.status === 'found' && now - cur.at < ARMORY_TTL) return;
      if (cur.status === 'missing' && now - cur.at < ARMORY_MISSING_TTL) return;
      if (cur.status === 'error' && now - cur.at < ARMORY_ERROR_TTL) return;
    }
    if (fetching.has(key)) return;
    fetching.add(key);
    armoryState.set(key, { status: 'loading', at: now });
    Promise.resolve().then(() => armoryLookup(member.name, Number(member.server), {})).then((res) => {
      if (res && res.found) armoryState.set(key, { status: 'found', at: Date.now(), data: res });
      else armoryState.set(key, { status: res && res.missing ? 'missing' : 'error', at: Date.now(), error: (res && res.error) || null });
    }).catch((e) => { armoryState.set(key, { status: 'error', at: Date.now(), error: e.message || String(e) }); })
      .finally(() => { fetching.delete(key); scheduleChange(); });
    scheduleChange();
  }
  async function refreshArmory(name, serverId, aopts = {}) {
    const clean = String(name || '').trim(); const sid = Number(serverId);
    if (!clean || !Number.isFinite(sid) || sid <= 0) return { found: false, missing: true, reason: 'invalid' };
    const key = armoryKey(clean, sid); const prev = armoryState.get(key);
    armoryState.set(key, { status: 'loading', at: Date.now() });
    scheduleChange(true);
    const res = await armoryLookup(clean, sid, { fresh: aopts.fresh !== false });
    if (res && res.found) armoryState.set(key, { status: 'found', at: Date.now(), data: res });
    else if (res && res.missing) armoryState.set(key, { status: 'missing', at: Date.now(), error: res.reason || null });
    else if (prev && prev.status === 'found') armoryState.set(key, prev);
    else armoryState.set(key, { status: 'error', at: Date.now(), error: (res && res.error) || 'Error consultando la armory' });
    scheduleChange(true);
    return res;
  }

  // ---------------------------------------------------------------- grupo (PartyInfo / miembros)
  function memberFromCs(c) {
    const pcId = c.pcId | 0;
    return {
      dbid: String(c.dbid), key: c.key || null, number: c.number || 0, name: c.nickname || '—',
      server: c.bornServerId || c.currentServerId || 0, bornServerId: c.bornServerId || 0, currentServerId: c.currentServerId || 0,
      pcId, class: classFromPcId(pcId), level: c.level || 0, gearScore: c.equipItemLevel || 0,
      combatPower: Number(c.combatPower) || 0, hp: Number(c.hp) || 0, hpMax: Number(c.hpMax) || 0,
      mp: c.mp || 0, mpMax: c.mpMax || 0, online: c.login !== false, login: c.login !== false,
      guildName: c.guildName || '', gameAccountId: c.gameAccountId || '', leader: false, self: false, ready: false,
      keyVerified: false,
    };
  }
  function syncEntityFromMember(m) {
    if (!m || m.key == null) return;
    let e = entities.get(m.key);
    // synthetic: registro creado a partir del miembro (no de un CharAppear real); no es identidad fuerte.
    if (!e) { e = { entity: m.key, synthetic: true }; entities.set(m.key, e); }
    if (m.dbid) e.dbid = m.dbid;
    if (m.name && m.name !== '—') e.name = m.name;
    if (m.server) e.server = m.server;
    if (m.pcId) { e.pcId = m.pcId; e.class = classFromPcId(m.pcId); }
    if (m.level) e.level = m.level;
    if (m.gearScore) e.gearScore = m.gearScore;
    if (m.combatPower) e.combatPower = m.combatPower;
    if (m.hpMax) { e.hp = m.hp; e.hpMax = m.hpMax; }
    e.self = !!m.self;
    markDirty();
  }
  function memberByKey(key) {
    if (!party || key == null) return null;
    for (const m of party.members.values()) if (m.key === key) return m;
    return null;
  }
  /**
   * Asigna a un miembro su clave de entidad limpiando restos de la clave anterior:
   * - borra la entidad antigua del mismo personaje (si no es la entidad propia actual),
   * - evita que dos miembros compartan la misma clave,
   * - descarta un registro de entidad ajeno que ocupara esa clave.
   */
  // `verified`: la clave procede de un paquete de esta sesión (PartyInfo/AddMember/CharAppear/HPMP
  // coherente). Las claves heredadas de la caché o de otra zona quedan sin verificar y no se usan
  // para atribuir daño hasta que un paquete las confirme.
  function adoptMemberKey(m, key, verified = false) {
    if (!m) return;
    const k = key == null || key === 0 ? null : key;
    if (m.key === k) {
      if (k != null) m.keyVerified = !!verified || m.keyVerified === true;
      return;
    }
    const old = m.key;
    if (old != null && old !== self.entity) {
      const oe = entities.get(old);
      if (oe && (!oe.dbid || String(oe.dbid) === String(m.dbid))) entities.delete(old);
    }
    m.key = k;
    m.keyVerified = k != null && !!verified;
    if (k == null) return;
    if (party) for (const o of party.members.values()) {
      if (o !== m && o.key === k && !(o.self && self.entity === k)) { o.key = null; o.keyVerified = false; }
    }
    const ex = entities.get(k);
    if (ex && ex.dbid && m.dbid && String(ex.dbid) !== String(m.dbid) && !ex.self) entities.delete(k);
  }
  /** Registra la entidad propia conocida (self.entity) aunque el miembro propio use otra clave. */
  function aliasSelfEntity(key, m) {
    if (key == null || !m || !m.self) return;
    let e = entities.get(key);
    if (!e) { e = { entity: key }; entities.set(key, e); }
    e.dbid = m.dbid || self.dbid || e.dbid || null;
    e.name = self.name || m.name || e.name;
    e.server = self.serverId || m.server || e.server;
    e.pcId = self.pcId || m.pcId || e.pcId;
    e.class = self.class || m.class || e.class;
    e.level = self.level || m.level || e.level;
    e.gearScore = self.gearScore || m.gearScore || e.gearScore;
    e.combatPower = m.combatPower || e.combatPower || 0;
    e.self = true;
  }
  // ¿El miembro (de grupo o de sala) soy yo? Prioriza el dbid; si el dbid propio no coincide
  // (p. ej. procede de CharAppear), acepta nombre + servidor de creación.
  function isSelfMember(m) {
    if (!m) return false;
    if (m.self) return true;
    if (self.dbid && String(m.dbid) === String(self.dbid)) return true;
    if (!self.name || normName(m.name) !== normName(self.name)) return false;
    const srv = m.bornServerId || m.currentServerId || m.server || 0;
    return !self.serverId || !srv || srv === self.serverId;
  }
  // Mantiene self.dbid sincronizado con el dbid real de los miembros del grupo/sala.
  function setSelfDbid(id) {
    if (id == null || id === '') return;
    const s = String(id);
    if (self.dbid && String(self.dbid) === s) return;
    self.dbid = s;
    if (self.entity != null) {
      const e = entities.get(self.entity);
      if (e && e.self) e.dbid = s;
    }
    markDirty();
  }
  function linkPartySelf() {
    if (!party) return;
    let chosen = null;
    const members = [...party.members.values()];
    if (self.dbid && party.members.has(String(self.dbid))) chosen = party.members.get(String(self.dbid));
    if (!chosen && self.name) {
      const cands = members.filter((m) => normName(m.name) === normName(self.name));
      chosen = cands.find((m) => !self.serverId || m.bornServerId === self.serverId || m.server === self.serverId) || (cands.length === 1 ? cands[0] : null);
    }
    for (const m of members) {
      m.self = m === chosen;
      m.leader = !!party.leaderDbid && m.dbid === party.leaderDbid;
    }
    if (chosen) {
      if (chosen.dbid) setSelfDbid(chosen.dbid);
      // La clave que traiga PartyInfo para mí es válida; si no trae, usar la entidad propia conocida.
      if (chosen.key == null && self.entity != null) adoptMemberKey(chosen, self.entity, true);
      if (!self.name) { self.name = chosen.name; self.serverId = chosen.bornServerId || chosen.server; self.pcId = chosen.pcId; self.class = chosen.class; self.level = chosen.level; self.gearScore = chosen.gearScore; }
    }
  }
  function clearParty() {
    if (party) diagEvent('clearParty', { n: party.members ? party.members.size : 0, key: party.key });
    party = null; pendingHp.clear();
    for (const [k, e] of entities) if (e && !e.self) { /* conservar jugadores para DPS? ya no cuentan sin grupo */ }
    markDirty();
  }
  function onPartyInfo(d) {
    const prevParty = party;
    const members = new Map();
    const inKeys = new Map();
    for (const c of d.members || []) {
      const m = memberFromCs(c);
      const pm = prevParty && prevParty.members ? prevParty.members.get(m.dbid) : null;
      let k = m.key;
      // Si este PartyInfo no trae la clave de entidad del miembro, conservar la última conocida.
      if (k == null && pm && pm.key != null) k = pm.key;
      inKeys.set(m.dbid, k);
      m.key = null; // se asigna con adoptMemberKey para limpiar restos de la clave anterior
      if (pm) {
        if (!m.combatPower && pm.combatPower) m.combatPower = pm.combatPower;
        if (!m.level && pm.level) m.level = pm.level;
        if (!m.gearScore && pm.gearScore) m.gearScore = pm.gearScore;
        if (!m.pcId && pm.pcId) { m.pcId = pm.pcId; m.class = pm.class; }
        if (!m.hpMax && pm.hpMax) { m.hp = pm.hp; m.hpMax = pm.hpMax; m.mp = pm.mp; m.mpMax = pm.mpMax; }
        if (!m.name || m.name === '—') m.name = pm.name;
      }
      members.set(m.dbid, m);
    }
    if (members.size <= 1) {
      // Grupo de una sola persona = sin grupo real; conservar identidad propia.
      party = null; pendingHp.clear();
    } else {
      party = { key: d.key != null ? String(d.key) : null, leaderDbid: String(d.leaderDbid), members, at: Date.now() };
      linkPartySelf();
      for (const m of members.values()) {
        const k = inKeys.get(m.dbid);
        if (k != null) adoptMemberKey(m, k, true); // clave recién llegada en PartyInfo_NT: verificada
        if (m.key == null && m.self && self.entity != null) adoptMemberKey(m, self.entity, true);
        if (m.key != null) syncEntityFromMember(m);
        if (m.self && self.entity != null) aliasSelfEntity(self.entity, m);
      }
    }
    markDirty(); scheduleChange();
  }
  function onPartyAddMember(c, reconnect = false) {
    const m = memberFromCs(c);
    const inKey = m.key;
    m.key = null;
    if (!party) party = { key: null, leaderDbid: null, members: new Map(), at: Date.now() };
    const prev = party.members.get(m.dbid);
    let target;
    if (prev) {
      const keepLeader = prev.leader; const keepKey = prev.key; const keepVerified = prev.keyVerified === true;
      const next = { ...m };
      if (!next.name || next.name === '—') next.name = prev.name;
      Object.assign(prev, next, { key: null, leader: keepLeader, keyVerified: false });
      target = prev;
      adoptMemberKey(target, inKey != null ? inKey : keepKey, inKey != null ? true : keepVerified);
    } else {
      party.members.set(m.dbid, m);
      target = m;
      adoptMemberKey(target, inKey, inKey != null);
    }
    if (!party.leaderDbid && party.members.size === 1) party.leaderDbid = target.dbid;
    party.at = Date.now();
    linkPartySelf();
    if (target.self) {
      if (target.key == null && self.entity != null) adoptMemberKey(target, self.entity, true);
      if (self.entity != null) aliasSelfEntity(self.entity, target);
    }
    syncEntityFromMember(target);
    markDirty(); scheduleChange();
  }
  function onMemberStatus(d) {
    if (!party) return;
    const dbid = String(d.dbid); const m = party.members.get(dbid);
    if (!m) return;
    party.at = Date.now(); // señal de vida: la party sigue activa en el juego
    const pcId = d.pcId | 0;
    if (pcId) { m.pcId = pcId; m.class = classFromPcId(pcId); }
    if (d.level) m.level = d.level;
    if (d.equipItemLevel) m.gearScore = d.equipItemLevel;
    if (d.combatPower != null) m.combatPower = Number(d.combatPower) || 0;
    if (d.guildName) m.guildName = d.guildName;
    syncEntityFromMember(m); scheduleChange();
  }
  function onMemberHpMp(d) {
    const key = d.key;
    const hp = Number(d.hp) || 0, hpMax = Number(d.hpMax) || 0;
    pendingHp.set(key, { hp, hpMax, mp: d.mp || 0, mpMax: d.mpMax || 0, live: d.live !== false });
    if (pendingHp.size > 400) { const first = pendingHp.keys().next().value; pendingHp.delete(first); }
    const e = entities.get(key);
    let m = null;
    let byDbid = false;
    if (party) {
      if (e && e.dbid && !e.synthetic) { m = party.members.get(String(e.dbid)) || null; byDbid = !!m; }
      if (!m) for (const cand of party.members.values()) if (cand.key === key) { m = cand; break; }
      // Filtro anti-colisión de claves: si el hpMax del paquete no cuadra con el del miembro (la clave
      // heredada de la caché u otra zona ahora pertenece a otra entidad) no se le asigna la vida y se
      // desenlaza la clave para que la auto-recuperación busque al miembro correcto.
      if (m && !byDbid && hpMax > 0 && m.hpMax > 0 && (hpMax > m.hpMax * 1.5 || hpMax < m.hpMax * 0.67)) {
        dpsFilters.keyCollisions++;
        diagEvent('hpmpCollision', { key, hpMax, mHpMax: m.hpMax, name: m.name });
        // La entidad que teníamos en esa clave era el registro viejo del miembro: se descarta para que
        // los golpes de esa clave no se le atribuyan hasta que un CharAppear/HPMP la confirme de nuevo.
        const stale = entities.get(key);
        if (stale && m.dbid && String(stale.dbid) === String(m.dbid)) entities.delete(key);
        m.key = null; m.keyVerified = false;
        m = null;
      }
      // Auto-recuperación de claves perdidas (p. ej. al reiniciar la app en mitad de una mazmorra o
      // si se perdió el CharAppear): el paquete trae la clave de entidad y el hpMax. Si la clave aún
      // no es de nadie y sólo un miembro sin clave tiene ese mismo hpMax, es ese miembro.
      if (!m && hpMax > 0 && party.members.size > 1 && (!e || !e.dbid || party.members.has(String(e.dbid)))) {
        const cands = [...party.members.values()].filter((x) => x.key == null && Number(x.hpMax) === hpMax);
        if (cands.length === 1) { m = cands[0]; adoptMemberKey(m, key, true); diagEvent('hpmpAdopt', { key, hpMax, name: m.name }); }
      }
    }
    if (m) {
      party.at = Date.now(); // señal de vida: la party sigue activa en el juego
      m.hp = hp; if (hpMax) m.hpMax = hpMax; m.mp = d.mp || 0; m.mpMax = d.mpMax || 0; m.online = d.live !== false;
      if (hp > 0) { m.dead = false; if (e) e.dead = false; }
      if (m.key == null) adoptMemberKey(m, key, true);
      else if (m.key === key) m.keyVerified = true; // hpMax coherente: la clave es de este miembro
      syncEntityFromMember(m);
    }
    const e2 = entities.get(key);
    if (e2) { e2.hp = hp; if (hpMax) e2.hpMax = hpMax; }
    scheduleChange();
  }

  // ---------------------------------------------------------------- jugadores (CharAppear / MyCharAppear)
  // Cambio de personaje (misma cuenta/sesión): se descarta todo el contexto del personaje anterior
  // (party, sala, entidades, jefes, combate y dbid propio); el nuevo empieza limpio y sin heredar
  // el dbid ni las claves del anterior.
  function resetForCharacterSwitch(at) {
    diagEvent('resetChar', { ent: self.entity, name: self.name });
    finalizeFight(fight && !fight.ended ? fight.lastDamageAt : at, true);
    fight = null; pendingHp.clear(); npcs.clear(); multiNpcIds.clear(); entities.clear();
    clearParty(); clearRoom();
    selfDeadAt = 0;
    selfAnnouncedKey = '';
    self = { dbid: null, entity: null, name: null, serverId: 0, pcId: 0, class: null, level: 0, gearScore: 0, at: 0, mapId: 0 };
    markDirty();
  }
  function linkSelf(rec, at) {
    if (!rec) return;
    const prevEntity = self.entity;
    if (prevEntity != null && self.name && rec.name && (normName(self.name) !== normName(rec.name) || (self.pcId && rec.pcId && self.pcId !== rec.pcId) || (self.serverId && rec.server && self.serverId !== rec.server))) {
      // Otro personaje (cambio de personaje): reiniciar contexto sin heredar el dbid anterior.
      resetForCharacterSwitch(at);
      rec.dbid = null;
    }
    self.entity = rec.entity; self.name = rec.name || self.name; self.dbid = rec.dbid || self.dbid || null;
    if (rec.server) self.serverId = rec.server;
    if (rec.pcId) { self.pcId = rec.pcId; self.class = classFromPcId(rec.pcId) || self.class; }
    if (rec.level) self.level = rec.level;
    if (rec.gearScore) self.gearScore = rec.gearScore;
    self.at = Date.now();
    rec.self = true;
    entities.set(rec.entity, rec);
    if (party) {
      const m = (self.dbid && party.members.get(String(self.dbid))) || [...party.members.values()].find((x) => normName(x.name) === normName(rec.name) && (!self.serverId || x.bornServerId === self.serverId || x.bornServerId === 0)) || null;
      if (m) {
        m.self = true;
        if (m.dbid) setSelfDbid(m.dbid);
        if (self.entity != null) adoptMemberKey(m, self.entity, true);
        aliasSelfEntity(self.entity, m);
      }
    }
    announceSelf(); markDirty();
  }
  function announceSelf() {
    if (!self.name || !self.serverId) return;
    const key = `${self.serverId}:${normName(self.name)}`;
    if (key === selfAnnouncedKey) return;
    selfAnnouncedKey = key;
    try { emitter.emit('self', { name: self.name, serverId: self.serverId, pcId: self.pcId, className: self.class, classId: self.class, level: self.level, gearScore: self.gearScore, at: Date.now() }); } catch {}
  }
  function resetForNewZone(at) {
    diagEvent('resetZone', { ent: self.entity, fightEnded: !!(fight && !fight.ended) });
    if (!finishGoneBoss(fight)) finalizeFight(fight && !fight.ended ? fight.lastDamageAt : at, true);
    selfDeadAt = 0;
    pendingHp.clear();
    npcs.clear();
    multiNpcIds.clear();
    // Cambio de entidad propia / zona: se descarta la entidad propia antigua y las ajenas, pero se
    // conservan las claves y entidades de los compañeros de grupo (PartyInfo las confirma y siguen
    // siendo válidas; si cambian, PartyInfo/CharAppear las actualizarán).
    const keepKeys = new Set();
    if (party) for (const m of party.members.values()) if (!m.self && m.key != null) keepKeys.add(m.key);
    for (const [k, e] of [...entities]) {
      if (keepKeys.has(k)) continue;
      const isSelfRec = !!(e && (e.self || (self.dbid && e.dbid && String(e.dbid) === String(self.dbid))));
      if (isSelfRec || k === self.entity) { entities.delete(k); continue; }
      // Entidad de un miembro del grupo cuya clave aún no estaba enlazada: recuperarla.
      if (e && e.dbid && party && party.members.has(String(e.dbid))) {
        const m = party.members.get(String(e.dbid));
        if (m && !m.self) {
          if (m.key == null) { adoptMemberKey(m, k, true); keepKeys.add(k); continue; }
          if (m.key === k) { keepKeys.add(k); continue; }
        }
      }
      entities.delete(k);
    }
    for (const k of keepKeys) { const m = memberByKey(k); if (m) syncEntityFromMember(m); }
    markDirty();
  }
  function onMyCharAppear(d, at) {
    const detail = d.detail || {};
    const newEntity = d.key;
    const nowAt = at || Date.now();
    const pktDbid = d.dbid != null && String(d.dbid) !== '0' ? String(d.dbid) : null;
    const recName = detail.nickname || self.name || '—';
    const recServer = detail.serverId || self.serverId || 0;
    const recPcId = detail.pcId || self.pcId || 0;
    const charChanged = !!self.name && (normName(recName) !== normName(self.name) || (self.serverId && detail.serverId && detail.serverId !== self.serverId) || (self.pcId && detail.pcId && detail.pcId !== self.pcId) || (self.dbid && pktDbid && String(self.dbid) !== pktDbid));
    // ¿Revivir tras morir? MyCharAppear_NT llega al recargar el mapa; si el combate sigue vivo (jefe vivo)
    // y acabamos de morir, se conserva TODO el combate (daño, DPS, jefe, grupo) y sólo cambia la entidad propia.
    const selfDeadRecent = !!selfDeadAt && nowAt - selfDeadAt >= 0 && nowAt - selfDeadAt <= REVIVE_KEEP_FIGHT_MS;
    const fightAlive = !!(fight && !fight.ended && !(fight.boss && fight.boss.dead));
    const prevMapId = Number(self.mapId) || 0;
    const pktMapId = Number(d.mapId) || 0;
    const sameMap = !prevMapId || !pktMapId || prevMapId === pktMapId; // revivir/recargar en la misma zona/instancia
    const isRevive = !charChanged && selfDeadRecent && fightAlive && sameMap;
    // Teletransporte/recarga dentro de la MISMA zona con un jefe vivo en el combate (mecánica que te
    // aleja o te mueve de sitio): el encuentro continúa, no se resetea el medidor.
    const keepBossFight = !charChanged && !!liveBossInFight(fight) && !!prevMapId && !!pktMapId && prevMapId === pktMapId;
    const stHp = d.state ? Number(d.state.hp) : null;
    const stLive = d.state && d.state.live != null ? Number(d.state.live) : null;
    const appearsAlive = stHp == null || stHp > 0 || stLive === 1;
    const oldEntity = self.entity;
    diagEvent('MyChar', { ent: newEntity, prevEnt: oldEntity, dbid: pktDbid, mapId: pktMapId, prevMap: prevMapId, changed: charChanged, revive: isRevive, keep: keepBossFight, deadRecent: selfDeadRecent, fightAlive, fEnded: fight ? !!fight.ended : null, hp: stHp, live: stLive, mapRaw: d.mapId });
    if (charChanged) resetForCharacterSwitch(at);
    else if (isRevive) {
      if (oldEntity != null && oldEntity !== newEntity) {
        const oldE = entities.get(oldEntity);
        if (oldE && oldE.self) entities.delete(oldEntity);
      }
      if (appearsAlive) selfDeadAt = 0; // si el paquete aún llega con vida 0, sigue constando como muerto
    } else if (keepBossFight) {
      if (oldEntity != null && oldEntity !== newEntity) {
        const oldE = entities.get(oldEntity);
        if (oldE && oldE.self) entities.delete(oldEntity);
      }
      if (appearsAlive) selfDeadAt = 0;
    } else if (self.entity != null && self.entity !== newEntity) resetForNewZone(at);
    // Recarga/teletransporte con la misma entidad sin jefe vivo en combate (cambio de piso/sala):
    // el combate en curso pertenece a la zona anterior y se cierra aquí (salvo que sea un revivir).
    else if (fight && !fight.ended) { if (!finishGoneBoss(fight)) finalizeFight(fight.lastDamageAt, true); }
    const rec = {
      entity: newEntity, dbid: pktDbid || (charChanged ? null : (self.dbid || null)), name: recName, server: recServer,
      pcId: recPcId, class: classFromPcId(detail.pcId), level: detail.charLevel || 0,
      gearScore: detail.equipItemLevel || 0, combatPower: 0, hp: 0, hpMax: 0, self: true,
    };
    if (d.mapId !== undefined) self.mapId = Number(d.mapId) || 0;
    if (d.state) { rec.hp = Number(d.state.hp) || 0; rec.hpMax = Number(d.state.hpMax) || 0; }
    linkSelf(rec, at);
    // Vida propia de MyCharAppear (útil al revivir): actualizar miembro propio y entidad
    if (d.state && party) {
      const me = [...party.members.values()].find((m) => m.self);
      if (me) { me.hp = rec.hp; if (rec.hpMax) me.hpMax = rec.hpMax; me.dead = !appearsAlive; }
    }
    // Si el grupo ya tenía a esta persona con dbid, conservar su combatPower/GS
    if (party && self.dbid && party.members.has(self.dbid)) {
      const m = party.members.get(self.dbid); syncEntityFromMember(m);
      const e = entities.get(newEntity); if (e && m.combatPower) { e.combatPower = m.combatPower; e.hp = m.hp; e.hpMax = m.hpMax; }
    }
    scheduleChange();
  }
  function onCharAppear(d) {
    const key = d.key; const desc = d.desc || {};
    let rec = entities.get(key);
    const fresh = !rec;
    if (!rec) rec = { entity: key };
    rec.synthetic = false; // entidad vista por CharAppear_NT (identidad real de esta sesión)
    if (d.dbid != null) rec.dbid = String(d.dbid);
    if (desc.nickname) rec.name = desc.nickname;
    if (desc.pcId) { rec.pcId = desc.pcId; rec.class = classFromPcId(desc.pcId); }
    if (d.serverId) rec.server = d.serverId;
    if (d.level) rec.level = d.level;
    if (d.equipItemLevel) rec.gearScore = d.equipItemLevel;
    if (d.combatPower != null) rec.combatPower = Number(d.combatPower) || 0;
    if (d.state) { rec.hp = Number(d.state.hp) || 0; rec.hpMax = Number(d.state.hpMax) || 0; }
    if (d.guildName) rec.guildName = d.guildName;
    if (self.dbid && rec.dbid === self.dbid) rec.self = true;
    if (!rec.self && self.name && normName(rec.name) === normName(self.name) && (!self.serverId || !rec.server || rec.server === self.serverId)) rec.self = true;
    entities.set(key, rec);
    if (party) {
      let m = rec.dbid ? party.members.get(rec.dbid) : null;
      const byDbid = !!m;
      if (!m) {
        const km = memberByKey(key);
        if (km && (!rec.dbid || !km.dbid || String(km.dbid) === String(rec.dbid))) m = km;
      }
      if (m) {
        const verified = !!(rec.self || byDbid || (rec.dbid && String(rec.dbid) === String(m.dbid)));
        adoptMemberKey(m, key, verified);
        if (!m.name || m.name === '—') m.name = rec.name;
        if (rec.self) { m.self = true; if (!self.dbid) self.dbid = m.dbid; }
        syncEntityFromMember(m);
      } else {
        // La clave ahora pertenece a otro jugador: ningún miembro del grupo debe conservarla.
        for (const o of party.members.values()) {
          if (o.key !== key) continue;
          if (o.self && self.entity === key) continue;
          if (rec.dbid && o.dbid === String(rec.dbid)) continue;
          o.key = null; o.keyVerified = false;
        }
      }
      if (rec.self) { if (!self.dbid && rec.dbid) self.dbid = rec.dbid; if (rec.name && !self.name) { self.name = rec.name; self.serverId = rec.server || self.serverId; self.pcId = rec.pcId || self.pcId; self.class = rec.class || self.class; } }
    }
    if (party && (rec.self || key === self.entity || (rec.dbid && party.members.has(String(rec.dbid))) || memberByKey(key))) diagEvent('CharAppear', { ent: key, dbid: rec.dbid || null, name: rec.name || '', self: !!rec.self, fresh });
    if (fresh || rec.self) markDirty();
  }
  // 0x8D04 CharDie_NT: muerte de un personaje o NPC. La muerte propia (o de un compañero) se marca
  // para conservar el combate y el DPS al jefe cuando el personaje revive (MyCharAppear_NT).
  // La muerte de un NPC/jefe también llega por aquí (key = entidad muerta): es la señal fiable de
  // muerte aunque el cadáver no llegue (si el jefe muere fuera de rango/el jugador está lejos,
  // EntityGone llega con flag 1 «sale de vista» y antes el jefe se quedaba «vivo» para siempre).
  function onCharDie(d, at) {
    if (!d || d.key == null) return;
    const key = d.key;
    const e = entities.get(key);
    const isSelf = key === self.entity || !!(e && e.self);
    if (isSelf) {
      diagEvent('selfDie', { ent: key, selfEnt: self.entity });
      selfDeadAt = at || Date.now();
      if (e) { e.hp = 0; e.dead = true; }
      if (party) {
        const me = [...party.members.values()].find((m) => m.self);
        if (me) { me.hp = 0; me.dead = true; }
      }
      scheduleChange();
      return;
    }
    const n = npcs.get(key);
    if (n) {
      const when = Number.isFinite(at) && at > 0 ? at : Date.now();
      const f = fight;
      const inFight = !!(f && !f.ended && f.targets && f.targets.has(key));
      if (n.isBoss || inFight) diagEvent('npcDie', { ent: key, npc: n.npcId, name: n.name, isBoss: !!n.isBoss, inFight, hp: Math.round(Number(n.hp) || 0), dieType: d.dieType, reason: d.reason, fightBossKey: f ? f.bossKey : null });
      if (n.alive !== false || (Number(n.hp) || 0) > 0 || !n.deadAt) {
        n.alive = false; n.hp = 0; n.deadAt = n.deadAt || when;
      }
      if (n.isBoss) markDirty();
      // Jefe del combate en curso: muerte confirmada → se cierra el encuentro en su hora real de
      // muerte (si no queda otro jefe vivo en el combate) y el siguiente golpe abre uno nuevo.
      if (n.isBoss && inFight) onBossDead(key, n.deadAt || when, true);
      scheduleChange();
      return;
    }
    if (!party) return;
    let m = e && e.dbid ? party.members.get(String(e.dbid)) : null;
    if (!m) m = memberByKey(key);
    if (m) {
      m.hp = 0; m.dead = true;
      if (e) { e.hp = 0; e.dead = true; }
      scheduleChange();
    }
  }
  function onCharDisappear(d) {
    if (d.key == null) return;
    const e = entities.get(d.key);
    const isSelf = !!((e && e.self) || self.entity === d.key);
    // Teletransporte/carga de zona del propio personaje: los NPC/jefes de la zona anterior ya no valen,
    // salvo que sea la recarga de un revivir (muerte reciente) o una recarga/teletransporte dentro de la
    // misma zona con un jefe vivo en pleno combate (mecánica): ahí se conservan hasta saber el mapa nuevo.
    const selfDeadRecent = !!(selfDeadAt && Date.now() - selfDeadAt <= REVIVE_KEEP_FIGHT_MS);
    const bossFightRecent = !!(liveBossInFight(fight) && (Date.now() - fight.lastDamageAt) < BOSS_FIGHT_IDLE_MS);
    if (isSelf && d.reason === 2 && !selfDeadRecent && !bossFightRecent) { npcs.clear(); multiNpcIds.clear(); }
    if (npcs.has(d.key)) { onEntityGone({ entity: d.key, flag: d.reason }, null); return; }
    // Un miembro del grupo (o el propio personaje) puede salir del rango de visión o de la zona sin
    // dejar el grupo: se conserva su clave/entidad para seguir atribuyendo su daño. La clave se
    // sustituirá cuando llegue su próximo CharAppear (o un PartyInfo con clave nueva).
    if (memberByKey(d.key)) return;
    if (isSelf) return;
    entities.delete(d.key);
    pendingHp.delete(d.key);
    if (e) scheduleChange();
  }

  // ---------------------------------------------------------------- Party Finder
  function roomMemberFromTc(c) {
    return {
      dbid: String(c.dbid), name: c.nickname || '—', server: c.bornServerId || c.currentServerId || 0,
      bornServerId: c.bornServerId || 0, currentServerId: c.currentServerId || 0, pcId: c.pcId | 0, class: classFromPcId(c.pcId),
      level: c.level || 0, gearScore: c.equipItemLevel || 0, combatPower: Number(c.combatPower) || 0,
      ready: !!c.ready, login: c.login !== false, leader: false, self: false, applicant: false,
    };
  }
  function clearRoom() {
    room = null; applicants.clear();
    if (roomAnswerTimer) { clearTimeout(roomAnswerTimer); roomAnswerTimer = null; }
  }
  // Caducidad de una solicitud: el servidor envía expireTime en su propio reloj (ms) y se convierte
  // al reloj local con el desfase de MapFrame_NT (0x3600). Si faltara, se usan 60 s de margen.
  function applyExpireAt(expireTime, appliedAt) {
    const v = Number(expireTime);
    if (!Number.isFinite(v) || v <= 0) return appliedAt + APPLY_FALLBACK_TTL_MS;
    let at;
    if (serverOffset != null && v > 1e11) at = v - serverOffset;
    else if (v > 1e12) at = v;
    else if (v > 1e9) at = v * 1000;
    else if (v > 1000) at = appliedAt + v;
    else at = appliedAt + v * 1000;
    if (!(at > appliedAt) || at - appliedAt > APPLY_MAX_TTL_MS) at = appliedAt + APPLY_FALLBACK_TTL_MS;
    return at;
  }
  // Quita solicitudes caducadas (las que el líder no aceptó y el juego descarta al vencer).
  function pruneExpiredApplicants(now) {
    let changed = false;
    for (const [id, a] of applicants) {
      if (a && a.expireAt && a.expireAt <= now) { applicants.delete(id); changed = true; }
    }
    return changed;
  }
  function sweepApplicants() {
    if (!applicants.size) return;
    if (pruneExpiredApplicants(Date.now())) { markDirty(); scheduleChange(); }
  }
  function findEntityByDbid(dbid) {
    const id = String(dbid);
    for (const e of entities.values()) if (e && e.dbid != null && String(e.dbid) === id) return e;
    return null;
  }
  // La sala de Party Finder ES el grupo cuando ya está en la mazmorra (dungeonState >= 2: en mazmorra
  // o completada). Si no llegó PartyInfo_NT / PartyAddMember_NT (p. ej. la app se abrió con el grupo
  // ya formado) o la party guardada es de otro grupo/sesión, se reconstruye con los miembros de la
  // sala (claves de entidad sacadas de las entidades vistas) para atribuir bien el DPS y los marcos.
  function syncPartyFromRoom() {
    if (!room || !room.members || room.members.size < 2) return false;
    if (Number(room.dungeonState) < 2) return false; // 0/1: sala reclutando, todavía no es la party
    const ids = [...room.members.keys()].map(String);
    let foundSelf = null;
    for (const id of ids) {
      const rm = room.members.get(id);
      if (rm && (isSelfMember(rm) || (self.dbid && id === String(self.dbid)))) { foundSelf = id; break; }
    }
    if (!foundSelf) return false; // la sala no me incluye
    const same = !!(party && party.members && party.members.size === ids.length && ids.every((id) => party.members.has(id)));
    if (same) {
      party.at = Date.now(); // señal de vida: la sala en mazmorra confirma la party
      let changed = false;
      for (const id of ids) {
        const m = party.members.get(id); if (!m) continue;
        if (m.key == null) { const e = findEntityByDbid(id); if (e) { adoptMemberKey(m, e.entity, true); syncEntityFromMember(m); changed = true; } }
        else if (m.keyVerified !== true) {
          // Clave heredada de la caché: se confirma si la entidad de esa clave tiene el mismo dbid.
          const e = entities.get(m.key);
          if (e && e.dbid && String(e.dbid) === id) { m.keyVerified = true; changed = true; }
        }
      }
      if (changed) { markDirty(); scheduleChange(); }
      return changed;
    }
    const members = new Map();
    for (const id of ids) {
      const rm = room.members.get(id); if (!rm) continue;
      const pm = party && party.members ? party.members.get(id) : null;
      const e = findEntityByDbid(id);
      const key = pm && pm.key != null ? pm.key : (e ? e.entity : null);
      const keyVerified = !!(key != null && (e != null || (pm && pm.keyVerified === true)));
      const pcId = rm.pcId || (e && e.pcId) || 0;
      members.set(id, {
        dbid: id, key, keyVerified, name: rm.name || (e && e.name) || (pm && pm.name) || '—',
        server: rm.bornServerId || rm.server || (e && e.server) || (pm && pm.server) || 0,
        bornServerId: rm.bornServerId || (e && e.server) || 0, currentServerId: rm.currentServerId || 0,
        pcId, class: rm.class || classFromPcId(pcId) || (e && e.class) || null,
        level: rm.level || (e && e.level) || (pm && pm.level) || 0,
        gearScore: rm.gearScore || (e && e.gearScore) || (pm && pm.gearScore) || 0,
        combatPower: rm.combatPower || (e && e.combatPower) || (pm && pm.combatPower) || 0,
        hp: (pm && pm.hp) || (e && e.hp) || 0, hpMax: (pm && pm.hpMax) || (e && e.hpMax) || 0,
        ready: !!rm.ready, online: true, leader: id === String(room.leaderDbid), self: id === foundSelf, applicant: false,
      });
    }
    if (members.size < 2) return false;
    party = { key: party ? party.key : null, leaderDbid: String(room.leaderDbid), members, at: Date.now(), fromRoom: true };
    linkPartySelf();
    for (const m of party.members.values()) {
      if (m.key == null && m.self && self.entity != null) adoptMemberKey(m, self.entity, true);
      if (m.key != null) syncEntityFromMember(m);
    }
    markDirty(); scheduleChange();
    return true;
  }
  function onRoomInfo(d) {
    if (!d || !d.id) { clearRoom(); scheduleChange(); return; }
    const same = room && room.id === d.id;
    const members = new Map();
    for (const c of d.members || []) { if (!c || c.dbid == null) continue; const m = roomMemberFromTc(c); members.set(m.dbid, m); }
    if (!same) {
      applicants.clear(); if (roomAnswerTimer) { clearTimeout(roomAnswerTimer); roomAnswerTimer = null; }
      // Sala nueva: la party reconstruida de la sala anterior ya no vale (se rehará con la nueva).
      if (room && party && party.fromRoom) party = null;
    }
    room = {
      id: d.id, title: d.title || '', kind: d.kind, dungeonId: d.dungeonId, dungeonLevel: d.dungeonLevel,
      dungeonState: Number(d.dungeonState) || 0, leaderDbid: String(d.leaderDbid), members, at: Date.now(),
    };
    // Marcar líder / yo (si el dbid propio no coincide, se identifica por nombre + servidor y se corrige)
    let foundSelf = null;
    for (const m of members.values()) {
      m.leader = m.dbid === room.leaderDbid;
      if (isSelfMember(m)) { m.self = true; foundSelf = m; }
      ensureEnrich(m);
    }
    if (foundSelf) {
      if (foundSelf.dbid) setSelfDbid(foundSelf.dbid);
      if (party) linkPartySelf();
      // Las solicitudes sólo las recibe el líder: si el liderazgo pasó a otro, no quedan pendientes propias.
      if (!foundSelf.leader) applicants.clear();
    }
    // En mazmorra, la sala manda como grupo: sincroniza la party (aunque falte PartyInfo_NT).
    syncPartyFromRoom();
    for (const a of applicants.values()) { if (self.name && normName(a.name) === normName(self.name)) a.self = true; ensureEnrich(a); }
    markDirty(); scheduleChange();
  }
  function applicantFromInfo(dbid, info) {
    return {
      id: String(dbid), name: info.nickname || '—', server: info.serverId || 0, pcId: info.pcId | 0,
      class: classFromPcId(info.pcId), level: info.level || 0, gearScore: info.equipItemLevel || 0,
      combatPower: Number(info.combatPower) || 0, ready: false, leader: false, self: false, applicant: true,
    };
  }
  function onRoomApply(d, at) {
    if (!room || d.roomKey !== room.id) return;
    const t = at || Date.now();
    const m = applicantFromInfo(d.applicantDbid, d.applicantInfo || {});
    m.appliedAt = t;
    m.expireAt = applyExpireAt(d.expireTime, t);
    applicants.delete(m.id); // si vuelve a postularse, pasa al final del orden
    applicants.set(m.id, m); ensureEnrich(m); markDirty(); scheduleChange();
  }
  function onRoomAddMember(d) {
    if (!room || !d.member) return;
    const m = roomMemberFromTc(d.member);
    lastRoomAddAt = Date.now();
    if (roomAnswerTimer) { clearTimeout(roomAnswerTimer); roomAnswerTimer = null; }
    applicants.delete(m.dbid);
    if (!room.members) room.members = new Map();
    m.leader = m.dbid === room.leaderDbid;
    if ((self.dbid && m.dbid === String(self.dbid)) || (self.name && normName(m.name) === normName(self.name))) m.self = true;
    room.members.set(m.dbid, m); room.at = Date.now(); ensureEnrich(m); markDirty(); scheduleChange();
  }
  // 0x9709 (respuesta del servidor al aceptar o rechazar del líder): sólo trae result u16, sin el id
  // del solicitante. Si en la ventana de gracia llega DungeonRoomAddMember_NT es una aceptación y el
  // miembro se quita por id; si no llega, fue un rechazo: se descarta la solicitud más antigua (igual
  // que Questlog con party-finder-apply-answered). Así el panel no se queda con solicitudes muertas.
  function onRoomApplyResponse(d) {
    if (!d || d.result !== 0 || !room) return;
    const now = Date.now();
    if (lastRoomAddAt && now - lastRoomAddAt < ROOM_ACCEPT_WINDOW_MS) return; // AddMember llegó justo antes: aceptación
    if (roomAnswerTimer) clearTimeout(roomAnswerTimer);
    const roomId = room.id;
    const addAt = lastRoomAddAt;
    const sizeAt = applicants.size;
    roomAnswerTimer = setTimeout(() => {
      roomAnswerTimer = null;
      if (!room || room.id !== roomId) return;
      if (lastRoomAddAt !== addAt || applicants.size !== sizeAt) return; // aceptación (AddMember) o cancelación ya aplicada
      const first = applicants.keys().next().value;
      if (first !== undefined) { applicants.delete(first); markDirty(); scheduleChange(); }
    }, ROOM_REFUSE_GRACE_MS);
    if (roomAnswerTimer.unref) roomAnswerTimer.unref();
  }
  function onRoomReady(d) {
    const id = String(d.dbid);
    if (applicants.has(id)) { applicants.get(id).ready = !!d.ready; }
    else if (room && room.members.has(id)) room.members.get(id).ready = !!d.ready;
    else if (room) {
      const me = [...room.members.values()].find((m) => m.self);
      if (me) me.ready = !!d.ready;
    }
    scheduleChange();
  }

  // ---------------------------------------------------------------- combate (DPS)
  // Devuelve el jugador (propio o del grupo) al que pertenece una entidad que hace daño, o null si
  // debe ignorarse. Filtros: sólo entidades propias o de miembros del grupo; si la entidad no se ha
  // visto (CharAppear) se usa la clave del grupo sólo si está verificada en esta zona/sesión.
  function playerForEntity(entity) {
    const e = entities.get(entity);
    if (party && party.members.size > 1) {
      if (e) {
        if (e.self) return e;
        if (e.dbid && party.members.has(String(e.dbid))) {
          const m = party.members.get(String(e.dbid));
          if (m) {
            if (m.key !== entity) adoptMemberKey(m, entity, true);
            else m.keyVerified = true;
          }
          return e;
        }
        if (!e.dbid) { const km = memberByKey(entity); if (km && km.keyVerified === true) return e; }
        dpsFilters.ignoredCaster++;
        diagIgnored(entity, e, memberByKey(entity));
        return null; // entidad conocida que no es del grupo (clave ocupada por otro jugador) o clave sin verificar
      }
      // Sin entidad visible (p. ej. salió del rango de visión): usar la clave confirmada del grupo.
      const km = memberByKey(entity);
      if (km) {
        if (km.keyVerified !== true) { dpsFilters.staleKeyIgnored++; return null; } // clave heredada sin confirmar
        syncEntityFromMember(km);
        return entities.get(entity) || { ...km, entity, self: !!km.self };
      }
      if (self.entity === entity && self.name) {
        const rec = { entity, dbid: self.dbid, name: self.name, server: self.serverId, pcId: self.pcId, class: self.class, level: self.level, gearScore: self.gearScore, combatPower: 0, hp: 0, hpMax: 0, self: true };
        entities.set(entity, rec);
        return rec;
      }
      dpsFilters.ignoredCaster++;
      diagIgnored(entity, e, null);
      return null;
    }
    return e && e.self ? e : null;
  }
  // ---------------------------------------------------------------- jefes (spawn 0x3641 / gauges 0x8D00)
  function clearNpcs() { npcs.clear(); multiNpcIds.clear(); }
  // Vida de un jefe con escalado por tamaño de grupo (p. ej. Kromede's Desire en Exploración: 360.000 × jugadores).
  function bossSpawnHp(db, rawHp, rawHpMax) {
    let hpMax = Number(rawHpMax) || 0;
    let hp = Number(rawHp) || 0;
    const tableHp = db && Number(db.hp) > 0 ? Number(db.hp) : 0;
    let mult = 1, partyScaled = false;
    if (db && db.ps) {
      partyScaled = true;
      const groupSize = Math.max(1, Math.min(5, (party && party.members && party.members.size) || 1));
      if (hpMax > 0 && tableHp > 0) {
        const ratio = hpMax / tableHp; const k = Math.round(ratio);
        if (k >= 2 && k <= 5 && Math.abs(ratio - k) <= 0.02 * k) { mult = k; /* el spawn ya trae el valor escalado */ }
        else { mult = groupSize; hpMax *= mult; hp *= mult; }
      } else if (tableHp > 0) {
        mult = groupSize; hpMax = tableHp * mult; hp = hpMax;
      }
    } else if (hpMax <= 0 && tableHp > 0) {
      hpMax = tableHp; if (hp <= 0) hp = hpMax;
    }
    return { hp, hpMax, mult, partyScaled };
  }
  function npcFromSpawn(d, at) {
    const npcId = Number(d.npcId) || 0;
    const db = BOSS_DB.get(npcId) || null;
    const scaled = bossSpawnHp(db, d.hp, d.hpMax);
    // El nombre del spawn no implica que sea una mascota: muchos jefes/objetos lo traen. Lo que manda es
    // estar en la base de jefes o tener vida de jefe (salvo entidades de mecánica conocidas como la Roca
    // gaseosa o NPCs desconocidos detectados en oleada).
    const isBoss = !!db || (scaled.hpMax >= BOSS_MIN_HP && !NON_BOSS_NPCS.has(npcId) && !multiNpcIds.has(npcId));
    return {
      entity: d.entity, npcId, owner: d.owner || '',
      name: db && db.name ? db.name : (isBoss ? 'Jefe' : 'Monstruo'),
      dungeon: (db && db.dungeon) || '',
      enrage: db && db.enrage != null ? Number(db.enrage) : null,
      isBoss, hp: scaled.hp, hpMax: scaled.hpMax, spawnHp: scaled.hp, hpAt: 0,
      partyScaled: scaled.partyScaled, hpMult: scaled.mult,
      alive: d.alive !== 0, seenAt: at || Date.now(),
    };
  }
  function onSpawnNpc(d, at) {
    if (!d || d.entity == null) return;
    const rec = npcFromSpawn(d, at);
    npcs.set(d.entity, rec);
    if (rec.isBoss) markDirty();
    spawnLog.push({ at: at || Date.now(), entity: d.entity, npcId: rec.npcId, hp: rec.hp, hpMax: rec.hpMax, format: d.format || 0, owner: rec.owner || '', boss: rec.isBoss });
    if (spawnLog.length > 60) spawnLog.splice(0, spawnLog.length - 60);
    if (rec.isBoss) diagPush(diag.bossEvents, { at: at || Date.now(), t: 'spawn', ent: d.entity, npc: rec.npcId, name: rec.name, hp: Math.round(rec.hp || 0), hpMax: Math.round(rec.hpMax || 0) }, 50);
    if (npcs.size > 4000) {
      for (const [k, n] of npcs) { if (npcs.size <= 3000) break; if (!n.isBoss) npcs.delete(k); }
    }
    // Filtro de jefes: un NPC desconocido (sin ficha en bosses.json) con vida de jefe que aparece en
    // oleada (≥2 ejemplares vivos con el mismo npcId, p. ej. varios mobs de 20 M) es monstruo normal,
    // no jefe: se degrada y no se guarda en la caché de jefes.
    if (rec.isBoss && !BOSS_DB.has(Number(rec.npcId))) {
      let aliveSame = 0;
      for (const x of npcs.values()) if (x && Number(x.npcId) === rec.npcId && x.alive !== false && (Number(x.hp) || 0) > 0) aliveSame++;
      if (aliveSame >= 2) {
        diagPush(diag.bossEvents, { at: at || Date.now(), t: 'demote', ent: d.entity, npc: rec.npcId, name: rec.name, aliveSame, hpMax: Math.round(rec.hpMax || 0) }, 50);
        multiNpcIds.add(Number(rec.npcId));
        for (const x of npcs.values()) {
          if (!x || Number(x.npcId) !== rec.npcId || !x.isBoss) continue;
          x.isBoss = false; x.name = 'Monstruo'; x.enrage = null; dpsFilters.demotedBosses++;
          if (fight && fight.bossKey === x.entity) { fight.boss = null; fight.bossKey = null; }
        }
      }
    }
    const f = fight;
    if (f && !f.ended && f.targets && f.targets.has(d.entity)) {
      // Si el objetivo acaba de reconocerse como jefe y el combate venía de mobs, empieza en su primer golpe.
      if (rec.isBoss && f.bossKey == null) adoptBossTarget(d.entity, at || rec.seenAt);
      else refreshFightBoss(f, at || Date.now());
      scheduleChange();
    }
  }
  function onEntityGone(d, at) {
    if (!d || d.entity == null) return;
    const n = npcs.get(d.entity);
    if (!n) return;
    const when = at || Date.now();
    const corpse = d.flag === 3;
    if (corpse) { n.alive = false; n.hp = 0; n.deadAt = n.deadAt || when; }
    n.goneAt = when; n.goneFlag = d.flag;
    if (n.isBoss || (fight && fight.targets && fight.targets.has(d.entity))) diagPush(diag.bossEvents, { at: when, t: 'gone', ent: d.entity, npc: n.npcId, name: n.name, flag: d.flag, corpse, isBoss: !!n.isBoss, inFight: !!(fight && fight.targets && fight.targets.has(d.entity)), hp: Math.round(Number(n.hp) || 0) }, 50);
    if (n.isBoss && !corpse && (Number(n.hp) || 0) > 0) diagEvent('bossGone', { ent: d.entity, name: n.name, flag: d.flag, hp: Math.round(Number(n.hp) || 0), fightBoss: !!(fight && fight.boss && fight.boss.key === d.entity) });
    if (n.isBoss) markDirty();
    const f = fight;
    // Muerte de un jefe que forma parte del combate: se registra la hora de muerte (para el tiempo real
    // del jefe) y, si no queda otro jefe vivo, el combate se cierra ahí mismo.
    if (corpse && n.isBoss && f && !f.ended && f.targets && f.targets.has(d.entity)) onBossDead(d.entity, n.deadAt || when, true);
    if (f && f.bossKey === d.entity) {
      scheduleChange();
      if (corpse) return; // se conserva el registro del jefe derrotado (como antes)
    }
    if (corpse || !(n.isBoss && (n.hp || 0) > 0)) { npcs.delete(d.entity); if (n.isBoss) markDirty(); }
  }
  function onGauges(d, at) {
    if (!d || d.entity == null) return;
    let n = npcs.get(d.entity);
    const hp = d.hp != null ? Number(d.hp) : null;
    const hpMax = d.hpMax != null ? Number(d.hpMax) : null;
    if (!n) {
      // El spawn pudo llegar antes de que la captura enganchara el flujo: seguimos al jefe por sus gauges.
      if (hpMax != null && hpMax >= BOSS_MIN_HP) {
        // (las rocas gaseosas y similares no están en npcs todavía; si llegan solo por gauge no hay forma de excluirlas)
        n = { entity: d.entity, npcId: 0, owner: '', name: 'Jefe', dungeon: '', enrage: enrageForGenericHp(hpMax), isBoss: true, hp: hp != null ? hp : hpMax, hpMax, spawnHp: hpMax, hpAt: 0, alive: true, seenAt: at || Date.now() };
        npcs.set(d.entity, n);
      } else if (hp != null && hp >= BOSS_MIN_HP) {
        // Sin spawn ni vida máxima (p. ej. la app se abrió con el jefe ya delante): barra genérica con su vida actual.
        n = { entity: d.entity, npcId: 0, owner: '', name: 'Jefe', dungeon: '', enrage: enrageForGenericHp(hp), isBoss: true, hp, hpMax: 0, spawnHp: hp, hpAt: 0, alive: hp > 0, seenAt: at || Date.now() };
        npcs.set(d.entity, n);
      } else return;
    }
    diagPush(diag.gauges, {
      at: at || Date.now(), ent: d.entity, hp: hp != null ? Math.round(hp) : null, hpMax: hpMax != null ? Math.round(hpMax) : null, npc: n.npcId || 0, isBoss: !!n.isBoss, name: n.name || '',
      inTargets: !!(fight && !fight.ended && fight.targets && fight.targets.has(d.entity)), isFightBoss: !!(fight && !fight.ended && fight.boss && fight.boss.key === d.entity),
      prevBossHp: (fight && !fight.ended && fight.boss && fight.boss.key === d.entity && fight.boss.hp != null) ? Math.round(Number(fight.boss.hp)) : null,
      fBossKey: fight && !fight.ended ? fight.bossKey : null, fEnded: fight ? !!fight.ended : null,
    }, 80);
    if (hpMax != null && hpMax > 0) { n.hpMax = hpMax; n.hpMaxServer = true; if (hpMax >= BOSS_MIN_HP && !NON_BOSS_NPCS.has(Number(n.npcId) || 0)) n.isBoss = true; }
    // Jefe genérico (sin npc): si aún no tiene rage y su vida máxima coincide con la de un jefe conocido, se adopta.
    if (n.enrage == null && !(Number(n.npcId) > 0)) {
      const inferred = enrageForGenericHp(hpMax != null && hpMax > 0 ? hpMax : n.hpMax);
      if (inferred != null) n.enrage = inferred;
    }
    if (hp != null) {
      if (n.goneAt && hp > 0) diagEvent('bossBack', { ent: d.entity, name: n.name, hp: Math.round(hp) });
      n.hp = hp; n.alive = hp > 0;
      if (hp <= 0) { if (!n.deadAt) n.deadAt = at || Date.now(); } else { n.deadAt = 0; n.goneAt = 0; }
    }
    n.hpAt = at || Date.now();
    n.restored = false;
    if (n.isBoss) markDirty();
    const f = fight;
    if (f && !f.ended && f.targets && f.targets.has(d.entity)) {
      // Si el objetivo acaba de reconocerse como jefe (gauges tardíos) y el combate venía de mobs,
      // el combate se recorta para empezar en el primer golpe al jefe.
      if (n.isBoss && f.bossKey == null) adoptBossTarget(d.entity, n.hpAt);
      if (f.bossKey === d.entity) {
        const b = f.boss;
        if (b) {
          if (hp != null) {
            const prevHp = Number(b.hp) || 0, prevMax = Number(b.hpMax) || 0;
            // ¿El jefe ha vuelto de golpe a vida completa? (reset/leash tras un wipe o al alejarse
            // demasiado): el encuentro anterior se cierra en su último golpe y el siguiente abre otro.
            if (hp > 0 && !b.dead && prevMax > 0 && prevHp > 0 && prevHp <= prevMax * 0.97 && hp >= prevMax * 0.995 && (n.hpAt - f.lastDamageAt) >= BOSS_RESET_JUMP_MS) {
              diagEvent('gaugeResetJump', { ent: d.entity, prevHp: Math.round(prevHp), hp: Math.round(hp), prevMax: Math.round(prevMax), idle: n.hpAt - f.lastDamageAt });
              finalizeFight(Math.min(f.lastDamageAt, n.hpAt), true);
              markDirty(); scheduleChange();
              return;
            }
            b.hp = hp; if (hp > 0) { b.dead = false; b.deadAt = 0; } else { b.dead = true; b.deadAt = n.deadAt; }
          }
          if (hpMax != null && hpMax > 0) { b.hpMax = hpMax; b.hpServer = true; }
          b.hpAt = n.hpAt;
          if (n.name && n.name !== 'Jefe') b.name = n.name;
          if (n.enrage != null) b.enrage = n.enrage;
        }
        if (hp != null && hp <= 0 && n.isBoss) onBossDead(d.entity, n.deadAt || n.hpAt);
        else scheduleChange();
      } else if (n.isBoss) {
        refreshFightBoss(f, n.hpAt);
        if (hp != null && hp <= 0) onBossDead(d.entity, n.deadAt || n.hpAt);
        else scheduleChange();
      } else scheduleChange();
    }
  }
  function refreshFightBoss(f, at) {
    if (!f || !f.targets || !f.targets.size) return;
    let bestKey = null, bestNpc = null, bestScore = -1;
    for (const [k, t] of f.targets) {
      const n = npcs.get(k);
      if (!n || !n.isBoss) continue;
      const alive = n.alive !== false && (Number(n.hp) || 0) > 0;
      // Prioridad: jefe vivo presente > jefe vivo aunque oculto temporalmente (fase/mecánica) >
      // jefe con rage conocido > más daño recibido.
      const score = (alive ? 2e15 : 0) + (alive && !n.goneAt ? 5e14 : 0) + (n.enrage ? 1e15 : 0) + (t.damage || 0);
      if (score > bestScore) { bestScore = score; bestKey = k; bestNpc = n; }
    }
    if (bestKey == null) {
      // Si el jefe actual dejó de ser jefe (filtro de oleada), se quita la barra de jefe.
      if (f.bossKey != null) {
        const cur = npcs.get(f.bossKey);
        if (cur && !cur.isBoss) { f.bossKey = null; f.boss = null; }
      }
      return;
    }
    if (f.boss && f.boss.key === bestKey) {
      const b = f.boss;
      if (bestNpc.name && bestNpc.name !== 'Jefe') b.name = bestNpc.name;
      if (bestNpc.dungeon) b.dungeon = bestNpc.dungeon;
      if (bestNpc.enrage != null) b.enrage = bestNpc.enrage;
      // La vida máxima del servidor (gauges) manda sobre el valor del spawn (que en jefes con escalado por grupo es el de 1 jugador).
      if (bestNpc.hpMax && bestNpc.hpMaxServer) { b.hpMax = bestNpc.hpMax; b.hpServer = true; }
      else if (bestNpc.hpMax && !b.hpServer) b.hpMax = bestNpc.hpMax;
      if (bestNpc.spawnHp > 0 && !(b.hpAt > 0)) b.hpSpawn = bestNpc.spawnHp;
      if (bestNpc.hpAt && bestNpc.hpAt >= (b.hpAt || 0)) { b.hp = bestNpc.hp; b.hpAt = bestNpc.hpAt; if (bestNpc.hp <= 0) { b.dead = true; if (bestNpc.deadAt) b.deadAt = bestNpc.deadAt; } }
      if (bestNpc.deadAt) b.deadAt = bestNpc.deadAt;
      return;
    }
    f.bossKey = bestKey;
    f.boss = {
      key: bestKey, npcId: bestNpc.npcId || 0, name: bestNpc.name || 'Jefe', dungeon: bestNpc.dungeon || '',
      enrage: bestNpc.enrage != null ? Number(bestNpc.enrage) : null,
      hpMax: bestNpc.hpMax || 0, hpSpawn: bestNpc.spawnHp || bestNpc.hpMax || bestNpc.hp || 0,
      hpServer: !!bestNpc.hpMaxServer, partyScaled: !!bestNpc.partyScaled, hpMult: bestNpc.hpMult || 1,
      hp: bestNpc.hp, hpAt: bestNpc.hpAt || 0, dead: (bestNpc.hp || 0) <= 0, deadAt: bestNpc.deadAt || 0, alive: bestNpc.alive !== false,
    };
  }
  function isBossEntity(entity) {
    const n = entity != null ? npcs.get(entity) : null;
    return !!(n && n.isBoss);
  }
  // ¿Hay un jefe vivo en el combate en curso? Mientras lo haya, una pausa larga (mecánica, alejarse
  // del jefe, portal, fase sin daño…) no debe cerrar el encuentro ni resetear el medidor.
  function liveBossInFight(f) {
    if (!f || f.ended) return null;
    const b = f.boss;
    if (!b || b.dead || Number(b.deadAt) > 0) return null;
    if (b.hp != null && Number(b.hp) <= 0) return null;
    // Un jefe que ha desaparecido del mundo (EntityGone sin cadáver) no da la protección de 5 min:
    // si no vuelve, el combate se cierra a los 25 s sin daño como cualquier encuentro terminado.
    const n = b.key != null ? npcs.get(b.key) : null;
    if (n && n.goneAt && n.alive !== false) return null;
    return b;
  }
  function fightIdleLimit(f) { return liveBossInFight(f) ? BOSS_FIGHT_IDLE_MS : FIGHT_IDLE_MS; }
  // ¿Sigue existiendo y vivo (y presente) un jefe concreto? Sirve para distinguir «he dejado vivo a
  // este jefe y me pongo con otro» (nuevo encuentro) de una fase en la que el jefe desaparece/renace.
  function bossStillPresent(entity) {
    const n = entity != null ? npcs.get(entity) : null;
    return !!(n && n.isBoss && n.alive !== false && !n.goneAt && (Number(n.hp) || 0) > 0);
  }
  // Cierra el combate cuando su jefe desapareció del mundo sin cadáver y no ha vuelto (p. ej. un jefe
  // que muere fuera de rango/vista: el cliente recibe EntityGone con flag 1 «sale de vista» y ningún
  // CharDie ni gauge a 0). Se da por muerto en su último golpe para que el siguiente jefe abra un
  // combate nuevo en vez de arrastrar el anterior toda la mazmorra.
  function finishGoneBoss(f) {
    if (!f || f.ended) return false;
    const b = f.boss;
    const n = b && b.key != null ? npcs.get(b.key) : null;
    if (!n || n.alive === false || !n.goneAt) return false;
    const when = Number.isFinite(n.goneAt) && n.goneAt > 0 ? n.goneAt : f.lastDamageAt;
    const endAt = Math.max(f.startedAt, Math.min(f.lastDamageAt, when));
    n.alive = false; n.hp = 0; n.deadAt = n.deadAt || when;
    if (b) { b.hp = 0; b.dead = true; b.alive = false; b.deadAt = b.deadAt || when; }
    diagEvent('finishGoneBoss', { ent: b ? b.key : null, name: b ? b.name : '', goneAt: Math.round(n.goneAt), endAt: Math.round(endAt), dmg: f.damage });
    finalizeFight(endAt, false, true);
    markDirty();
    return true;
  }
  function startFight(at) {
    fight = {
      startedAt: at, lastDamageAt: at, ended: false, endedAt: null, finishedAt: null, endedByReset: false, endedByBossDeath: false,
      firstSeenAt: Date.now(), receivedAt: Date.now(), participants: new Map(), damage: 0, targets: new Map(), bossKey: null, boss: null, hits: [],
    };
  }
  function finalizeFight(endedAt, byReset = false, byBossDeath = false) {
    if (!fight || fight.ended) return;
    const end = Math.max(fight.startedAt, endedAt != null ? endedAt : fight.lastDamageAt);
    diagEvent('finalize', { end: Math.round(end), byReset: !!byReset, byBoss: !!byBossDeath, dmg: fight.damage, parts: fight.participants.size, startedAt: fight.startedAt, lastDamageAt: Math.round(fight.lastDamageAt), boss: fight.boss ? fight.boss.name : null, bossKey: fight.bossKey, bossHp: fight.boss ? Math.round(Number(fight.boss.hp) || 0) : null, bossDead: fight.boss ? !!fight.boss.dead : null });
    fight.ended = true; fight.endedAt = end; fight.finishedAt = Date.now(); fight.endedByReset = !!byReset; fight.endedByBossDeath = !!byBossDeath; fight.receivedAt = Date.now();
    selfDeadAt = 0; // combate cerrado: una revivir posterior ya no continúa este combate
  }
  // Registra un golpe en un combate (incremental). El log de golpes permite recortar el combate si un
  // objetivo se reconoce como jefe más tarde (p. ej. la app se abrió con el jefe ya delante).
  function applyDamageToFight(f, actor, dmg, at, info = {}, targetKey = null, logHit = true) {
    if (at > f.lastDamageAt) f.lastDamageAt = at;
    if (targetKey != null) {
      let t = f.targets.get(targetKey);
      if (!t) { t = { damage: 0, firstAt: at, lastAt: at }; f.targets.set(targetKey, t); }
      t.damage += dmg; if (at > t.lastAt) t.lastAt = at; if (at < t.firstAt) t.firstAt = at;
    }
    const key = actor.self ? 'self' : (actor.dbid || ('e' + actor.entity));
    let p = f.participants.get(key);
    if (!p) {
      p = { key, entity: actor.entity, name: actor.name || 'Jugador', self: !!actor.self, dbid: actor.dbid || null, server: actor.server || 0, class: actor.class || null, level: actor.level || 0, gearScore: actor.gearScore || 0, combatPower: actor.combatPower || 0, damage: 0, hits: 0, crits: 0, backs: 0, fronts: 0, overTime: 0, highestHit: 0, lastAt: at };
      f.participants.set(key, p);
    }
    if (actor.name) p.name = actor.name;
    if (actor.dbid) p.dbid = actor.dbid;
    if (actor.self) p.self = true;
    if (actor.class) p.class = actor.class;
    if (actor.combatPower) p.combatPower = actor.combatPower;
    if (actor.gearScore) p.gearScore = actor.gearScore;
    if (actor.level) p.level = actor.level;
    if (actor.server) p.server = actor.server;
    const hits = info.hits || 1;
    p.damage += dmg; p.hits += hits; if (info.crit) p.crits++; if (info.back) p.backs++; if (info.front) p.fronts++; if (info.overTime) p.overTime += dmg;
    if (dmg > p.highestHit) p.highestHit = dmg;
    p.lastAt = at;
    f.damage += dmg; f.receivedAt = Date.now();
    if (logHit) {
      f.hits.push({ at, pk: key, tk: targetKey, dmg, hits, crit: info.crit ? 1 : 0, back: info.back ? 1 : 0, front: info.front ? 1 : 0, over: info.overTime ? 1 : 0 });
      if (f.hits.length > HIT_LOG_MAX) f.hits.splice(0, f.hits.length - HIT_LOG_MAX);
    }
  }
  // Rehace un combate activo con una parte de sus golpes (recorte al primer golpe al jefe).
  function rebuildFight(f, kept) {
    const units = new Map();
    for (const [k, p] of f.participants) units.set(k, { entity: p.entity, name: p.name, self: p.self, dbid: p.dbid, server: p.server, class: p.class, level: p.level, gearScore: p.gearScore, combatPower: p.combatPower });
    f.participants = new Map(); f.targets = new Map(); f.damage = 0; f.bossKey = null; f.boss = null;
    f.hits = kept.map(h => ({ ...h }));
    let minAt = Infinity, maxAt = -Infinity;
    for (const h of f.hits) { if (h.at < minAt) minAt = h.at; if (h.at > maxAt) maxAt = h.at; }
    if (Number.isFinite(minAt)) f.startedAt = minAt;
    if (Number.isFinite(maxAt)) f.lastDamageAt = maxAt;
    for (const h of f.hits) {
      const m = units.get(h.pk) || { entity: null, name: 'Jugador' };
      applyDamageToFight(f, { ...m }, h.dmg, h.at, { hits: h.hits, crit: !!h.crit, back: !!h.back, front: !!h.front, overTime: !!h.over }, h.tk, false);
    }
    f.receivedAt = Date.now();
  }
  // Un objetivo del combate en curso se ha reconocido como jefe (spawn/gauges): si el combate venía
  // de pegar a mobs, se recorta para que empiece en el primer golpe al jefe (sin el tiempo de los mobs).
  function adoptBossTarget(entity, at) {
    const f = fight;
    if (!f || f.ended || !f.targets) return;
    const t = f.targets.get(entity);
    if (!t) return;
    if (f.bossKey == null) {
      if (t.firstAt > f.startedAt + 1 && f.hits.length) rebuildFight(f, f.hits.filter(h => h.at >= t.firstAt));
      refreshFightBoss(f, at || Date.now());
      scheduleChange();
    } else {
      refreshFightBoss(f, at || Date.now());
      scheduleChange();
    }
  }
  // Muerte de un jefe del combate: se anota la hora real de muerte. Con cadáver (confirmed) el encuentro
  // se cierra en ese instante si no queda otro jefe vivo; con solo gauges a 0 queda pendiente un margen
  // por si el jefe revive (cambio de fase), y checkFight/addDamage lo confirman después.
  function onBossDead(entity, at, confirmed = false) {
    const f = fight;
    if (!f || f.ended) return;
    const when = Number.isFinite(at) && at > 0 ? at : Date.now();
    diagEvent('bossDead', { ent: entity, confirmed: !!confirmed, at: Math.round(when), fightBossKey: f.bossKey });
    const b = f.boss && f.boss.key === entity ? f.boss : null;
    if (b) {
      if (b.dead && b.deadAt > 0) { if (confirmed && when < b.deadAt) b.deadAt = when; }
      else { b.hp = 0; b.dead = true; b.alive = false; b.deadAt = when; }
    }
    let anotherAliveBoss = false;
    if (f.targets) for (const k of f.targets.keys()) {
      if (k === entity) continue;
      const n = npcs.get(k);
      if (n && n.isBoss && n.alive !== false && !n.deadAt && !n.goneAt && (Number(n.hp) || 0) > 0) { anotherAliveBoss = true; break; }
    }
    if (anotherAliveBoss) { refreshFightBoss(f, when); scheduleChange(); return; }
    if (confirmed) {
      const deathAt = b && b.deadAt > 0 ? Math.min(b.deadAt, when) : when;
      if (b) b.deadAt = deathAt;
      finalizeFight(deathAt, false, true);
      markDirty();
    }
    scheduleChange();
  }
  function addDamage(actor, dmg, at, info = {}, targetKey = null) {
    if (!(dmg > 0) || !Number.isFinite(dmg) || !actor) return;
    if (!Number.isFinite(at) || at <= 0) at = Date.now();
    // Golpes a un jefe ya muerto: solo el remate/tick tardío (dentro del margen) cuenta en su combate;
    // los que llegan mucho después se descartan (no abren un combate de mobs con un muerto).
    const tn = targetKey != null ? npcs.get(targetKey) : null;
    if (tn && tn.isBoss && tn.deadAt) {
      const dt = at - tn.deadAt;
      const ownFight = !!(fight && fight.boss && fight.boss.key === targetKey && (fight.endedByBossDeath || (!fight.ended && fight.boss.dead)));
      if (dt > LATE_BOSS_HIT_MS || dt < -LATE_BOSS_HIT_MS || !ownFight) return;
      if (fight.ended) {
        applyDamageToFight(fight, actor, dmg, Math.max(fight.startedAt, Math.min(at, fight.endedAt + LATE_BOSS_HIT_MS)), info, targetKey);
      } else {
        applyDamageToFight(fight, actor, dmg, Math.max(at, fight.startedAt), info, targetKey);
      }
      markDirty(); scheduleChange();
      return;
    }
    // Un paquete con marca de tiempo algo anterior (reordenación de red) no debe abrir un combate nuevo.
    if (fight && at < fight.startedAt - 500) at = fight.ended ? Math.max(fight.endedAt, fight.startedAt) : fight.startedAt;
    if (fight && fight.ended && at < fight.endedAt) at = fight.endedAt;
    const f = fight;
    const targetIsBoss = targetKey != null && isBossEntity(targetKey);
    const curBoss = f && !f.ended && f.boss ? f.boss : null;
    const curBossDead = !!(curBoss && curBoss.dead && curBoss.deadAt > 0);
    // ¿Cerrar el combate actual y abrir uno nuevo?
    let closeAt = null, closeByBoss = false, closeGone = false;
    if (f && !f.ended) {
      if (curBossDead && at >= curBoss.deadAt + 250) { closeAt = curBoss.deadAt; closeByBoss = true; } // daño a otra cosa tras morir el jefe
      else if (targetIsBoss && f.bossKey == null) closeAt = Math.min(at, f.lastDamageAt); // mobs → jefe: empieza en el jefe
      else if (targetIsBoss && f.bossKey != null && targetKey !== f.bossKey) {
        // Se empieza a pegar a OTRO jefe distinto al del combate:
        //  - Si el jefe actual ya desapareció del mundo sin cadáver (p. ej. murió fuera de rango/vista
        //    y solo llegó EntityGone flag 1), el encuentro anterior terminó: se cierra en su último
        //    golpe como muerte de jefe y este golpe abre un combate nuevo.
        //  - Si sigue presente pero llevamos >25 s sin pegarle, también es un encuentro nuevo.
        const curN = npcs.get(f.bossKey);
        const curGone = !!(curN && curN.alive !== false && curN.goneAt && (at - curN.goneAt) >= BOSS_GONE_SWITCH_MS);
        if (curGone) closeGone = true;
        else if ((at - f.lastDamageAt > FIGHT_IDLE_MS) && bossStillPresent(f.bossKey)) closeAt = Math.min(at, f.lastDamageAt);
      }
      else if (at - f.lastDamageAt > fightIdleLimit(f)) {
        const curN = f.bossKey != null ? npcs.get(f.bossKey) : null;
        if (curN && curN.alive !== false && curN.goneAt) closeGone = true; // jefe desaparecido y sin volver: terminó
        else closeAt = Math.min(at, f.lastDamageAt);
      }
    }
    if (!f || f.ended || closeAt != null || closeGone) {
      diagEvent('fightStart', { at: Math.round(at), target: targetKey, actor: actor.name || '', targetIsBoss, why: !f ? 'none' : (f.ended ? 'prevEnded' : (closeGone ? 'bossGone' : 'closed')), closeAt: closeAt != null ? Math.round(closeAt) : null, closeByBoss, prevDmg: f ? f.damage : null, prevDur: f && f.startedAt ? Math.round((at - f.startedAt) / 1000) : null });
      if (f && !f.ended) {
        if (closeGone) finishGoneBoss(f);
        else finalizeFight(closeAt != null ? closeAt : f.lastDamageAt, false, closeByBoss);
      }
      startFight(at);
    }
    if (at < fight.startedAt) at = fight.startedAt;
    applyDamageToFight(fight, actor, dmg, at, info, targetKey);
    if (targetKey != null) refreshFightBoss(fight, at);
    markDirty(); scheduleChange();
  }
  function onSkillEffect(d, at) {
    const dmg = Number(d.dmg);
    if (!(dmg > 0)) return;
    // Filtros de daño: valores no finitos o absurdos (paquete corrupto), golpes fallados/resistidos
    // (hitType 1/6) y objetivos inválidos o auto-golpes no cuentan.
    if (!Number.isFinite(dmg) || dmg > MAX_HIT_DMG || !(d.key > 0) || d.key === d.casterKey) { dpsFilters.ignoredInvalid++; return; }
    if (d.hitType === 1 || d.hitType === 6) { dpsFilters.ignoredMiss++; return; }
    const eff = d.effectId;
    if (SET_NL.has(eff) || SET_TL.has(eff) || SET_IL.has(eff)) return;
    const actor = playerForEntity(d.casterKey);
    diagHit(d, actor);
    if (!actor) return;
    const extra = Array.isArray(d.additionalHitDmgs) ? d.additionalHitDmgs.length : 0;
    const plotter = d.plotter || null;
    addDamage(actor, dmg, at, { hits: 1 + extra, crit: d.hitType === 3, back: !!(plotter && plotter.attackAngle === 1), front: !!(plotter && plotter.attackAngle === 2) }, d.key);
  }
  function onSkillEffectByAbnormal(d, at) {
    const dmg = Number(d.dmg);
    if (!(dmg > 0)) return;
    if (!Number.isFinite(dmg) || dmg > MAX_HIT_DMG || !(d.key > 0) || d.key === d.casterKey) { dpsFilters.ignoredInvalid++; return; }
    const eff = d.effectId;
    if (SET_OL.has(eff) || SET_AL.has(eff) || SET_RL.has(eff) || SET_IL.has(eff)) return;
    if (d.blockedSkillIdByImmune && d.blockedSkillCasterKeyByImmune !== d.key) return;
    const actor = playerForEntity(d.casterKey);
    diagHit(d, actor);
    if (!actor) return;
    addDamage(actor, dmg, at, { hits: 1, overTime: true }, d.key);
  }
  function checkFight() {
    if (!fight) return;
    const now = Date.now();
    if (!fight.ended) {
      // Jefe con vida 0 pendiente de confirmar (por si revive en una fase): se cierra en su hora de muerte
      // cuando pasa el margen sin revivir.
      if (fight.boss && fight.boss.dead && fight.boss.deadAt > 0) {
        if (now - fight.boss.deadAt >= BOSS_DEATH_CONFIRM_MS) { finalizeFight(fight.boss.deadAt, false, true); markDirty(); scheduleChange(); }
        else scheduleChange();
        return;
      }
      if (now - fight.lastDamageAt > fightIdleLimit(fight)) {
        if (!finishGoneBoss(fight)) finalizeFight(fight.lastDamageAt);
        markDirty(); scheduleChange();
      } else {
        // refrescar duración/DPS mientras el combate sigue vivo
        scheduleChange();
      }
    }
  }

  // ---------------------------------------------------------------- paquetes
  const handlers = {
    MapFrame_NT: (d, at) => { const t = Number(d && d.serverTime); if (Number.isFinite(t) && t > 0) serverOffset = t - (at || Date.now()); },
    MyCharAppear_NT: (d, at) => onMyCharAppear(d, at),
    CharAppear_NT: (d) => onCharAppear(d),
    CharDisappear_NT: (d) => onCharDisappear(d),
    CharDie_NT: (d, at) => onCharDie(d, at),
    Spawn_NT: (d, at) => onSpawnNpc(d, at),
    EntityGone_NT: (d, at) => onEntityGone(d, at),
    Gauges_NT: (d, at) => onGauges(d, at),
    SkillEffect_NT: (d, at) => onSkillEffect(d, at),
    SkillEffectByAbnormal_NT: (d, at) => onSkillEffectByAbnormal(d, at),
    PartyInfo_NT: (d) => { onPartyInfo(d); diagEvent('PartyInfo', { key: party && party.key, n: party ? party.members.size : 0, selfKey: party && [...party.members.values()].find((m) => m.self) ? [...party.members.values()].find((m) => m.self).key : null }); },
    PartyAddMember_NT: (d) => onPartyAddMember(d.memberInfo, false),
    PartyReconnectMember_NT: (d) => onPartyAddMember(d.memberInfo, true),
    PartyUpdateMemberStatus_NT: (d) => onMemberStatus(d),
    PartyUpdateMemberHPMP_NT: (d) => onMemberHpMp(d),
    PartyNewLeader_NT: (d) => { if (party) { party.leaderDbid = String(d.leaderDbid); party.at = Date.now(); linkPartySelf(); scheduleChange(); } },
    PartyMemberOffline_NT: (d) => { if (party) { const m = party.members.get(String(d.dbid)); if (m) { m.online = false; scheduleChange(); } } },
    PartyKickout_NT: () => { clearParty(); scheduleChange(true); },
    PartyDisband_NT: () => { clearParty(); scheduleChange(true); },
    PartyLeave_RS: (d) => { if (d.result === 0) { clearParty(); scheduleChange(true); } },
    DungeonRoomInfo_NT: (d) => onRoomInfo(d),
    DungeonRoomApply_NT: (d, at) => onRoomApply(d, at),
    DungeonRoomAddMember_NT: (d) => onRoomAddMember(d),
    DungeonRoomReady_NT: (d) => onRoomReady(d),
    DungeonRoomReady_RS: (d) => { if (d.result === 0) onRoomReady({ dbid: null, ready: d.ready }); },
    DungeonRoomApplyResponse_RS: (d) => onRoomApplyResponse(d),
    DungeonRoomApplyCancel_NT: (d) => { if (applicants.delete(String(d.applicantDbid))) { markDirty(); scheduleChange(); } },
    DungeonRoomKickout_NT: () => { const fr = !!(party && party.fromRoom); clearRoom(); if (fr) clearParty(); scheduleChange(true); },
    DungeonRoomLeave_RS: (d) => { if (d.result === 0) { const fr = !!(party && party.fromRoom); clearRoom(); if (fr) clearParty(); scheduleChange(true); } },
  };

  function onPacket(p) {
    const h = handlers[p.name];
    if (!h) return;
    try { h(p.data, p.at); } catch (e) { if (process.env.AION_DEBUG) console.error('[aionLive] ' + p.name + ':', e); /* paquete inesperado: no tumbar la captura */ }
  }
  function onLock(info) {
    lockSince = Date.now();
    const portChanged = !!(info && info.previousPort != null);
    diagEvent('lock', { changed: portChanged, port: info && info.port, prevPort: info && info.previousPort });
    finalizeFight(portChanged ? (fight ? fight.lastDamageAt : null) : null, portChanged);
    if (portChanged) {
      // Nueva conexión de servidor / zona: se descartan la sala y las entidades ajenas, pero se
      // conservan las claves/entidades de los miembros del grupo (PartyInfo/CharAppear las refrescan).
      clearRoom(); pendingHp.clear(); npcs.clear(); multiNpcIds.clear();
      // Se conservan claves y entidades de los compañeros de grupo (PartyInfo/CharAppear las refrescan).
      const keep = new Set();
      if (party) for (const m of party.members.values()) if (!m.self && m.key != null) keep.add(m.key);
      for (const [k, e] of [...entities]) {
        if (k === self.entity) continue;
        if (keep.has(k)) continue;
        if (e && e.dbid && party && party.members.has(String(e.dbid))) {
          const m = party.members.get(String(e.dbid));
          if (m && !m.self) { if (m.key == null) { adoptMemberKey(m, k, true); keep.add(k); continue; } if (m.key === k) { keep.add(k); continue; } }
        }
        entities.delete(k);
      }
    }
    if (self.entity != null && self.name) {
      const prevE = entities.get(self.entity) || {};
      const e = { ...prevE, entity: self.entity, dbid: self.dbid || prevE.dbid || null, name: self.name, server: self.serverId, pcId: self.pcId, class: self.class, level: self.level, gearScore: self.gearScore, self: true, combatPower: prevE.combatPower || 0, hp: prevE.hp || 0, hpMax: prevE.hpMax || 0 };
      entities.set(self.entity, e);
    }
    scheduleChange(true);
  }
  function onCaptureStatus() { scheduleChange(true); }

  // ---------------------------------------------------------------- snapshot
  function captureState() {
    if (!consentGiven) {
      return {
        connected: false, status: 'consent', error: null, since: null, lastMessageAt: null, lastDataAt: null,
        capture: { status: 'consent', port: null, serverIp: null, adapters: [] },
      };
    }
    const info = capture.info ? capture.info() : { status: 'stopped', port: null };
    const activity = capture.lastActivityAt ? capture.lastActivityAt() : (info.lastPacketAt || 0);
    const now = Date.now();
    let connected = false; let status = 'idle';
    if (info.status === 'listening') {
      if (info.port != null && (!activity || now - activity < SIGNAL_STALE_MS)) { connected = true; status = 'connected'; }
      else if (info.port != null) { status = 'disconnected'; }
      else status = 'waiting';
    } else if (info.status === 'starting') status = 'connecting';
    else status = info.status || 'idle';
    return {
      connected, status, error: info.error || null, since: connected ? (lockSince || info.lastPacketAt || null) : null,
      lastMessageAt: activity || null, lastDataAt: info.lastPacketAt || null,
      capture: { status: info.status, port: info.port, serverIp: info.serverIp || null, adapters: info.adapters || [] },
    };
  }
  function bossSnapshot(f, now, endAt) {
    const b = f && f.boss;
    if (!b) return null;
    const t = f.targets ? f.targets.get(b.key) : null;
    const damage = t ? t.damage : 0;
    const startedAt = t ? t.firstAt : f.startedAt;
    // Hora de muerte: la del evento real (gauges a 0 / cadáver) si lo hubo; si no, el último golpe al jefe.
    const eventDeathAt = b.dead && Number(b.deadAt) > 0 ? Number(b.deadAt) : 0;
    const deadAt = eventDeathAt || (t ? t.lastAt : endAt);
    const realMax = Number(b.hpMax) || 0;
    // Sin vida máxima conocida (jefe detectado solo por gauges: p. ej. la app se abrió con el jefe ya delante y su
    // Spawn_NT no llegó): estimamos el máximo con la mayor referencia observada: primer gauge (hpSpawn) o vida actual
    // + daño recibido, guardando el máximo histórico para que la barra no repunte. Se marca hpMaxEstimated en la UI.
    let estMax = 0;
    if (!(realMax > 0)) {
      const hpNow = Number.isFinite(Number(b.hp)) ? Number(b.hp) : 0;
      const firstSeen = Number(b.hpSpawn) || 0;
      const candidate = Math.max(firstSeen, hpNow + damage);
      if (candidate > (Number(b.hpMaxEst) || 0)) b.hpMaxEst = candidate;
      estMax = Number(b.hpMaxEst) || candidate;
    }
    const hpMax = realMax > 0 ? realMax : estMax;
    const hpMaxEstimated = !(realMax > 0) && hpMax > 0;
    // Vida del servidor (gauges) si llegó después de empezar el combate; si no, spawn menos daño del grupo.
    // Sin vida máxima conocida (barra genérica por gauges) siempre manda la vida del servidor.
    const serverKnown = b.hpAt > 0 && (b.hpAt >= startedAt - 50 || !(realMax > 0)) && Number.isFinite(Number(b.hp));
    let hp;
    if (b.dead) hp = 0;
    else if (serverKnown) hp = Math.max(0, Math.min(hpMax || Number(b.hp), Number(b.hp) || 0));
    else {
      const initial = b.hpSpawn != null && b.hpSpawn > 0 ? b.hpSpawn : hpMax;
      hp = Math.max(0, Math.min(hpMax || initial, initial - damage));
    }
    const dead = !!b.dead || (hpMax > 0 && hp <= 0 && damage > 0);
    const evalAt = dead ? deadAt : (f.ended ? endAt : now);
    const elapsed = Math.max(0.1, (evalAt - startedAt) / 1000);
    const dps = damage / elapsed;
    let enrage = b.enrage != null && Number(b.enrage) > 0 ? Number(b.enrage) : null;
    // Jefe genérico «Jefe» (sin Spawn_NT, detectado por gauges): si su vida máxima (servidor o estimada)
    // coincide con la de jefes conocidos con rage, se usa ese rage para mostrar la barra blanca de enrage.
    if (enrage == null && hpMax > 0 && !(Number(b.npcId) > 0)) {
      const inferred = enrageForGenericHp(hpMax);
      if (inferred != null) {
        enrage = inferred; b.enrage = inferred;
        const npc = b.key != null ? npcs.get(b.key) : null;
        if (npc && npc.enrage == null) npc.enrage = inferred;
      }
    }
    const enrageAt = enrage ? startedAt + enrage * 1000 : null;
    let timeToEnrage = null, enraged = false;
    if (enrageAt != null) {
      timeToEnrage = Math.max(0, (enrageAt - evalAt) / 1000);
      enraged = !dead && evalAt >= enrageAt;
    }
    let killTime = null, willMake = null, margin = null, requiredDps = null, dpsGap = null;
    if (dead) {
      killTime = 0;
      if (enrageAt != null) {
        willMake = deadAt <= enrageAt + 300;
        enraged = deadAt > enrageAt + 300;
        margin = willMake ? Math.max(0, (enrageAt - deadAt) / 1000) : 0;
      }
      requiredDps = 0; dpsGap = 0;
    } else {
      if (dps > 0) killTime = hp / dps;
      if (enrageAt != null) {
        if (!enraged) {
          requiredDps = hp / Math.max(1, timeToEnrage);
          dpsGap = Math.max(0, requiredDps - dps);
          if (killTime != null) { willMake = killTime <= timeToEnrage + 0.05; margin = timeToEnrage - killTime; }
        } else willMake = false;
      }
    }
    const status = dead ? 'dead' : (enraged ? 'enraged' : (f.ended ? 'ended' : 'active'));
    return {
      entity: b.key, npcId: b.npcId || null, name: b.name || 'Jefe', dungeon: b.dungeon || '',
      hp: Math.round(hp), hpMax: Math.round(hpMax), hpPct: hpMax > 0 ? Math.round((hp / hpMax) * 10000) / 10000 : null,
      hpPercent: hpMax > 0 ? Math.round((hp / hpMax) * 1000) / 10 : null,
      hpKnown: hpMax > 0, hpMaxEstimated, hpSource: serverKnown ? 'server' : 'estimado', dead, alive: !dead,
      damage: Math.round(damage), dps: Math.round(dps * 10) / 10, elapsedSeconds: Math.round(elapsed * 10) / 10,
      killTimeSeconds: killTime != null ? Math.round(killTime * 10) / 10 : null,
      enrageSeconds: enrage, startedAt, enrageAt,
      enrageInSeconds: timeToEnrage != null ? Math.round(timeToEnrage * 10) / 10 : null,
      enraged, willMake, marginSeconds: margin != null ? Math.round(margin * 10) / 10 : null,
      requiredDps: requiredDps != null ? Math.round(requiredDps) : null,
      dpsGap: dpsGap != null ? Math.round(dpsGap) : null,
      status,
    };
  }
  function fightSnapshot(now) {
    if (!fight) return null;
    const running = !fight.ended;
    // Jefe muerto pendiente de confirmar (gauges a 0, por si revive en una fase): el medidor ya queda
    // congelado en la hora de muerte del jefe, sin sumar el tiempo de después ni daño de mobs.
    const pendingDeath = running && !!(fight.boss && fight.boss.dead && Number(fight.boss.deadAt) > 0);
    const active = running && !pendingDeath;
    const endAt = running ? (pendingDeath ? Number(fight.boss.deadAt) : now) : (fight.endedAt != null ? fight.endedAt : fight.lastDamageAt);
    const durRaw = Math.max(0.1, (endAt - fight.startedAt) / 1000);
    const idleMs = active ? Math.max(0, now - fight.lastDamageAt) : 0;
    const paused = active && idleMs >= FIGHT_PAUSE_MS;
    const total = fight.damage;
    const parts = [...fight.participants.values()].map((p) => ({
      entity: p.entity, name: p.name, self: p.self, id: p.dbid, server: p.server, class: p.class, level: p.level,
      gearScore: p.gearScore, combatPower: p.combatPower, legion: null, damage: p.damage, dps: p.damage / durRaw,
      share: total > 0 ? p.damage / total : 0, hits: p.hits, critRate: p.hits ? p.crits / p.hits : 0,
      highestHit: p.highestHit, dead: false, deaths: 0, healing: 0, hps: 0, damageTaken: 0, overTime: p.overTime || 0,
    })).sort((a, b) => b.damage - a.damage || a.name.localeCompare(b.name));
    const boss = bossSnapshot(fight, now, endAt);
    return {
      startedAt: fight.startedAt, endedAt: endAt, durationSeconds: Math.round(durRaw * 1000) / 1000,
      damage: total, dps: total / durRaw, scope: 'all', contributionBasis: 'damage', ended: !running || pendingDeath,
      active, paused, idleSeconds: Math.round(idleMs / 100) / 10, lastDamageAt: fight.lastDamageAt,
      live: true, stale: false, finishedAt: fight.finishedAt, firstSeenAt: fight.firstSeenAt,
      receivedAt: fight.receivedAt, endedByReset: !!fight.endedByReset, endedByBossDeath: !!fight.endedByBossDeath || pendingDeath, participants: parts, boss,
    };
  }
  function snapshot() {
    const cap = captureState();
    const capOut = { ...cap, capture: cap.capture };
    // ---- Party Finder
    let outParty = { active: false, id: null, leader: null, isLeader: false, self: null, members: [], groupMembers: [], applicants: [], applicantCount: 0 };
    if (room && room.members && room.members.size > 0) {
      const selfDbid = self.dbid ? String(self.dbid) : null;
      pruneExpiredApplicants(Date.now());
      const groupMembers = [...room.members.values()].map((m) => {
        const isSelf = isSelfMember(m) || !!(selfDbid && m.dbid === selfDbid);
        const out = applyArmory({ ...m, self: isSelf, leader: m.dbid === room.leaderDbid, applicant: false });
        return out;
      });
      // marcar self también en el grupo
      for (const m of groupMembers) {
        if (m.id === undefined) m.id = m.dbid;
        m.leader = m.dbid === room.leaderDbid;
      }
      const apps = [...applicants.values()].map((a) => applyArmory({ ...a })).filter((a) => !room.members.has(a.id));
      for (const m of groupMembers) ensureEnrich(m);
      for (const a of apps) ensureEnrich(a);
      const me = groupMembers.find((m) => m.self) || null;
      const leader = groupMembers.find((m) => m.leader) || null;
      const selfInfo = me ? { name: me.name, class: me.class, combatPower: me.combatPower, gearScore: me.gearScore } : (self.name ? { name: self.name, class: self.class, combatPower: (party && self.dbid && party.members.get(self.dbid)?.combatPower) || 0, gearScore: self.gearScore || 0 } : null);
      outParty = {
        active: true, id: room.id != null ? String(room.id) : null, leader: leader ? leader.id : room.leaderDbid,
        isLeader: !!(me && me.leader), self: selfInfo, members: [...groupMembers, ...apps], groupMembers,
        applicants: apps, applicantCount: apps.length,
      };
    }
    // ---- marcos de grupo
    let frames = [];
    if (party && party.members.size > 1) {
      frames = [...party.members.values()].map((m) => {
        const isSelf = !!m.self || !!(self.dbid && m.dbid === self.dbid);
        return {
          id: `${m.server || 0}:${m.name}`, entity: m.key || null, dbid: m.dbid, name: m.name, server: m.server,
          class: m.class, level: m.level, gearScore: m.gearScore, combatPower: m.combatPower,
          self: isSelf, leader: m.dbid === party.leaderDbid, hp: m.hp || 0, maxHp: m.hpMax || 0,
          dead: (m.hpMax || 0) > 0 && m.hp <= 0, online: m.online !== false,
        };
      }).sort((a, b) => Number(b.leader) - Number(a.leader) || Number(b.self) - Number(a.self) || (b.combatPower || 0) - (a.combatPower || 0));
    }
    return {
      updatedAt: Date.now(), bridge: capOut, party: outParty, partyFrames: { members: frames },
      fight: fightSnapshot(Date.now()),
      self: self.name ? { name: self.name, serverId: self.serverId, pcId: self.pcId, classId: self.class, className: self.class, level: self.level, gearScore: self.gearScore, dbid: self.dbid, detectedAt: self.at } : null,
    };
  }

  function debugInfo() {
    const bosses = [...npcs.values()].filter((n) => n && n.isBoss).map((n) => ({
      entity: n.entity, npcId: n.npcId, name: n.name, hp: Math.round(Number(n.hp) || 0), hpMax: Math.round(Number(n.hpMax) || 0),
      enrage: n.enrage, alive: n.alive !== false, hpMaxServer: !!n.hpMaxServer, hpAt: n.hpAt || 0, restored: !!n.restored, seenAt: n.seenAt || 0,
    }));
    const f = fight;
    return {
      npcs: npcs.size, bosses, spawnLog: spawnLog.slice(-30),
      fight: f ? { startedAt: f.startedAt, bossKey: f.bossKey, targets: f.targets ? [...f.targets.keys()].slice(0, 30) : [], boss: f.boss } : null,
      self: { name: self.name, dbid: self.dbid, serverId: self.serverId, entity: self.entity, mapId: self.mapId || 0, deadAt: selfDeadAt || 0 },
      serverOffset,
      filters: { ...dpsFilters },
      multiNpcIds: [...multiNpcIds],
      party: party ? {
        key: party.key, leaderDbid: party.leaderDbid, fromRoom: !!party.fromRoom, at: party.at || 0,
        members: [...party.members.values()].map((m) => ({ name: m.name, dbid: m.dbid, key: m.key, verified: m.keyVerified === true, self: !!m.self, leader: !!m.leader })),
      } : null,
      room: room ? { id: room.id, title: room.title, leaderDbid: room.leaderDbid, dungeonState: room.dungeonState, at: room.at || 0, members: [...room.members.values()].map((m) => ({ dbid: m.dbid, name: m.name, self: !!m.self, leader: !!m.leader })) } : null,
      applicants: [...applicants.values()].map((a) => ({ id: a.id, name: a.name, appliedAt: a.appliedAt || 0, expireAt: a.expireAt || 0, leftMs: a.expireAt ? Math.max(0, Math.round(a.expireAt - Date.now())) : null })),
      diag: {
        now: Date.now(),
        casters: [...diag.casters.values()].sort((a, b) => b.pkts - a.pkts).slice(0, 18),
        ignored: diag.ignored.slice(-12),
        events: diag.events.slice(-70),
        gauges: diag.gauges.slice(-30),
        bossEvents: diag.bossEvents.slice(-30),
        selfEnt: (() => { const e = entities.get(self.entity); return e ? { key: e.entity, dbid: e.dbid || null, name: e.name || '', self: !!e.self, synth: !!e.synthetic, hp: e.hp || 0 } : null; })(),
        partyEnts: party ? [...party.members.values()].map((m) => { const e = entities.get(m.key); return { name: m.name, key: m.key, verified: m.keyVerified === true, dbid: m.dbid, e: e ? { dbid: e.dbid || null, self: !!e.self, synth: !!e.synthetic, name: e.name || '' } : null }; }) : [],
        sizeEntities: entities.size,
        fight: fight ? { parts: [...fight.participants.values()].map((p) => ({ key: p.key, name: p.name, self: !!p.self, dmg: p.damage, hits: p.hits })), hitsLog: fight.hits ? fight.hits.length : 0 } : null,
      },
    };
  }

  function scheduleChange(immediate = false) {
    if (immediate) {
      if (changeTimer) { clearTimeout(changeTimer); changeTimer = null; }
      emitter.emit('change', snapshot()); return;
    }
    if (changeTimer) return;
    changeTimer = setTimeout(() => { changeTimer = null; emitter.emit('change', snapshot()); }, 140);
  }

  function start() {
    if (started) return; started = true;
    loadCache();
    capture.on('packet', onPacket);
    capture.on('lock', onLock);
    capture.on('status', onCaptureStatus);
    if (consentGiven) capture.start();
    checkTimer = setInterval(checkFight, 500);
    if (checkTimer.unref) checkTimer.unref();
    applicantsTimer = setInterval(sweepApplicants, 1000);
    if (applicantsTimer.unref) applicantsTimer.unref();
    scheduleChange(true);
  }
  function stop() {
    if (!started) return; started = false;
    clearInterval(checkTimer); checkTimer = null;
    clearInterval(applicantsTimer); applicantsTimer = null;
    if (roomAnswerTimer) { clearTimeout(roomAnswerTimer); roomAnswerTimer = null; }
    clearTimeout(changeTimer); changeTimer = null;
    capture.removeListener('packet', onPacket);
    capture.removeListener('lock', onLock);
    capture.removeListener('status', onCaptureStatus);
    capture.stop();
    if (dirtyCache) { clearTimeout(saveTimer); saveTimer = null; saveCache(); }
  }
  // Consentimiento en caliente: activar abre Npcap y empieza a escuchar; revocar lo cierra y borra
  // los búferes de captura (AionCapture.stop limpia flujos, retenidos y contadores).
  function setConsent(allow) {
    allow = !!allow;
    if (allow === consentGiven) return;
    consentGiven = allow;
    if (started) {
      if (allow) { if (!capture.running) capture.start(); }
      else { try { capture.stop(); } catch {} }
    }
    scheduleChange(true);
  }

  emitter.start = start; emitter.stop = stop; emitter.setConsent = setConsent; emitter.snapshot = snapshot; emitter.debugInfo = debugInfo;
  emitter.refreshArmory = refreshArmory; emitter.capture = capture;
  emitter.selfInfo = () => ({ ...self });
  return emitter;
}

module.exports = { createLive, emptySnapshot, armoryKey };
