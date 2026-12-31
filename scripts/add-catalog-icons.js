'use strict';
// Añade el nombre de fichero del icono (campo `ic`, p. ej. "Icon_WingA_011.png") a los catálogos
// compactos de alas y mascotas a partir de los catálogos crudos de Questlog ya descargados en
// .cache/catalogs-raw. El frontend lo convierte en URL de PlayNC CDN.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const ROOT = path.join(__dirname, '..');
function iconFile(p) {
  const s = String(p || ''); if (!s) return null;
  const tail = s.split('/').pop().split('.')[0];
  return tail ? tail + '.png' : null;
}
function readRaw(name) { return JSON.parse(fs.readFileSync(path.join(ROOT, '.cache/catalogs-raw', name), 'utf8')); }
function readGz(file) { return JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString('utf8')); }
function writeGz(file, data) { fs.writeFileSync(file, zlib.gzipSync(Buffer.from(JSON.stringify(data)))); }
const rawWings = readRaw('wings.json');
const rawPets = readRaw('pets.json');
const rawEquipment = readRaw('equipmentItems.json');
const wingIcons = new Map(rawWings.map(w => [String(w.id), iconFile(w.icon)]));
const petIcons = new Map(rawPets.map(p => [String(p.id), iconFile(p.icon)]));
const equipmentIcons = new Map(rawEquipment.map(it => [String(it.id), iconFile(it.icon)]));
for (const dir of ['data/catalogs', 'build/data-clean/catalogs']) {
  const ef = path.join(ROOT, dir, 'equipment.json.gz');
  if (fs.existsSync(ef)) {
    const eq = readGz(ef);
    let n = 0; for (const [id, it] of Object.entries(eq)) { const ic = equipmentIcons.get(String(id)); if (ic && it) { it.ic = ic; n++; } }
    writeGz(ef, eq); console.log(dir, 'equipment con icono:', n, '/', Object.keys(eq).length);
  }
  const wf = path.join(ROOT, dir, 'wings.json.gz');
  const pf = path.join(ROOT, dir, 'pets.json.gz');
  if (fs.existsSync(wf)) {
    const wings = readGz(wf);
    let n = 0; for (const w of wings) { const ic = wingIcons.get(String(w.id)); if (ic) { w.ic = ic; n++; } }
    writeGz(wf, wings); console.log(dir, 'wings con icono:', n, '/', wings.length);
  }
  if (fs.existsSync(pf)) {
    const pets = readGz(pf);
    let n = 0; for (const p of pets) { const ic = petIcons.get(String(p.id)); if (ic) { p.ic = ic; n++; } }
    writeGz(pf, pets); console.log(dir, 'pets con icono:', n, '/', pets.length);
  }
}
