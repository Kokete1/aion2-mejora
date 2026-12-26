'use strict';
/**
 * Genera data/seed.json con los personajes locales de Questlog (servidor 1304)
 * usando el mismo constructor que la app (lib/builder.js): equipo, costes con materiales,
 * Daevanion, títulos, alas, Genus, mascotas, PvP, etc.
 * Uso: npm run build-seed [-- --only=Nombre]
 */
const fs = require('fs');
const path = require('path');
const { DATA_DIR, readJson, writeJson, ensureDir } = require('../lib/util');
const ql = require('../lib/questlog');
const builder = require('../lib/builder');
const market = require('../lib/market');
const nc = require('../lib/nc');
const costs = require('../lib/costs');

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [m[1], m[2] ?? true] : [a, true];
}));
const only = args.only ? String(args.only).toLowerCase() : null;
const TARGET_SERVER = 1304;

(async () => {
  ensureDir(DATA_DIR);
  const seedPath = path.join(DATA_DIR, 'seed.json');
  const prevSeed = fs.existsSync(seedPath) ? readJson(seedPath) : { characters: {} };
  const chars = ql.loadCharacters().filter(c => Number(c.serverId) === TARGET_SERVER);
  const seed = {
    generatedAt: Date.now(),
    serverId: TARGET_SERVER,
    cpModel: {
      source: 'Atool (tabla de eficiencia por stat) + Questlog (catálogos de costes y sistemas)',
      formula: 'E_current = E_300k * (CP / 300000)^k; CP_delta = Σ E_current * Δstat',
      disclaimer: 'NC no publica la fórmula oficial de CP. Los valores son estimaciones; los stats sin peso público usan pesos aproximados marcados como estimados.',
    },
    characters: { ...(prevSeed.characters || {}) },
  };

  for (const c of chars) {
    if (only && c.name.toLowerCase() !== only && c.key.toLowerCase() !== only) continue;
    console.log(`\n=== ${c.key} (${c.name}) ===`);
    try {
      const built = await builder.buildCharacter({
        key: c.key, name: c.name, serverId: c.serverId, region: 'eu', mode: 'local',
        onProgress: (p) => { if (p.message && p.stage !== 'gear') console.log('  ', p.message); },
      });
      seed.characters[c.key] = built;
      writeJson(seedPath, { ...seed, generatedAt: Date.now() });
      costs.flush(); nc.memItemCache.save();
      const steps = built.gear.flatMap(g => g.steps || []);
      console.log(`  ✓ ${built.name}: CP ${built.combatPower} · IL ${built.itemLevel} · ${built.gear.length} piezas · ${steps.length} pasos (${steps.filter(s => s.cost?.supported).length} con coste)`);
    } catch (e) {
      console.error('✗ Error con', c.key, e.stack || e.message);
    }
  }

  try {
    const listings = await market.getListings(TARGET_SERVER, { force: true });
    seed.prices = { ...listings, capturedAt: Date.now() };
    console.log('\nPrecios mercado:', Object.values(listings.items).map(x => `${x.name} ${x.price}`).join(' | '), '· items:', Object.keys(listings.all || {}).length);
  } catch (e) {
    console.warn('No se pudieron obtener precios:', e.message);
    if (prevSeed.prices) seed.prices = prevSeed.prices;
  }
  try { seed.exchange = { ...(await market.getExchangeRates(TARGET_SERVER, { force: true })), capturedAt: Date.now() }; } catch (e) { console.warn('Tipo de cambio:', e.message); }
  try { seed.lootBaseline = ql.lootBaseline(TARGET_SERVER); } catch {}
  seed.generatedAt = Date.now();
  writeJson(seedPath, seed);
  costs.flush(); nc.memItemCache.save();
  console.log('\nSeed escrito en', seedPath, `(${(fs.statSync(seedPath).size / 1024).toFixed(1)} KB)`);
})().catch(e => { console.error(e); process.exit(1); });
