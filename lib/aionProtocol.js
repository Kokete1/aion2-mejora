'use strict';
/**
 * Protocolo S2C de Aion 2: troceado del flujo del servidor (varint + bundles LZ4) y
 * decodificación de los paquetes que necesita la app (grupo, Party Finder y daño/DPS).
 *
 * Los hechos de protocolo (opcodes, marcos y disposición de campos) se basan en la
 * investigación pública del protocolo de Aion 2 (aion2-protocol-research, MIT;
 * aion2-nyerk y los medidores DPS de la comunidad). La implementación es propia.
 */

const MAX_PACKET_BYTES = 65535;
const MAX_FRAGMENT_WAIT_BYTES = 16384;
const MAX_DECOMPRESSED_BYTES = 1000000;
const MAX_BUNDLE_DEPTH = 4;
const EMPTY = Buffer.alloc(0);

// Firmas que aparecen continuamente en el flujo del servidor del juego (terminadores de ~19/s).
const GAME_SIG1 = Buffer.from([0x0e, 0x00, 0x36]);
const GAME_SIG2 = Buffer.from([0x06, 0x00, 0x36]);

// ------------------------------------------------------------------ LZ4 block
function lz4Decompress(src, sOff, sLen, outSize) {
  if (outSize <= 0 || outSize > MAX_DECOMPRESSED_BYTES) return null;
  const dst = Buffer.allocUnsafe(outSize);
  let ip = sOff; const end = sOff + sLen; let op = 0;
  while (ip < end) {
    const token = src[ip++];
    let litLen = token >> 4;
    if (litLen === 15) {
      let b;
      do { if (ip >= end) return null; b = src[ip++]; litLen += b; } while (b === 255);
    }
    if (litLen > 0) {
      if (ip + litLen > end || op + litLen > outSize) return null;
      src.copy(dst, op, ip, ip + litLen);
      ip += litLen; op += litLen;
    }
    if (ip >= end) break;
    if (ip + 2 > end) return null;
    const offset = src[ip] | (src[ip + 1] << 8); ip += 2;
    if (offset === 0 || offset > op) return null;
    let matchLen = token & 15;
    if (matchLen === 15) {
      let b;
      do { if (ip >= end) return null; b = src[ip++]; matchLen += b; } while (b === 255);
    }
    matchLen += 4;
    if (op + matchLen > outSize) return null;
    let ref = op - offset;
    for (let i = 0; i < matchLen; i++) dst[op++] = dst[ref++];
  }
  return op === outSize ? dst : null;
}

// ------------------------------------------------------------------ framing
function readVarint(buf, pos) {
  let value = 0, shift = 0, count = 0;
  for (;;) {
    if (pos + count >= buf.length) return { value: 0, size: 0 };
    const b = buf[pos + count]; count++;
    value = (value | ((b & 0x7f) << (shift & 31))) >>> 0;
    if ((b & 0x80) === 0) return { value, size: count };
    shift += 7;
    if (shift >= 35) return { value: 0, size: 0 };
  }
}

function tlsRecordSize(buf, at) {
  if (buf.length - at < 5) return 0;
  const t = buf[at];
  if (t < 0x14 || t > 0x17 || buf[at + 1] !== 0x03 || buf[at + 2] < 1 || buf[at + 2] > 4) return 0;
  const n = (buf[at + 3] << 8) | buf[at + 4];
  return n > 0 && n <= 16384 + 256 ? 5 + n : 0;
}

function walkFrames(buf, inner) {
  const frames = [];
  let off = 0;
  while (off < buf.length) {
    if (buf[off] === 0) { off++; continue; }
    if (!inner) {
      const tls = tlsRecordSize(buf, off);
      if (tls) { if (off + tls > buf.length) break; off += tls; continue; }
    }
    const v = readVarint(buf, off);
    if (v.size === 0 || v.value <= 0) {
      if (inner) break;
      if (off + 5 > buf.length) break;
      off++; continue;
    }
    const total = v.value - 4 + v.size;
    if (total < v.size || total <= 0 || (!inner && total > MAX_PACKET_BYTES)) { off++; continue; }
    if (off + total > buf.length) {
      if (!inner && total > MAX_FRAGMENT_WAIT_BYTES) {
        // Un paquete grande de verdad (cambio de zona) lleva FF FF tras el varint; si no, es una lectura falsa.
        const m0 = buf[off + v.size], m1 = buf[off + v.size + 1];
        if (!(m0 === 0xff && m1 === 0xff)) { off++; continue; }
      }
      break;
    }
    frames.push([off, off + total]);
    off += total;
  }
  return { frames, consumed: off };
}

/** Separa el flujo S2C en paquetes descartando los marcos que no sigan el formato. */
function splitPackets(buf, depth = 0, inner = false) {
  const packets = [];
  const { frames, consumed } = walkFrames(buf, inner);
  for (const [start, end] of frames) {
    const v = readVarint(buf, start);
    if (v.size === 0 || start + v.size + 2 > end) continue;
    const opcode = buf[start + v.size] | (buf[start + v.size + 1] << 8);
    if (opcode === 0xffff) {
      const p = start + v.size + 2;
      if (depth < MAX_BUNDLE_DEPTH && p + 4 <= end) {
        const size = buf.readUInt32LE(p);
        if (size > 0 && size <= MAX_DECOMPRESSED_BYTES) {
          const out = lz4Decompress(buf, p + 4, end - (p + 4), size);
          if (out) {
            const sub = splitPackets(out, depth + 1, true);
            for (const pkt of sub.packets) packets.push(pkt);
          }
        }
      }
      continue;
    }
    packets.push({ opcode, body: buf.subarray(start + v.size + 2, end) });
  }
  return { packets, consumed };
}

/** ¿Es un flujo con mensajes de túnel (ExitLag y similares)? Formato: 01 <u24 len> ... */
const TUNNEL_START = Buffer.from([0x05, 0x01, 0x01]);
function tunnelMessage(buf, pos) {
  if (buf.length - pos < 7) return { ok: false, data: [], end: -1 };
  if (buf[pos] !== 1 || buf[pos + 4] !== 0x05 || buf[pos + 5] !== 0x01 || buf[pos + 6] !== 0x01) return null;
  const len = buf[pos + 1] | (buf[pos + 2] << 8) | (buf[pos + 3] << 16);
  const end = pos + 4 + len;
  if (end > buf.length) return end - pos <= MAX_PACKET_BYTES ? { ok: false, data: [], end: -1 } : null;
  const data = [];
  let i = pos + 4;
  while (i < end) {
    const f = buf[i]; const n = f >> 2;
    if ((f & 3) !== 1 || n < 1 || n > 3 || i + 2 + n > end) return null;
    const size = buf[i + 2] | (buf[i + 3] << 8) | (n === 3 ? (buf[i + 4] << 16) : 0);
    if (i + 2 + n + size > end) return null;
    if (buf[i + 1] === 0x23) data.push(buf.subarray(i + 2 + n, i + 2 + n + size));
    i += 2 + n + size;
  }
  return { ok: true, data, end };
}
function isTunnelStream(buf) {
  let at = buf.indexOf(TUNNEL_START);
  let guard = 0;
  while (at !== -1 && guard++ < 6) {
    const a = tunnelMessage(buf, at - 4);
    if (a && a.end !== -1) { const b = tunnelMessage(buf, a.end); if (b && b.end !== -1) return true; }
    at = buf.indexOf(TUNNEL_START, at + 1);
  }
  return false;
}

// ------------------------------------------------------------------ reader (DSL de paquetes)
class Reader {
  constructor(buf, start = 0, end = buf.length) {
    this.buf = buf; this.pos = start; this.end = end;
    this.status = 0; this.bitAt = -1; this.bit = 0;
  }
  get exact() { return this.status === 0 && this.pos === this.end; }
  take(n) {
    if (this.status !== 0) return -1;
    if (this.pos + n > this.end) { this.status = 4; this.pos = this.end; return -1; }
    const p = this.pos; this.pos += n; return p;
  }
  u8() { const p = this.take(1); return p < 0 ? 0 : this.buf[p]; }
  u16() { const p = this.take(2); return p < 0 ? 0 : this.buf.readUInt16LE(p); }
  u32() { const p = this.take(4); return p < 0 ? 0 : this.buf.readUInt32LE(p); }
  i32() { const p = this.take(4); return p < 0 ? 0 : this.buf.readInt32LE(p); }
  f32() { const p = this.take(4); return p < 0 ? 0 : this.buf.readFloatLE(p); }
  u64() { const p = this.take(8); return p < 0 ? 0n : this.buf.readBigUInt64LE(p); }
  i64() { const p = this.take(8); return p < 0 ? 0n : this.buf.readBigInt64LE(p); }
  v32() {
    if (this.status !== 0) return 0;
    if (this.pos >= this.end) { this.status = 4; return 0; }
    let value = 0, shift = 0; let n = this.pos;
    for (;;) {
      if (n >= this.end) { this.status = 4; return value >>> 0; }
      const r = this.buf[n++];
      value = (value | ((r & 127) << (shift & 31))) >>> 0; shift += 7;
      if ((r & 128) === 0) break;
    }
    this.pos = n; return value;
  }
  vi32() { return this.v32() | 0; }
  vi64() {
    if (this.status !== 0) return 0n;
    if (this.pos >= this.end) { this.status = 4; return 0n; }
    let value = 0n, shift = 0n, n = this.pos;
    for (;;) {
      if (n >= this.end) { this.status = 4; return BigInt.asIntN(64, value); }
      const r = this.buf[n++];
      value = BigInt.asUintN(64, value | (BigInt(r & 127) << (shift & 63n))); shift += 7n;
      if ((r & 128) === 0) break;
    }
    this.pos = n; return BigInt.asIntN(64, value);
  }
  str() {
    const start = this.pos; const len = this.v32();
    if (this.status !== 0) return '';
    if (this.pos + len > this.end) { this.status = 4; this.pos = this.end; return ''; }
    let n = len;
    if (n > 0 && this.buf[this.pos + n - 1] === 0) n--;
    const s = n > 0 ? this.buf.toString('utf8', this.pos, this.pos + n) : '';
    this.pos += len; return s;
  }
  bool() {
    if (this.status === 0 && this.pos >= this.end) this.status = 4;
    if (this.status !== 0) {
      if (this.status !== 4 || this.pos !== this.end || this.bitAt < 0) return false;
      this.status = 0;
    } else if (this.bitAt < 0) { this.bitAt = this.pos; this.bit = 0; this.pos++; }
    const v = !!(this.buf[this.bitAt] & (1 << this.bit));
    this.bit++; if (this.bit > 7) { this.bitAt = -1; this.bit = 0; }
    return v;
  }
  list(fn) {
    const count = this.v32();
    if (count > 2147483646 || count > (this.end - this.pos) * 8 + 64) { this.status = 4; return []; }
    const out = new Array(count);
    for (let i = 0; i < count; i++) out[i] = fn(this);
    return out;
  }
  map(fn) {
    const items = this.list(fn); const m = new Map();
    for (const [k, v] of items) m.set(k, v);
    return m;
  }
  optional(mask, fn) { return fn(mask !== false && mask !== 0 ? this : new Reader(EMPTY, 0, 0)); }
  rest() { const st = this.status === 0 ? this.pos : this.end; this.pos = this.end; return this.buf.subarray(st, this.end); }
}

// ------------------------------------------------------------------ readers
const CLASS_LIST = [undefined, 'gladiator', 'templar', 'ranger', 'assassin', 'elementalist', 'sorcerer', 'cleric', 'chanter', undefined, undefined, 'fighter'];
function classFromPcId(pcId) {
  if (!pcId || pcId < 1) return undefined;
  return CLASS_LIST[Math.floor((pcId - 1) / 4)];
}
function readPoint(r) { return { x: r.f32(), y: r.f32(), z: r.f32() }; }
function readStat(r) { return { statType: r.u16(), statValue: r.i32() }; }
function readSkillLevel(r) { return { skillId: r.i32(), skillLevel: r.u8() }; }

function readAbnormal(r) {
  const t = r.u8();
  return {
    uid: r.vi32(), abnormalId: r.i32(), durationMs: r.i64(), expireTime: r.i64(),
    casterKey: t & 1 ? r.vi32() : 0, abnormalLevel: r.u8(), skillId: t & 2 ? r.i32() : 0,
    readyToRemove: r.bool(), multiplyCasterKey: t & 4 ? r.vi32() : 0, multiplyValue: t & 8 ? r.i32() : 0,
    rangeBase: r.optional(t & 16, readPoint),
  };
}
function readDecoSlot(r) {
  return {
    slot: r.u8(), colorR: r.u8(), colorG: r.u8(), colorB: r.u8(), colorRemove: r.bool(),
    materialId: r.i32(), patternId: r.i32(), patternColorR: r.u8(), patternColorG: r.u8(), patternColorB: r.u8(),
    patternColorRemove: r.bool(), patternColorOpacity: r.u16(), patternOpacity: r.u16(),
    patternSizeHorizontal: r.u16(), patternSizeVertical: r.u16(), patternType: r.u8(), patternAdditional: r.bool(),
    patternGlossy: r.u16(), patternMetallic: r.u16(),
  };
}
function readEquip(r) {
  return {
    itemId: r.i32(), enchantLevel: r.u8(), visualEquipSlot: r.u8(), periodExpireTime: r.i64(), isPeriodExpired: r.bool(),
    skinId: r.i32(), decoSlots: r.list(readDecoSlot), godstoneSlots: r.list((x) => x.i32()),
    display: r.bool(), defaultMesh: r.bool(), override: r.bool(), replace: r.bool(), fxBit: r.vi32(),
  };
}
function readDesc(r) {
  const t = r.u8();
  return {
    nickname: t & 1 ? r.str() : '', pcId: r.i32(), race: t & 2 ? r.u8() : 0, gender: t & 4 ? r.u8() : 0,
    anonymousData: r.optional(t & 8, (x) => ({ type: x.u8(), index: x.i32() })),
    overrideRace: t & 16 ? r.u8() : 0,
  };
}
function readGuildDesc(r) {
  return {
    guildId: r.i64(), guildName: r.str(), guildEmblemId: r.u16(), guildMemberGrade: r.u8(),
    guildRanking: r.i32(), guildUnionId: r.i64(), guildUnionEmblemId: r.u16(), guildUnionName: r.str(),
  };
}
function readSocialAction(r) {
  const t = r.u8();
  return {
    socialActionKey: r.u8(), socialActionId: r.i32(), socialActionRoleType: r.u8(), state: r.u8(), onlyChat: r.bool(),
    targetKey: r.i32(), startTime: t & 1 ? r.i64() : 0n, leaderKey: t & 2 ? r.i32() : 0,
    leaderSocialActionStartTime: t & 4 ? r.i64() : 0n, auditoriumEnvObjKey: t & 8 ? r.i32() : 0,
  };
}
function readState(r) {
  const t = r.u16();
  return {
    pos: readPoint(r), dir: r.f32(), moveDir: r.u16(),
    posLocal: r.optional(t & 1, readPoint), dirLocal: t & 2 ? r.f32() : 0, moveDirLocal: t & 4 ? r.u16() : 0,
    moveVelocity3d: r.optional(t & 8, readPoint), moveVelocity3dLocal: r.optional(t & 16, readPoint),
    targetKey: t & 32 ? r.i32() : 0, live: r.u8(), hp: r.vi64(), hpMax: r.vi64(),
    mp: r.i32(), mpMax: r.i32(), ap: r.i32(), apMax: r.i32(), sp: r.i32(), spMax: r.i32(),
    dp: r.i32(), dpMax: r.i32(), dpStep: r.i32(), op: r.i32(), opMax: r.i32(), fp: r.i32(), fpMax: r.i32(),
    combatState: t & 64 ? r.u8() : 0, toggleFlags: t & 128 ? r.i32() : 0, phase: t & 256 ? r.u8() : 0,
    relationshipEntity: t & 512 ? r.u8() : 0, lockonTargetKey: t & 1024 ? r.vi32() : 0,
    lockonTargetPartsId: t & 2048 ? r.i32() : 0, wingId: t & 4096 ? r.i32() : 0,
    wingLevel: t & 8192 ? r.u8() : 0, wingSkinId: t & 16384 ? r.i32() : 0, titleId: t & 32768 ? r.i32() : 0,
  };
}

function readMyCharDetail(r) {
  const t = r.u8();
  return {
    nickname: t & 1 ? r.str() : '', serverId: r.u16(), pcId: r.i32(), race: t & 2 ? r.u8() : 0,
    charLevel: r.i32(), equipItemLevel: r.i32(), highestTotalItemLevel: r.i32(), levelMax: r.i32(),
    exp: r.i64(), combatLevel: r.i32(), combatExp: r.i64(), gender: t & 4 ? r.u8() : 0,
    gatherSourceStats: r.list((x) => ({ gatherLevel: x.u16(), gatherExp: x.i64(), gatherSkillPoint: x.u16(), gatherSpecializedPoint: x.u16() })),
    craftStats: r.list((x) => ({ craftCategory: x.u8(), craftLevel: x.u16(), craftExp: x.i64(), craftSkillPoint: x.u16() })),
    glideCooltime: r.i32(), sprintCooltime: r.i32(), reputation: r.i64(), ascension: r.u8(),
    overrideRace: t & 8 ? r.u8() : 0,
    skillPoints: t & 16 ? r.list((x) => ({ pointType: x.u8(), point: x.u16() })) : [],
    bonusSkillPoints: t & 32 ? r.list((x) => ({ pointType: x.u8(), point: x.u16() })) : [],
  };
}
// 33 36 MyCharAppear_NT: key + flags + detail (Ns) + estado (vs) + ... + dbid propio (i64).
// Se lee hasta el dbid (identidad fiable del personaje); el resto no hace falta (paquete parcial).
// Si un parche cambia el formato, se devuelve al menos key/detail para no perder el personaje.
function readMyCharAppear(r) {
  const key = r.vi32();
  const flags = r.u32(); // flags del paquete completo (guildDesc, estado, etc.); el detalle va justo después
  const detail = readMyCharDetail(r);
  const out = { key, flags, detail, dbid: null, mapId: 0, reason: 0, state: null };
  try {
    out.state = readState(r);
    if (flags & 1) readGuildDesc(r);
    r.list(readStat);
    r.list(readAbnormal);
    r.list(readEquip);
    if (flags & 2) out.reason = r.u8();
    r.i64(); // mapKey
    out.mapId = r.i32();
    if (flags & 4) r.i32(); // subzoneId
    if (flags & 8) r.i32(); // prevSubzoneId
    if (flags & 16) readPoint(r); // prevPos
    if (flags & 32) r.u16(); // channelNo
    out.dbid = r.i64();
    if (flags & 64) r.f32(); // lastOnGroundPosZ
    if (flags & 128) r.i32(); // weatherId
    if (flags & 256) r.u8(); // weatherType
    if (flags & 512) r.u8(); // moveState
    if (flags & 1024) r.u8(); // moveSubstate
    if (flags & 2048) r.bool(); // deadReckoningOn
    if (flags & 4096) out.teleportEffectId = r.vi32();
  } catch { /* formato distinto: se conserva key/detail */ }
  return out;
}

// 45 36 CharAppear_NT (zs)
function readCharAppear(r) {
  const key = r.vi32(); const n = r.u32();
  const desc = readDesc(r);
  const state = readState(r);
  const serverId = n & 1 ? r.u16() : 0;
  const guildDesc = r.optional(n & 2, readGuildDesc);
  r.list(readAbnormal);
  r.list(readEquip);
  if (n & 4) r.u8();
  if (n & 8) r.u8();
  if (n & 16) r.bool();
  if (n & 32) r.bool();
  if (n & 64) r.u8();
  if (n & 128) readPoint(r);
  if (n & 256) r.i64();
  if (n & 512) r.u16();
  if (n & 1024) r.u16();
  if (n & 2048) r.i64();
  if (n & 4096) r.bool();
  if (n & 8192) r.u8();
  if (n & 16384) r.bool();
  const dbid = r.i64();
  r.list(readStat);
  const level = r.i32();
  const conquerorLevel = r.i32();
  const equipItemLevel = r.i32();
  if (n & 32768) r.i32();
  if (n & 65536) r.i32();
  if (n & 131072) r.i32();
  r.list((x) => x.u8());
  if (n & 262144) r.u8();
  if (n & 524288) r.i32();
  if (n & 1048576) readSocialAction(r);
  if (n & 2097152) r.i32();
  if (n & 4194304) r.i32();
  if (n & 8388608) r.i32();
  if (n & 16777216) r.i32();
  if (n & 33554432) r.bool();
  if (n & 67108864) r.i32();
  const combatPower = r.i64();
  const dieType = r.u8();
  const peaceShowWeapon = r.bool();
  return {
    key, serverId, dbid, desc, state, guildName: guildDesc ? guildDesc.guildName : '', level, conquerorLevel,
    equipItemLevel, combatPower, dieType, peaceShowWeapon,
  };
}

// 04 38 SkillEffect_NT (qs) + Js
function readPlotter(r) {
  const isShieldblock = r.bool(); const isWeaponblock = r.bool(); const isPerfect = r.bool();
  const isHardhit = r.bool(); const isIronwall = r.bool(); const isRestoration = r.bool();
  const restorationHp = r.vi64(); const isPerfectBlock = r.bool(); const attackAngle = r.u8();
  return { isShieldblock, isWeaponblock, isPerfect, isHardhit, isIronwall, isRestoration, restorationHp, isPerfectBlock, attackAngle };
}
function readSkillEffect(r) {
  const key = r.vi32(); const mask = r.u16();
  const casterKey = r.vi32(); const skillId = r.i32(); const skillActionUid = r.u8();
  const partsId = mask & 1 ? r.i32() : 0; const hitType = r.u8();
  const plotter = r.optional(mask & 2, readPlotter);
  const effectId = r.i32(); const effectSeq = r.i32(); const attackSpeed = r.vi32();
  const dmg = mask & 4 ? r.vi64() : 0n;
  const mpDmg = mask & 8 ? r.i32() : 0;
  const sealstoneUsed = mask & 16 ? r.bool() : false;
  const additionalHitDmgs = mask & 32 ? r.list((x) => x.vi64()) : [];
  const barrierIdList = mask & 64 ? r.list((x) => x.i32()) : [];
  const abnormalEffectType = mask & 128 ? r.u8() : 0;
  const abnormalIdList = mask & 256 ? r.list((x) => x.i32()) : [];
  const skillProcessUid = r.u16();
  const hpDrain = mask & 512 ? r.vi64() : 0n;
  const hpRecovery = mask & 1024 ? r.vi64() : 0n;
  const abnormalEffectForceKillId = mask & 2048 ? r.i32() : 0;
  const barrierAttack = mask & 4096 ? r.bool() : false;
  const apDmg = mask & 8192 ? r.i32() : 0;
  return {
    key, casterKey, skillId, skillActionUid, partsId, hitType, plotter, effectId, effectSeq, attackSpeed,
    dmg: Number(dmg), mpDmg, sealstoneUsed, additionalHitDmgs: additionalHitDmgs.map(Number), barrierIdList,
    abnormalEffectType, abnormalIdList, skillProcessUid, hpDrain: Number(hpDrain), hpRecovery: Number(hpRecovery),
    abnormalEffectForceKillId, barrierAttack, apDmg,
  };
}

// 05 38 SkillEffectByAbnormal_NT (Ys)
function readSkillEffectByAbnormal(r) {
  const key = r.vi32(); const mask = r.u8();
  const casterKey = r.vi32(); const abnormalUid = r.vi32(); const effectId = r.i32();
  const remainDmg = mask & 1 ? r.vi64() : 0n;
  const dmg = mask & 2 ? r.vi64() : 0n;
  const barrierIdList = mask & 4 ? r.list((x) => x.i32()) : [];
  const skillId = mask & 8 ? r.i32() : 0;
  const blockedSkillCasterKeyByImmune = mask & 16 ? r.vi32() : 0;
  const blockedSkillIdByImmune = mask & 32 ? r.i32() : 0;
  const reflectionSkillId = mask & 64 ? r.i32() : 0;
  return {
    key, casterKey, abnormalUid, effectId, remainDmg: Number(remainDmg), dmg: Number(dmg), barrierIdList,
    skillId, blockedSkillCasterKeyByImmune, blockedSkillIdByImmune, reflectionSkillId,
  };
}

// ---------- mundo: monstruos/jefes (spawn) y medidores de vida (gauges) ----------
// 41 36 Spawn: un monstruo, jefe o invocación entra en el mundo con su NPC, vida y vida máxima.
// El cliente del 16-dic-2026 (2.0.16) añadió dos bytes (00 00) delante del flag de nombre: se
// aceptan ambos formatos validando el trailer de vida (64 00 00 00 64 00 00 00) que sigue a hp/hpMax.
const SPAWN_HP_TRAILER = Buffer.from([0x64, 0, 0, 0, 0x64, 0, 0, 0]);
function spawnFromFlag(buf, flagPos, end, entity, mask, format) {
  let p = flagPos;
  if (p >= end) return null;
  const flag = buf[p++];
  if (flag !== 0 && flag !== 1) return null;
  let owner = '';
  if (flag === 1) {
    if (p >= end) return null;
    const len = buf[p++];
    if (len < 1 || len > 64 || p + len > end) return null;
    for (let i = 0; i < len; i++) { const c = buf[p + i]; if (c < 0x20 || c === 0x7f) return null; }
    owner = buf.toString('utf8', p, p + len);
    if (owner.includes('\uFFFD')) return null;
    p += len;
  }
  if (p + 4 > end) return null;
  const npcId = buf.readUInt32LE(p); p += 4;
  if (npcId < 100 || npcId > 999999999) return null;
  const rr = new Reader(buf, p, end);
  const flags = rr.u8();
  const anchor = rr.u8(); // 0x02 en los spawns conocidos
  const pos = readPoint(rr);
  const heading = rr.f32();
  rr.u16(); // heading repetido como ángulo de 16 bits
  if (flags & 8) { for (let i = 0; i < 12; i++) rr.u8(); }
  const alive = rr.u8();
  const hp = rr.v32();
  const hpMax = rr.v32();
  if (rr.status !== 0 || anchor !== 2 || alive > 1 || hpMax < 0 || hp < 0 || (hpMax > 0 && hp > hpMax)) return null;
  let trailer = false;
  if (rr.pos + 8 <= end) {
    trailer = true;
    for (let i = 0; i < 8; i++) if (buf[rr.pos + i] !== SPAWN_HP_TRAILER[i]) { trailer = false; break; }
  }
  return { data: { entity, npcId, mask, owner, flags, anchor, pos, heading, alive, hp, hpMax, format }, endPos: rr.pos, trailer };
}
function readSpawn(r) {
  const entity = r.vi32();
  const mask = r.u16();
  if (r.status !== 0) return null;
  const buf = r.buf, end = r.end, start = r.pos;
  const c1 = spawnFromFlag(buf, start, end, entity, mask, 1);       // formato antiguo: flag tras la máscara
  const c2 = spawnFromFlag(buf, start + 2, end, entity, mask, 2);   // formato 2.0.16+: dos bytes extra antes del flag
  const score = (c, extra) => !c ? -1 : (c.trailer ? 4 : 0) + (extra ? 2 : 0);
  const c2Extra = !!buf && start + 1 < end && buf[start] === 0 && buf[start + 1] === 0;
  let pick;
  if (c1 && c2) pick = score(c2, c2Extra) > score(c1, false) ? c2 : c1;
  else pick = c1 || c2;
  if (!pick) { r.status = 4; return null; }
  r.pos = Math.min(pick.endPos, end);
  return pick.data;
}

// 42 36 Death / salida de vista de una entidad (flag 3 en cadáver, 1 al salir de rango).
function readEntityGone(r) {
  const entity = r.vi32();
  const zero = r.v32();
  const flag = r.v32();
  return { entity, zero, flag };
}

// 00 8D Gauges: cambios de vida/maná/etc. de una entidad. Filas: 0 hp, 1 mp, 3 stamina,
// 6 flight, 7 maxHp, 8 maxMp, 10 maxStamina, 13 maxFlight.
function readGauges(r) {
  const entity = r.vi32();
  const mask = r.u8();
  const rows = {};
  const hp = {}, max = {};
  if (mask & 1) {
    const n = r.u8();
    for (let i = 0; i < n; i++) { const id = r.u8(); const val = r.u32(); rows[id] = val; hp[id] = val; }
  }
  if (mask & 2) {
    const n = r.u8();
    for (let i = 0; i < n; i++) { const id = r.u8(); const val = Number(r.u64()); rows[id] = val; max[id] = val; }
  }
  return { entity, mask, rows, hp: rows[0] != null ? rows[0] : null, hpMax: rows[7] != null ? rows[7] : null };
}

// ---------- grupo (party) ----------
function readPartyMember(r) { // Cs
  const t = r.u8();
  return {
    number: r.u8(), key: r.i32(), bornServerId: r.u16(), currentServerId: r.u16(), gameAccountId: r.str(),
    dbid: r.i64(), nickname: r.str(), pcId: r.i32(), hp: r.vi64(), hpMax: r.vi64(),
    mp: r.i32(), mpMax: r.i32(), ap: r.i32(), apMax: r.i32(), dp: r.i32(), dpMax: r.i32(),
    mapKey: r.i64(), subzoneId: r.i32(), pos: readPoint(r), live: r.bool(),
    guildName: t & 1 ? r.str() : '', guildEmblemId: t & 2 ? r.i32() : 0,
    level: r.i32(), conquerorLevel: r.i32(), equipItemLevel: r.i32(), canTakeDropItem: r.bool(), login: r.bool(),
    rebirthSkillList: t & 4 ? r.list((x) => { const tt = x.u8(); return { skillId: x.i32(), skillLevel: x.u8(), cooltime: tt & 1 ? x.vi32() : 0 }; }) : [],
    combatPower: r.i64(), networkLatencyState: r.u8(),
  };
}
function readPartyInfo(r) { // Xs + reason
  const t = r.u8();
  const info = {
    key: r.i64(), leaderDbid: r.i64(), limitMember: r.i32(), distributionType: r.u8(),
    specialDistributionType: r.u8(), specialDistributionItemGrade: r.u8(), joinType: r.u8(),
    focusTarget: r.optional(t & 1, (x) => { const f = x.u8(); return { targetKey: x.i32(), partsId: f & 1 ? x.i32() : 0, targetType: x.i32() }; }),
    targetMarkerList: t & 2 ? r.list((x) => { const f = x.u8(); return { markerType: x.u8(), charKey: x.i32(), charName: x.str(), partsId: f & 1 ? x.i32() : 0 }; }) : [],
    worldMarkerList: t & 4 ? r.list((x) => ({ markerType: x.u8(), mapId: x.i32(), pos: readPoint(x), isRegistered: x.bool() })) : [],
    scanList: t & 8 ? r.list((x) => { x.u8(); x.vi32(); x.str(); x.i32(); x.str(); x.i64(); x.i32(); x.i32(); return null; }) : [],
    members: r.list(readPartyMember),
    mappinList: t & 16 ? r.list((x) => { const f = x.u8(); return { mappinIdx: x.u8(), mappinName: x.str(), mapId: x.i32(), pos: readPoint(x), updateTime: x.i64(), dbid: x.i64(), removeMemberList: f & 1 ? x.list((y) => y.i64()) : [] }; }) : [],
  };
  info.reason = r.u8();
  return info;
}
function readPartyMemberStatus(r) { // Ec
  return {
    dbid: r.i64(), pcId: r.i32(), mapKey: r.i64(), subzoneId: r.i32(), pos: readPoint(r),
    level: r.i32(), conquerorLevel: r.i32(), equipItemLevel: r.i32(), guildName: r.str(), guildEmblemId: r.i32(),
    canTakeDropItem: r.bool(), combatPower: r.i64(), networkLatencyState: r.u8(),
  };
}
function readPartyMemberHpMp(r) { // Oc
  return {
    key: r.vi32(), hp: r.vi64(), hpMax: r.vi64(), mp: r.i32(), mpMax: r.i32(), ap: r.i32(), apMax: r.i32(),
    dp: r.i32(), dpMax: r.i32(), live: r.bool(),
  };
}

// ---------- Party Finder ----------
function readRoomMember(r) { // tc
  const t = r.u8();
  return {
    number: r.u8(), dbid: r.i64(), nickname: r.str(), pcId: r.i32(), level: r.i32(),
    conquerorLevel: t & 1 ? r.i32() : 0, equipItemLevel: r.i32(), ready: t & 2 ? r.bool() : false,
    login: r.bool(), bornServerId: t & 4 ? r.u16() : 0, currentServerId: t & 8 ? r.u16() : 0,
    partyRole: r.u8(), combatPower: r.i64(), contentsTickets: r.map((x) => [x.u8(), x.i32()]),
    rebirthMyselfItemCount: t & 16 ? r.i64() : 0n, supporterId: t & 32 ? r.i32() : 0,
    mentoringRole: r.u8(), networkLatencyState: r.u8(),
  };
}
function readApplicantInfo(r) { // nc
  return {
    pcId: r.i32(), level: r.i32(), equipItemLevel: r.i32(), nickname: r.str(), serverId: r.u16(),
    conquerorLevel: r.i32(), combatPower: r.i64(), mentoringRole: r.u8(),
  };
}
function readDungeonRoomInfo(r) { // rc
  const info = {
    id: r.i32(), title: r.str(), kind: r.u8(), dungeonId: r.i32(), dungeonLevel: r.u8(), race: r.u8(),
    leaderDbid: r.i64(), public: r.bool(), joinType: r.u8(), dungeonState: r.u8(), members: r.list(readRoomMember),
    affixes: r.list((x) => x.i32()), reason: r.u8(),
  };
  info.members = info.members.filter((m) => m.dbid !== 0n);
  return info;
}

// ------------------------------------------------------------------ registro de opcodes
const PACKETS = new Map();
function reg(opcode, name, read, opts = {}) { PACKETS.set(opcode, { name, read, partial: !!opts.partial }); }

reg(0x3633, 'MyCharAppear_NT', readMyCharAppear, { partial: true });
reg(0x3641, 'Spawn_NT', readSpawn, { partial: true });
reg(0x3642, 'EntityGone_NT', readEntityGone, { partial: true });
reg(0x3645, 'CharAppear_NT', readCharAppear);
reg(0x3647, 'CharDisappear_NT', (r) => ({ key: r.vi32(), reason: r.u8(), teleportEffectId: r.vi32() }));
reg(0x3600, 'MapFrame_NT', (r) => ({ serverTime: r.i64() })); // reloj del servidor (ms): caducidad de solicitudes
reg(0x8D04, 'CharDie_NT', (r) => ({
  key: r.vi32(), skillId: r.i32(), casterKey: r.vi32(), pcCasterServerId: r.u16(), pcCasterNickname: r.str(),
  pcCasterGuildName: r.str(), pcCasterGuildEmblemId: r.u16(), npcCasterDataId: r.vi32(), npcDieActId: r.i32(),
  reason: r.u8(), dieType: r.u8(),
})); // muerte de un personaje/NPC (marca la muerte propia para conservar el combate al revivir)
reg(0x8D00, 'Gauges_NT', readGauges, { partial: true });
reg(0x3804, 'SkillEffect_NT', readSkillEffect);
reg(0x3805, 'SkillEffectByAbnormal_NT', readSkillEffectByAbnormal);

reg(0x9200, 'PartyInfo_NT', readPartyInfo);
reg(0x920D, 'PartyAddMember_NT', (r) => ({ memberInfo: readPartyMember(r) }));
reg(0x9211, 'PartyNewLeader_NT', (r) => ({ leaderDbid: r.i64() }));
reg(0x9213, 'PartyLeave_RS', (r) => ({ result: r.u16() }));
reg(0x9219, 'PartyKickout_NT', (r) => ({ byVote: r.bool() }));
reg(0x921B, 'PartyUpdateMemberHPMP_NT', readPartyMemberHpMp);
reg(0x921C, 'PartyUpdateMemberStatus_NT', readPartyMemberStatus);
reg(0x921F, 'PartyDisband_NT', (r) => ({ reason: r.u8() }));
reg(0x9221, 'PartyMemberOffline_NT', (r) => ({ dbid: r.i64() }));
reg(0x9222, 'PartyReconnectMember_NT', (r) => ({ memberInfo: readPartyMember(r) }));

reg(0x9702, 'DungeonRoomInfo_NT', readDungeonRoomInfo);
reg(0x9707, 'DungeonRoomApply_NT', (r) => ({ roomKey: r.i32(), applicantDbid: r.i64(), applicantInfo: readApplicantInfo(r), expireTime: r.i64() }));
reg(0x9709, 'DungeonRoomApplyResponse_RS', (r) => ({ result: r.u16() }));
reg(0x970B, 'DungeonRoomAddMember_NT', (r) => ({ member: readRoomMember(r) }));
reg(0x9715, 'DungeonRoomReady_RS', (r) => ({ result: r.u16(), ready: r.bool() }));
reg(0x9716, 'DungeonRoomReady_NT', (r) => ({ dbid: r.i64(), ready: r.bool() }));
reg(0x971D, 'DungeonRoomLeave_RS', (r) => ({ result: r.u16() }));
reg(0x9725, 'DungeonRoomApplyCancel_NT', (r) => ({ applicantDbid: r.i64() }));
reg(0x972A, 'DungeonRoomKickout_NT', (r) => ({ reason: r.u8() }));

function decodePacket(opcode, body) {
  const def = PACKETS.get(opcode);
  if (!def) return null;
  const r = new Reader(body);
  let data;
  try { data = def.read(r); } catch (e) { return { name: def.name, opcode, data: null, error: e.message, exact: false }; }
  return { name: def.name, opcode, data, exact: def.partial ? true : r.exact };
}

module.exports = {
  splitPackets, decodePacket, Reader, classFromPcId, readPoint, readStat,
  GAME_SIG1, GAME_SIG2, TUNNEL_START, tunnelMessage, isTunnelStream, lz4Decompress,
  PACKETS, MAX_PACKET_BYTES,
};
