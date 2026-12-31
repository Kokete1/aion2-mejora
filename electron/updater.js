'use strict';
/**
 * Autoactualización propia (sin electron-updater):
 *  - consulta la última release pública de GitHub (Kokete1/aion2-mejora),
 *  - compara la versión con app.getVersion(),
 *  - descarga el instalador con progreso y comprueba su SHA-256,
 *  - lo ejecuta en modo silencioso (/S --updated --force-run) y la app se cierra para actualizarse.
 * Los helpers puros (compareVersions, pickReleaseInfo, …) se exportan para las pruebas.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { Transform, pipeline } = require('stream');
const { EventEmitter } = require('events');

const REPO = { owner: 'Kokete1', name: 'aion2-mejora' };
const CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000; // comprobación automática cada 4 h
const FIRST_CHECK_DELAY_MS = 6000;          // primera comprobación tras arrancar
const MAX_REDIRECTS = 6;

function normalizeVersion(v) {
  const m = /^v?(\d+(?:\.\d+){0,2})(?:[-+].*)?$/i.exec(String(v == null ? '' : v).trim());
  return m ? m[1] : null;
}
function compareVersions(a, b) {
  const A = String(normalizeVersion(a) || '0').split('.').map(Number);
  const B = String(normalizeVersion(b) || '0').split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const x = A[i] || 0, y = B[i] || 0;
    if (x !== y) return x > y ? 1 : -1;
  }
  return 0;
}
function parseLatestJson(text) {
  try {
    const j = JSON.parse(String(text || ''));
    if (!j || !j.version) return null;
    return {
      version: String(j.version).replace(/^v/i, ''),
      installer: j.installer && j.installer.name ? { name: String(j.installer.name), size: Number(j.installer.size) || 0, sha256: String(j.installer.sha256 || '').toLowerCase() } : null,
      notes: typeof j.notes === 'string' ? j.notes : '',
      publishedAt: j.publishedAt || null,
    };
  } catch { return null; }
}
function digestSha(asset) {
  const d = asset && asset.digest ? String(asset.digest) : '';
  const m = /^sha256:([a-f0-9]{64})$/i.exec(d);
  return m ? m[1].toLowerCase() : '';
}
function isInstallerAsset(a) {
  return !!(a && /^Aion2-(?:Mejora|Planner)-Setup-.*\.exe$/i.test(String(a.name || '')) && !/\.(blockmap|yml|yaml)$/i.test(String(a.name || '')));
}
/** A partir del JSON de la release de GitHub (+ latest.json opcional) devuelve la información a instalar. */
function pickReleaseInfo(release, latestJson) {
  if (!release || typeof release !== 'object') return null;
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const installerAsset = assets.find(isInstallerAsset) || null;
  const lj = latestJson || null;
  const tagVersion = normalizeVersion(release.tag_name || release.name || '');
  const assetVersion = installerAsset ? normalizeVersion((/Setup-(.+)\.exe$/i.exec(installerAsset.name) || [])[1]) : null;
  const version = normalizeVersion((lj && lj.version) || tagVersion || assetVersion);
  if (!version) return null;
  const wantedName = lj && lj.installer && lj.installer.name;
  const chosen = (wantedName && assets.find(a => a.name === wantedName)) || installerAsset;
  if (!chosen || !chosen.browser_download_url) return null;
  const sha256 = (lj && lj.installer && lj.installer.sha256 && wantedName === chosen.name ? String(lj.installer.sha256).toLowerCase() : '') || digestSha(chosen) || '';
  const size = Number((lj && lj.installer && lj.installer.size) || chosen.size) || 0;
  return {
    version,
    tag: release.tag_name || ('v' + version),
    name: release.name || ('Aion 2 Planner v' + version),
    notes: normalizeNotes((lj && lj.notes) || release.body || ''),
    publishedAt: release.published_at || (lj && lj.publishedAt) || null,
    pageUrl: release.html_url || `https://github.com/${REPO.owner}/${REPO.name}/releases/latest`,
    installer: { name: String(chosen.name), url: String(chosen.browser_download_url), size, sha256 },
  };
}
function normalizeNotes(notes) {
  // Notas de la release: quitar encabezados y markdown pesado para mostrar en la tarjeta.
  return String(notes || '').replace(/\r/g, '').split('\n')
    .map(l => l.trim())
    .filter(l => l && !/^#+\s/.test(l))
    .map(l => l.replace(/^[-*•]\s*/, '').replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'))
    .filter(Boolean)
    .join('\n').trim();
}

/** GET https con redirecciones. Devuelve el IncomingMessage (stream) para leer el cuerpo. */
function request(url, { headers = {}, timeoutMs = 20000, redirects = 0 } = {}) {
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch { return reject(new Error('URL no válida')); }
    if (u.protocol !== 'https:') return reject(new Error('Solo se admite https'));
    const req = https.get(u, { headers: { 'User-Agent': 'Aion2-Planner', ...headers } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        if (redirects >= MAX_REDIRECTS) return reject(new Error('Demasiadas redirecciones'));
        let next;
        try { next = new URL(res.headers.location, u).toString(); } catch { return reject(new Error('Redirección no válida')); }
        return request(next, { headers, timeoutMs, redirects: redirects + 1 }).then(resolve, reject);
      }
      resolve(res);
    });
    req.setTimeout(timeoutMs, () => req.destroy(new Error('Tiempo de espera agotado')));
    req.on('error', reject);
  });
}
async function readBody(res) {
  const chunks = [];
  for await (const c of res) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8');
}
async function fetchText(url, headers = {}, timeoutMs = 20000) {
  const res = await request(url, { headers, timeoutMs });
  const text = await readBody(res);
  return { status: res.statusCode, headers: res.headers, text };
}

function createUpdater(opts = {}) {
  const app = opts.app;
  const emitter = opts.emitter || new EventEmitter();
  const repo = opts.repo || REPO;
  const apiBase = opts.apiBase || `https://api.github.com/repos/${repo.owner}/${repo.name}`;
  const currentVersion = normalizeVersion(opts.currentVersion || app.getVersion()) || String(app.getVersion() || '0.0.0');
  const isDev = opts.isDev != null ? !!opts.isDev : !app.isPackaged;
  const force = !!opts.force;
  const canUpdate = !isDev || force;
  const downloadDir = opts.downloadDir || path.join(app.getPath('temp'), 'aion2-planner-update');
  const fetchTextImpl = opts.fetchText || fetchText;
  const requestImpl = opts.request || request;
  const spawnImpl = opts.spawn || spawn;
  const firstDelayMs = opts.firstDelayMs != null ? opts.firstDelayMs : FIRST_CHECK_DELAY_MS;
  const intervalMs = opts.intervalMs != null ? opts.intervalMs : CHECK_INTERVAL_MS;

  let state = {
    status: canUpdate ? 'idle' : 'dev', currentVersion, latest: null, progress: null, error: null,
    lastCheckedAt: null, downloadedAt: null, canUpdate, isDev,
  };
  let checking = null, downloading = null, installerPath = null;
  let firstTimer = null, intervalTimer = null;

  const snapshot = () => JSON.parse(JSON.stringify(state));
  function setState(patch) { state = { ...state, ...patch }; try { emitter.emit('state', snapshot()); } catch {} }
  function emit() { try { emitter.emit('state', snapshot()); } catch {} }

  function cleanupOldDownloads() {
    try {
      fs.mkdirSync(downloadDir, { recursive: true });
      const keep = state.latest && state.latest.installer ? state.latest.installer.name : null;
      for (const name of fs.readdirSync(downloadDir)) {
        if (keep && name === keep) continue;
        if (/\.(exe|part)$/i.test(name)) { try { fs.rmSync(path.join(downloadDir, name), { force: true }); } catch {} }
      }
    } catch {}
  }

  async function check({ manual = false } = {}) {
    if (!canUpdate) { if (manual) setState({ status: 'dev', error: null }); return snapshot(); }
    if (checking) return checking;
    if (state.status === 'downloading' || state.status === 'installing') return snapshot();
    if (state.status === 'ready' && state.latest) return snapshot();
    setState({ status: 'checking', error: null });
    checking = (async () => {
      try {
        const res = await fetchTextImpl(`${apiBase}/releases/latest`, { Accept: 'application/vnd.github+json' }, 15000);
        if (res.status === 404) {
          setState({ status: 'up-to-date', latest: null, lastCheckedAt: Date.now(), error: null });
          return snapshot();
        }
        if (res.status === 403) throw new Error('GitHub ha limitado las consultas temporalmente; inténtalo más tarde');
        if (res.status !== 200) throw new Error('GitHub respondió ' + res.status);
        let release;
        try { release = JSON.parse(res.text); } catch { throw new Error('Respuesta de GitHub no válida'); }
        let lj = null;
        const ljAsset = (release.assets || []).find(a => /^latest\.json$/i.test(a.name || ''));
        if (ljAsset && ljAsset.browser_download_url) {
          try { const r2 = await fetchTextImpl(ljAsset.browser_download_url, {}, 10000); if (r2.status === 200) lj = parseLatestJson(r2.text); } catch {}
        }
        const info = pickReleaseInfo(release, lj);
        if (!info) throw new Error('La última publicación no tiene instalador');
        const newer = compareVersions(info.version, currentVersion) > 0;
        setState({
          status: newer ? 'available' : 'up-to-date', latest: newer ? info : null,
          lastCheckedAt: Date.now(), error: null, progress: null,
        });
        cleanupOldDownloads();
        return snapshot();
      } catch (e) {
        setState({ status: 'error', error: (e && e.message) || 'No se pudo comprobar la actualización', lastCheckedAt: Date.now() });
        return snapshot();
      } finally { checking = null; }
    })();
    return checking;
  }

  async function download() {
    if (!canUpdate) return snapshot();
    if (state.status === 'downloading') return downloading;
    if (state.status === 'ready' && installerPath && fs.existsSync(installerPath)) return snapshot();
    if (!state.latest) {
      await check({ manual: true });
      if (!state.latest) return snapshot();
    }
    const info = state.latest, asset = info.installer;
    fs.mkdirSync(downloadDir, { recursive: true });
    const target = path.join(downloadDir, path.basename(asset.name));
    const part = target + '.part';
    try { fs.rmSync(part, { force: true }); } catch {}
    installerPath = null;
    setState({ status: 'downloading', error: null, progress: { received: 0, total: Number(asset.size) || 0, pct: 0, bps: 0 } });
    downloading = (async () => {
      try {
        const res = await requestImpl(asset.url, { headers: { Accept: 'application/octet-stream' }, timeoutMs: 60000 });
        if (res.statusCode !== 200) {
          try { res.resume(); } catch {}
          throw new Error('No se pudo descargar el instalador (HTTP ' + res.statusCode + ')');
        }
        const total = Number(res.headers && res.headers['content-length']) || Number(asset.size) || 0;
        const hash = crypto.createHash('sha256');
        let received = 0, lastEmit = 0, lastT = Date.now(), lastBytes = 0, bps = 0;
        const meter = new Transform({
          transform(chunk, _enc, cb) {
            received += chunk.length;
            hash.update(chunk);
            const now = Date.now();
            if (now - lastEmit >= 250) {
              const dt = Math.max(1, now - lastT) / 1000;
              bps = Math.round((received - lastBytes) / dt);
              lastT = now; lastBytes = received; lastEmit = now;
              setState({ progress: { received, total: total || received, pct: total ? Math.min(100, Math.round(received / total * 1000) / 10) : null, bps } });
            }
            cb(null, chunk);
          },
        });
        await new Promise((resolve, reject) => {
          pipeline(res, meter, fs.createWriteStream(part), (err) => err ? reject(err) : resolve());
        });
        const sha256 = hash.digest('hex');
        const expected = String(asset.sha256 || '').toLowerCase();
        if (expected && sha256 !== expected) throw new Error('El archivo descargado no coincide con el SHA-256 publicado');
        if (asset.size && received !== Number(asset.size)) throw new Error('El tamaño descargado no coincide con el publicado');
        try { fs.rmSync(target, { force: true }); } catch {}
        fs.renameSync(part, target);
        installerPath = target;
        setState({ status: 'ready', downloadedAt: Date.now(), progress: { received, total: total || received, pct: 100, bps: 0 }, error: null });
      } catch (e) {
        try { fs.rmSync(part, { force: true }); } catch {}
        setState({ status: 'error', error: (e && e.message) || 'No se pudo descargar la actualización', progress: null });
      } finally { downloading = null; }
      return snapshot();
    })();
    return downloading;
  }

  function install() {
    if (!canUpdate) return snapshot();
    if (state.status !== 'ready' || !installerPath || !fs.existsSync(installerPath)) {
      setState({ status: state.latest ? 'available' : 'idle', error: 'La actualización aún no está descargada' });
      return snapshot();
    }
    setState({ status: 'installing', error: null });
    try {
      const args = ['/S', '--updated', '--force-run'];
      if (opts.installArgs) args.splice(0, args.length, ...opts.installArgs);
      const child = spawnImpl(installerPath, args, { detached: true, stdio: 'ignore', windowsHide: true });
      if (child && typeof child.on === 'function') child.on('error', (e) => setState({ status: 'error', error: 'No se pudo iniciar el instalador: ' + e.message }));
      if (child && typeof child.unref === 'function') child.unref();
      if (typeof opts.onBeforeQuit === 'function') opts.onBeforeQuit();
    } catch (e) {
      setState({ status: 'error', error: 'No se pudo iniciar el instalador: ' + e.message });
    }
    return snapshot();
  }

  function startAuto() {
    if (!canUpdate) return;
    stopAuto();
    firstTimer = setTimeout(() => { check().catch(() => {}); }, Math.max(500, firstDelayMs));
    intervalTimer = setInterval(() => { check().catch(() => {}); }, Math.max(60000, intervalMs));
    try { if (firstTimer.unref) firstTimer.unref(); if (intervalTimer.unref) intervalTimer.unref(); } catch {}
  }
  function stopAuto() {
    try { if (firstTimer) clearTimeout(firstTimer); if (intervalTimer) clearInterval(intervalTimer); } catch {}
    firstTimer = null; intervalTimer = null;
  }

  return {
    on: (ev, cb) => { emitter.on(ev, cb); return () => emitter.off(ev, cb); },
    getState: snapshot, check, download, install, startAuto, stopAuto,
  };
}

module.exports = { REPO, createUpdater, normalizeVersion, compareVersions, pickReleaseInfo, parseLatestJson, isInstallerAsset, digestSha, normalizeNotes };
