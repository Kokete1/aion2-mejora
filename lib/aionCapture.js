'use strict';
/**
 * Captura pasiva del tráfico del servidor de Aion 2 con Npcap (sin depender de Questlog).
 *
 * - Enumera los adaptadores con IPv4 (incluido loopback), abre Npcap en cada uno con un
 *   filtro TCP ligero y va leyendo en modo no bloqueante.
 * - Detecta el flujo del juego por las firmas que el servidor envía continuamente
 *   (0e 00 36 / 06 00 36), reordena los segmentos TCP por número de secuencia y separa
 *   los paquetes del protocolo (varint + bundles LZ4) con lib/aionProtocol.js.
 * - Privacidad: solo se retiene en memoria una cola acotada de los flujos TCP candidatos
 *   (máximo MAX_HELD_FLOWS flujos, HOLD_LIMIT por flujo y HELD_FLOW_TTL_MS de caducidad),
 *   se descartan de inmediato los flujos con cabecera TLS/HTTP/SSH y nunca se escriben
 *   paquetes ni capturas en disco ni se envían a la red.
 */
const { EventEmitter } = require('events');
const { splitPackets, decodePacket, GAME_SIG1, GAME_SIG2 } = require('./aionProtocol');

const EMPTY = Buffer.alloc(0);
const HOLD_LIMIT = 256 * 1024;
const MAX_PENDING = 64 * 1024;
const HELD_FLOW_TTL_MS = 12000; // un flujo candidato caduca si lleva 12 s sin tráfico nuevo
const MAX_HELD_FLOWS = 32;      // tope de flujos retenidos a la vez (memoria acotada)
const GAP_WAIT_MS = 2500;
const LOCK_HITS = 8;
const LOCK_WINDOW_MS = 3000;
const RELOCK_QUIET_MS = 3000;

function npcapCandidates() {
  return [
    process.env.NPCAP_DLL,
    'C:/Windows/System32/Npcap/wpcap.dll',
    'C:/Program Files/Npcap/wpcap.dll',
    'wpcap.dll',
  ].filter(Boolean);
}

/** Cabeceras de otros protocolos conocidos que no deben retenerse (TLS/SSL, HTTP, SSH). */
function looksNonGameData(data) {
  if (!data || data.length < 3) return false;
  const b0 = data[0], b1 = data[1], b2 = data[2];
  // Registros TLS/SSL: handshake/alert/change_cipher/application_data + versión 3.x
  if ((b0 === 0x14 || b0 === 0x15 || b0 === 0x16 || b0 === 0x17) && b1 === 0x03 && b2 <= 0x04) return true;
  const head = data.subarray(0, Math.min(data.length, 8)).toString('latin1');
  if (/^(GET |POST |PUT |HEAD |DELE|OPTI|PATC|CONN|TRAC|HTTP\/)/.test(head)) return true;
  if (head.startsWith('SSH-')) return true;
  return false;
}

/** Mantiene el orden de los segmentos TCP de un flujo y devuelve los paquetes ya completos. */
class Reassembler {
  constructor() {
    this.buf = EMPTY;
    this.nextSeq = null;
    this.pending = new Map();
    this.pendingSince = null;
  }
  _append(data) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, data]) : data;
    this.nextSeq = (this.nextSeq + data.length) >>> 0;
  }
  feed(seq, data, ts) {
    seq = seq >>> 0;
    if (this.nextSeq === null) this.nextSeq = seq;
    const delta = (seq - this.nextSeq) >>> 0;
    if (delta === 0) {
      this._append(data);
    } else if (delta < 0x80000000) {
      // Segmento adelantado: esperar al hueco (o descartarlo si tarda demasiado / ocupa demasiado).
      if (!this.pending.has(seq)) this.pending.set(seq, data);
      if (this.pendingSince === null) this.pendingSince = ts;
      let held = 0; for (const d of this.pending.values()) held += d.length;
      const waited = this.pendingSince !== null && ts - this.pendingSince > GAP_WAIT_MS;
      if (!waited && held <= MAX_PENDING) return [];
      // Hueco perdido: reiniciar en el segmento retenido más antiguo.
      const first = Math.min(...this.pending.keys());
      this.buf = EMPTY;
      this.nextSeq = first >>> 0;
      this.pendingSince = null;
    } else {
      // Retransmisión: quedarse sólo con los bytes nuevos.
      const skip = (this.nextSeq - seq) >>> 0;
      if (skip >= data.length) return [];
      this._append(data.subarray(skip));
    }
    // Drenar los segmentos retenidos que ya enlazan.
    for (;;) {
      if (this.pending.size === 0) break;
      // Descartar los que quedaron detrás del flujo actual.
      for (const s of [...this.pending.keys()]) {
        if (((s - this.nextSeq) >>> 0) >= 0x80000000) {
          const d = this.pending.get(s); this.pending.delete(s);
          const skip = (this.nextSeq - s) >>> 0;
          if (skip < d.length) this._append(d.subarray(skip));
        }
      }
      let hit = false;
      for (const s of [...this.pending.keys()]) {
        if (((s - this.nextSeq) >>> 0) === 0) {
          const d = this.pending.get(s); this.pending.delete(s); this._append(d); hit = true; break;
        }
      }
      if (!hit) break;
    }
    this.pendingSince = this.pending.size ? (this.pendingSince === null ? ts : this.pendingSince) : null;
    if (this.buf.length === 0) return [];
    const { packets, consumed } = splitPackets(this.buf, 0, false);
    if (consumed > 0) this.buf = this.buf.subarray(consumed);
    if (this.buf.length > 2 * 1024 * 1024) this.buf = EMPTY;
    return packets;
  }
}

class AionCapture extends EventEmitter {
  constructor(opts = {}) {
    super();
    this.running = false;
    this.status = 'stopped';
    this.error = null;
    this.adapters = [];
    this.handles = [];
    this.port = null;
    this.serverIp = null;
    this.flows = new Map();
    this.hits = new Map();
    this.held = new Map();
    this.firstSeen = new Map();
    this.lastSeen = new Map();
    this.skipped = new Set();
    this.lastSigAt = 0;
    this.lastPacketAt = 0;
    this.lastSegmentAt = 0;
    this.stats = { packets: 0, decoded: 0, unknown: 0, inexact: 0, segments: 0, bytes: 0, gaps: 0 };
    this._inexact = new Map();
    this._pollTimer = null;
    this._pruneAt = 0;
    this._opts = opts;
  }

  info() {
    return {
      status: this.status, error: this.error, port: this.port, serverIp: this.serverIp,
      adapters: this.adapters.map((a) => a.desc || a.name), lastPacketAt: this.lastPacketAt,
      packets: this.stats.decoded,
    };
  }

  _setStatus(status, error = null) {
    if (this.status === status && this.error === error) return;
    this.status = status; this.error = error;
    this.emit('status', this.info());
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._setStatus('starting');
    let koffi;
    try { koffi = require('koffi'); } catch (e) { this.running = false; return this._setStatus('error', 'Falta el módulo koffi: ' + e.message); }
    let lib = null; let lastErr = null;
    for (const dll of npcapCandidates()) {
      try { lib = koffi.load(dll); break; } catch (e) { lastErr = e; }
    }
    if (!lib) { this.running = false; return this._setStatus('no-npcap', 'No se encontró Npcap (wpcap.dll). Instálalo desde npcap.com y reinicia la app.'); }
    try {
      this._api = {
        findalldevs: lib.func('int pcap_findalldevs(_Out_ void **alldevs, _Out_ char *errbuf)'),
        freealldevs: lib.func('void pcap_freealldevs(void *alldevs)'),
        openLive: lib.func('void *pcap_open_live(const char *device, int snaplen, int promisc, int to_ms, _Out_ char *errbuf)'),
        setnonblock: lib.func('int pcap_setnonblock(void *p, int nonblock, _Out_ char *errbuf)'),
        compile: lib.func('int pcap_compile(void *p, void *fp, const char *str, int optimize, uint32 netmask)'),
        setfilter: lib.func('int pcap_setfilter(void *p, void *fp)'),
        freecode: lib.func('void pcap_freecode(void *fp)'),
        nextEx: lib.func('int pcap_next_ex(void *p, _Out_ void **hdr, _Out_ void **data)'),
        close: lib.func('void pcap_close(void *p)'),
        datalink: lib.func('int pcap_datalink(void *p)'),
        geterr: lib.func('const char *pcap_geterr(void *p)'),
      };
      this._koffi = koffi;
    } catch (e) { this.running = false; return this._setStatus('error', 'No se pudo preparar Npcap: ' + e.message); }
    this._openAdapters();
    if (!this.handles.length) {
      this.running = false;
      return this._setStatus('no-adapter', 'Npcap no pudo abrir ningún adaptador de red' + (this.error ? ' (' + this.error + ')' : ''));
    }
    this._setStatus('listening');
    const tick = () => {
      if (!this.running) return;
      try { this._poll(); } catch (e) { this.error = e.message; }
      this._pollTimer = setTimeout(tick, 1);
    };
    this._pollTimer = setTimeout(tick, 1);
  }

  stop() {
    this.running = false;
    clearTimeout(this._pollTimer); this._pollTimer = null;
    for (const x of this.handles) { try { this._api.close(x.h); } catch {} }
    this.handles = [];
    this.port = null; this.serverIp = null;
    this.lastSegmentAt = 0; this.lastPacketAt = 0; this.lastSigAt = 0;
    this.flows.clear(); this.hits.clear(); this.held.clear(); this.firstSeen.clear(); this.lastSeen.clear(); this.skipped.clear();
    this.stats = { packets: 0, decoded: 0, unknown: 0, inexact: 0, segments: 0, bytes: 0, gaps: 0 };
    this._setStatus('stopped');
  }

  _openAdapters() {
    const { findalldevs, freealldevs, openLive, compile, setfilter, freecode, setnonblock, datalink } = this._api;
    const koffi = this._koffi;
    const errbuf = Buffer.alloc(256);
    const outPtr = [null];
    if (findalldevs(outPtr, errbuf) !== 0 || !outPtr[0]) { this.error = 'pcap_findalldevs: ' + errbuf.toString('utf8').split('\0')[0]; return; }
    const devs = [];
    let p = outPtr[0];
    let guard = 0;
    while (p && guard++ < 64) {
      const next = koffi.decode(p, 0, 'void *');
      const namePtr = koffi.decode(p, 8, 'void *');
      const descPtr = koffi.decode(p, 16, 'void *');
      const name = namePtr ? koffi.decode(namePtr, 'char', 256).toString('utf8').split('\0')[0] : '';
      const desc = descPtr ? koffi.decode(descPtr, 'char', 256).toString('utf8').split('\0')[0] : '';
      let a = koffi.decode(p, 24, 'void *'); let ip = null; let ag = 0;
      while (a && ag++ < 12) {
        const sa = koffi.decode(a, 8, 'void *');
        if (sa && koffi.decode(sa, 0, 'uint16') === 2) ip = Array.from(koffi.decode(sa, 4, 'uint8', 4)).join('.');
        a = koffi.decode(a, 0, 'void *');
      }
      if (ip && name) devs.push({ name, desc, ip });
      p = next;
    }
    freealldevs(outPtr[0]);
    const filter = 'tcp and not port 443 and not port 80 and not port 1935';
    const errors = [];
    for (const d of devs) {
      const eb = Buffer.alloc(256);
      const h = openLive(d.name, 65535, 0, 1, eb);
      if (!h) { errors.push(`${d.desc}: ${eb.toString('utf8').split('\0')[0]}`); continue; }
      const fp = Buffer.alloc(32);
      const rc = compile(h, fp, filter, 1, 0xffffffff);
      const rc2 = rc === 0 ? setfilter(h, fp) : -1;
      if (rc === 0) freecode(fp);
      if (rc !== 0 || rc2 !== 0) { errors.push(`${d.desc}: filtro BPF`); try { this._api.close(h); } catch {} continue; }
      setnonblock(h, 1, eb);
      this.handles.push({ h, adapter: d, datalink: datalink(h), ip: d.ip });
      this.adapters.push(d);
    }
    if (errors.length) this.error = errors.join('; ');
  }

  _poll() {
    const koffi = this._koffi;
    let gotAny = false;
    for (const x of this.handles) {
      for (let guard = 0; guard < 600; guard++) {
        const hdr = [null]; const data = [null];
        const r = this._api.nextEx(x.h, hdr, data);
        if (r !== 1) break;
        gotAny = true;
        try {
          const caplen = koffi.decode(hdr[0], 8, 'uint32');
          const tsSec = koffi.decode(hdr[0], 0, 'uint32');
          const tsUsec = koffi.decode(hdr[0], 4, 'uint32');
          const raw = Buffer.from(koffi.decode(data[0], 'uint8', caplen));
          this._onFrame(raw, tsSec * 1000 + Math.floor(tsUsec / 1000), x.datalink, x.ip);
        } catch (e) { /* paquete raro: ignorar */ }
      }
    }
    if (gotAny || Date.now() - this._pruneAt >= 5000) this._prune();
  }

  _onFrame(raw, ts, link, localIp) {
    let off = 0;
    if (link === 1) {
      if (raw.length < 14) return;
      let et = raw.readUInt16BE(12);
      off = 14;
      let guard = 0;
      while (et === 0x8100 && guard++ < 2 && raw.length >= off + 4) { et = raw.readUInt16BE(off + 2); off += 4; }
      if (et !== 0x0800) return;
    } else if (link === 0) {
      if (raw.length < 4 || raw.readUInt32LE(0) !== 2) return;
      off = 4;
    } else if (link === 113) { // Linux cooked
      if (raw.length < 16 || raw.readUInt16BE(14) !== 0x0800) return;
      off = 16;
    } else return;
    if (raw.length < off + 20) return;
    const ver = raw[off] >> 4; const ihl = (raw[off] & 15) * 4;
    if (ver !== 4 || raw[off + 9] !== 6 || raw.length < off + ihl + 20) return;
    const totalLen = raw.readUInt16BE(off + 2);
    const t = off + ihl;
    const sport = raw.readUInt16BE(t); const dport = raw.readUInt16BE(t + 2); const seq = raw.readUInt32BE(t + 4);
    const doff = (raw[t + 12] >> 4) * 4;
    const start = t + doff;
    const end = totalLen === 0 ? raw.length : Math.min(raw.length, off + totalLen);
    if (end <= start) return;
    const data = raw.subarray(start, end);
    const src = `${raw[off + 12]}.${raw[off + 13]}.${raw[off + 14]}.${raw[off + 15]}`;
    const dst = `${raw[off + 16]}.${raw[off + 17]}.${raw[off + 18]}.${raw[off + 19]}`;
    this.segment(ts, src, sport, dst, dport, seq, data);
  }

  segment(ts, src, sport, dst, dport, seq, data) {
    if (!data || !data.length) return;
    this.stats.segments++; this.stats.bytes += data.length;
    const key = `${src}:${sport}>${dst}:${dport}`;
    const signed = data.includes(GAME_SIG1) || data.includes(GAME_SIG2);
    const locked = this.port !== null && sport === this.port;
    if (locked) {
      this.lastSegmentAt = ts;
      if (signed) this.lastSigAt = ts;
      this._feed(key, ts, seq, data);
      return;
    }
    // Candidato: retener sólo una cola limitada de flujos recientes que no sean de protocolos
    // conocidos (TLS/HTTP/SSH); el resto se descarta de inmediato y los antiguos caducan.
    if (this.skipped.has(key)) return;
    let arr = this.held.get(key);
    if (!arr) {
      if (!signed && looksNonGameData(data)) { this.skipped.add(key); return; }
      if (this.held.size >= MAX_HELD_FLOWS) {
        let oldestKey = null, oldestAt = Infinity;
        for (const k of this.held.keys()) {
          const at = this.lastSeen.get(k) || this.firstSeen.get(k) || 0;
          if (at < oldestAt) { oldestAt = at; oldestKey = k; }
        }
        if (oldestKey) { this.held.delete(oldestKey); this.firstSeen.delete(oldestKey); this.lastSeen.delete(oldestKey); }
      }
      arr = []; this.held.set(key, arr); this.firstSeen.set(key, ts);
    }
    this.lastSeen.set(key, ts);
    arr.push({ ts, seq, data });
    let bytes = 0; for (const s of arr) bytes += s.data.length;
    while (arr.length && bytes > HOLD_LIMIT) { const rm = arr.shift(); bytes -= rm.data.length; }
    if (this.port !== null && ts - this.firstSeen.get(key) > 10000 && !this.hits.has(`${src}:${sport}`)) {
      this.held.delete(key); this.firstSeen.delete(key); this.lastSeen.delete(key); this.skipped.add(key);
      return;
    }
    if (!signed) return;
    const hk = `${src}:${sport}`;
    const times = (this.hits.get(hk) || []).filter((x) => ts - x <= LOCK_WINDOW_MS);
    times.push(ts); this.hits.set(hk, times);
    if (times.length < LOCK_HITS) return;
    if (this.port !== null && ts - this.lastSigAt < RELOCK_QUIET_MS) return;
    this._lock(src, sport, ts);
  }

  _lock(src, sport, ts) {
    const prev = this.port;
    this.port = sport; this.serverIp = src; this.lastSigAt = ts;
    this.flows.clear();
    // Reproducir lo retenido de este puerto servidor (en orden de llegada).
    const replay = [];
    for (const [key, arr] of this.held) {
      const m = /:(\d+)>/.exec(key);
      if (m && Number(m[1]) === sport) for (const s of arr) replay.push({ key, ...s });
    }
    this.held.clear(); this.hits.clear(); this.firstSeen.clear(); this.lastSeen.clear(); this.skipped.clear();
    replay.sort((a, b) => a.ts - b.ts);
    for (const s of replay) this._feed(s.key, s.ts, s.seq, s.data);
    this.emit('lock', { port: sport, serverIp: src, previousPort: prev, replayed: replay.length });
  }

  _feed(key, ts, seq, data) {
    let flow = this.flows.get(key);
    if (!flow) { flow = new Reassembler(); this.flows.set(key, flow); }
    const packets = flow.feed(seq, data, ts);
    for (const pkt of packets) {
      this.stats.packets++;
      if (this.listenerCount('rawpacket')) this.emit('rawpacket', { at: ts, opcode: pkt.opcode, body: pkt.body });
      const dec = decodePacket(pkt.opcode, pkt.body);
      if (!dec) { this.stats.unknown++; continue; }
      if (!dec.exact || !dec.data) {
        this.stats.inexact++;
        const hex = '0x' + pkt.opcode.toString(16).padStart(4, '0');
        this._inexact.set(hex + ' ' + dec.name, (this._inexact.get(hex + ' ' + dec.name) || 0) + 1);
        continue;
      }
      this.stats.decoded++; this.lastPacketAt = ts;
      this.emit('packet', { at: ts, opcode: pkt.opcode, name: dec.name, data: dec.data });
    }
  }

  _prune() {
    const now = Date.now();
    if (now - this._pruneAt < 5000) return;
    this._pruneAt = now;
    // Los flujos candidatos caducan si dejan de recibir tráfico (también antes de bloquear el juego),
    // de modo que el tráfico ajeno no se acumula en memoria.
    for (const key of this.held.keys()) {
      const last = this.lastSeen.get(key) || this.firstSeen.get(key) || 0;
      if (!last || now - last > HELD_FLOW_TTL_MS) {
        this.held.delete(key); this.firstSeen.delete(key); this.lastSeen.delete(key);
      }
    }
    if (this.skipped.size > 512) this.skipped.clear();
    if (this.port !== null) {
      for (const [hk, times] of this.hits) if (!times.some((x) => now - x < 10000)) this.hits.delete(hk);
    }
    for (const [key, flow] of this.flows) {
      if (flow.buf.length === 0 && flow.pending.size === 0 && this.lastPacketAt && now - this.lastPacketAt > 30000) this.flows.delete(key);
    }
  }

  /** Última señal de vida del flujo del juego (segmento o paquete decodificado). */
  lastActivityAt() { return Math.max(this.lastSegmentAt || 0, this.lastPacketAt || 0); }

  /** Diagnóstico: opcodes que no cuadraron con su lector. */
  debugStats() { return { ...this.stats, inexact: Object.fromEntries(this._inexact) }; }
}

module.exports = { AionCapture, Reassembler };
