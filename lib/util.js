'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
// Directorios de datos:
// - En desarrollo: ROOT/data y ROOT/.cache (como siempre).
// - En la app instalada, electron/main.js define AION2_DATA_DIR y AION2_CACHE_DIR dentro de
//   %APPDATA% (la carpeta de instalación es de sólo lectura) y AION2_BUNDLED_DATA_DIR con la
//   plantilla limpia que se copia la primera vez (catálogos, seed sin personajes, etc.).
const BUNDLED_DATA_DIR = process.env.AION2_BUNDLED_DATA_DIR || path.join(ROOT, 'data');
const DATA_DIR = process.env.AION2_DATA_DIR || BUNDLED_DATA_DIR;
const CACHE_DIR = process.env.AION2_CACHE_DIR || path.join(ROOT, '.cache');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (fallback !== undefined) return fallback;
    throw e;
  }
}

function writeJson(file, data) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(data));
}

function cacheGet(name) {
  try {
    const f = path.join(CACHE_DIR, name + '.json');
    if (!fs.existsSync(f)) return null;
    const obj = readJson(f);
    if (obj.expiresAt && Date.now() > obj.expiresAt) return null;
    return obj.data;
  } catch { return null; }
}

function cachePeek(name) {
  try {
    const f = path.join(CACHE_DIR, name + '.json');
    if (!fs.existsSync(f)) return null;
    return readJson(f);
  } catch { return null; }
}

function cacheSet(name, data, ttlMs) {
  ensureDir(CACHE_DIR);
  writeJson(path.join(CACHE_DIR, name + '.json'), {
    savedAt: Date.now(),
    expiresAt: ttlMs ? Date.now() + ttlMs : null,
    data,
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

function round(n, decimals = 0) {
  if (n === null || n === undefined || Number.isNaN(n)) return null;
  const p = Math.pow(10, decimals);
  return Math.round(n * p) / p;
}

function fmtInt(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return Math.round(n).toLocaleString('es-ES');
}

// Simple token-bucket / serialized rate limiter per host.
const hostChains = new Map();
function rateLimited(host, minIntervalMs, fn) {
  const prev = hostChains.get(host) || Promise.resolve();
  let release;
  const gate = new Promise(r => { release = r; });
  hostChains.set(host, prev.then(() => gate));
  return prev.then(async () => {
    try {
      return await fn();
    } finally {
      await sleep(minIntervalMs);
      release();
    }
  });
}

async function fetchJson(url, opts = {}, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...opts,
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        ...(opts.headers || {}),
      },
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, ok: res.ok, text, json, headers: res.headers };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  ROOT, BUNDLED_DATA_DIR, DATA_DIR, CACHE_DIR,
  ensureDir, readJson, writeJson, cacheGet, cachePeek, cacheSet,
  sleep, clamp, round, fmtInt, rateLimited, fetchJson,
};
