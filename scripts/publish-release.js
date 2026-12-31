'use strict';
/**
 * Publica una release en GitHub con el instalador y latest.json (para la autoactualización).
 * Uso:  npm run dist   (genera dist/Aion2-Mejora-Setup-<versión>.exe)
 *       npm run release
 * Token: variable GITHUB_TOKEN / GH_TOKEN o el guardado por GitHub Desktop / git credential manager.
 * Notas de la release: sección "## Novedades v<versión>" del README (o --notes "texto").
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const version = String(pkg.version);
const tag = 'v' + version;
const owner = 'Kokete1', repo = 'aion2-mejora';
const installerName = `Aion2-Mejora-Setup-${version}.exe`;
const installerPath = path.join(ROOT, 'dist', installerName);
const distDir = path.join(ROOT, 'dist');

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? (process.argv[i + 1] || '') : null;
}
function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN.trim();
  const candidates = [process.env.GIT_EXE, 'git', 'C:/Users/koket/AppData/Local/GitHubDesktop/app-3.6.10/resources/app/git/cmd/git.exe'].filter(Boolean);
  for (const bin of candidates) {
    try {
      const r = spawnSync(bin, ['credential', 'fill'], { input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8', timeout: 15000 });
      const m = /password=(.*)/.exec(String(r.stdout || ''));
      if (m && m[1].trim()) return m[1].trim();
    } catch {}
  }
  return null;
}
function readmeNotes() {
  try {
    const md = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
    const start = md.search(new RegExp('^## Novedades v' + version.replace(/\./g, '\\.') + '\\b', 'm'));
    if (start < 0) return '';
    const rest = md.slice(start);
    const next = rest.slice(1).search(/^## Novedades v/m);
    return (next > 0 ? rest.slice(0, next + 1) : rest).trim();
  } catch { return ''; }
}
function sha256File(file) {
  return new Promise((resolve, reject) => {
    const h = crypto.createHash('sha256');
    const s = fs.createReadStream(file);
    s.on('data', (c) => h.update(c));
    s.on('end', () => resolve(h.digest('hex')));
    s.on('error', reject);
  });
}
function api(method, urlPath, body, token, { timeoutMs = 30000 } = {}) {
  return new Promise((resolve, reject) => {
    const data = body == null ? null : Buffer.from(JSON.stringify(body));
    const u = new URL(urlPath.startsWith('http') ? urlPath : 'https://api.github.com' + urlPath);
    const req = https.request(u, {
      method,
      headers: {
        Authorization: 'Bearer ' + token, 'User-Agent': 'Aion2-Planner-Release', Accept: 'application/vnd.github+json',
        ...(data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}),
      },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null; try { json = text ? JSON.parse(text) : null; } catch {}
        resolve({ status: res.statusCode, json, text });
      });
    });
    req.setTimeout(timeoutMs, () => req.destroy(new Error('Tiempo de espera agotado')));
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}
function uploadAsset(uploadUrlBase, filePath, name, token) {
  return new Promise((resolve, reject) => {
    const stat = fs.statSync(filePath);
    const u = new URL(`${uploadUrlBase}?name=${encodeURIComponent(name)}`);
    const req = https.request(u, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token, 'User-Agent': 'Aion2-Planner-Release', Accept: 'application/vnd.github+json',
        'Content-Type': 'application/octet-stream', 'Content-Length': stat.size,
      },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null; try { json = text ? JSON.parse(text) : null; } catch {}
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(json || {});
        else reject(new Error(`Subida de ${name} falló (HTTP ${res.statusCode}): ${(json && json.message) || text.slice(0, 200)}`));
      });
    });
    req.on('error', reject);
    const s = fs.createReadStream(filePath);
    s.on('error', reject);
    s.pipe(req);
  });
}

(async () => {
  if (!fs.existsSync(installerPath)) {
    console.error(`No existe ${path.relative(ROOT, installerPath)}. Ejecuta antes: npm run dist`);
    process.exit(1);
  }
  const token = getToken();
  if (!token) { console.error('Falta token de GitHub (GITHUB_TOKEN/GH_TOKEN o git credential manager).'); process.exit(1); }
  const dry = process.argv.includes('--dry-run');
  const notes = arg('--notes') || readmeNotes() || `Aion 2 Planner v${version}`;
  const size = fs.statSync(installerPath).size;
  const sha256 = await sha256File(installerPath);
  const latest = { version, tag, name: `Aion 2 Planner v${version}`, publishedAt: new Date().toISOString(), notes, installer: { name: installerName, size, sha256 } };
  const latestPath = path.join(distDir, 'latest.json');
  fs.writeFileSync(latestPath, JSON.stringify(latest, null, 2));
  console.log(`Instalador: ${installerName} · ${(size / 1048576).toFixed(1)} MB · sha256 ${sha256.slice(0, 16)}…`);
  if (dry) { console.log('Dry-run: latest.json escrito en dist, sin publicar.'); return; }

  // 1) Crear la release (o reutilizarla si ya existe)
  let rel = await api('POST', `/repos/${owner}/${repo}/releases`, { tag_name: tag, name: latest.name, body: notes, draft: false, prerelease: false }, token);
  if (rel.status === 422) {
    rel = await api('GET', `/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(tag)}`, null, token);
  }
  if (!rel.json || !rel.json.id) { console.error('No se pudo crear/obtener la release:', rel.status, rel.text.slice(0, 300)); process.exit(1); }
  const release = rel.json;
  console.log('Release:', release.html_url || `${tag} (id ${release.id})`);
  const uploadBase = (release.upload_url || '').replace(/\{.*$/, '');

  // 2) Subir instalador y latest.json (reemplazando si ya existían)
  const existing = release.assets || [];
  for (const name of [installerName, 'latest.json']) {
    const old = existing.find(a => a.name === name);
    if (old) {
      const del = await api('DELETE', `/repos/${owner}/${repo}/releases/assets/${old.id}`, null, token);
      console.log('  · eliminado asset previo', name, '→', del.status);
      if (name === installerName) { console.log('  (subiendo el instalador nuevo…)'); }
    }
  }
  const t0 = Date.now();
  const up1 = await uploadAsset(uploadBase, installerPath, installerName, token);
  console.log(`  ✓ ${installerName} subido (${(size / 1048576).toFixed(1)} MB en ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  const up2 = await uploadAsset(uploadBase, latestPath, 'latest.json', token);
  console.log('  ✓ latest.json subido');

  // 3) Comprobar
  const check = await api('GET', `/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(tag)}`, null, token);
  const assets = (check.json && check.json.assets || []).map(a => `${a.name} (${(a.size / 1048576).toFixed(1)} MB)`);
  console.log('Publicado:', (check.json && check.json.html_url) || release.html_url);
  console.log('Assets:', assets.join(' · '));
  console.log('La app instalada (v' + version + ') avisará en cuanto exista una versión mayor en GitHub Releases.');
})().catch((e) => { console.error('Error publicando la release:', e.message); process.exit(1); });
