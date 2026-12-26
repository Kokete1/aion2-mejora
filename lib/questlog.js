'use strict';
/**
 * Datos locales de Questlog — DESACTIVADOS en la v1.5.0.
 *
 * La app ya no lee archivos del programa Questlog: los personajes se construyen con la
 * API oficial de NC, el estado en vivo sale de la captura propia (Npcap) y los catálogos
 * van incluidos en data/. Se conservan las constantes y funciones con valores vacíos
 * para que el resto de módulos (plan, sistemas, contenido, farm) funcionen sin cambios.
 */
const ODYLE_ITEMS = {
  610610013: { name: 'Odyle', tier: 1, priceKey: 610610013 },
  610610014: { name: 'Odyle de alta pureza', tier: 2, priceKey: 610610014 },
  610610015: { name: 'Odyle puro', tier: 3, priceKey: 610610015 },
  610610016: { name: 'Odyle radiante', tier: 4, priceKey: 610610016 },
};

const CURRENCY_NAMES = {
  930100031: { name: 'Kinah', short: 'Kinah', key: true },
  930100001: { name: 'Kinah vinculado', short: 'Kinah vinc.', key: true },
  930100023: { name: 'Piedra de mejora', short: 'P. mejora', key: true },
  930100003: { name: 'Puntos de abismo', short: 'P. abismo' },
  512000014: { name: 'Energía Odyle', short: 'Energía Odyle' },
};

const CHECKLIST_LABELS = {};

function loadCharacters() { return []; }
function loadCurrencies() { return {}; }
function getCurrencies() { return []; }
function currencyCount() { return null; }
function loadTickets() { return { characters: {} }; }
function getInventory() { return new Map(); }
function clearTicketsCache() {}
function loadChecklist() { return []; }
function loadLootSessions() { return []; }
function lootBaseline() { return { sessions: 0, hours: 0, totals: {}, perHour: {} }; }
function loadRuns() { return []; }
function detectDifficulty() { return null; }
function runClearMs() { return null; }
function median() { return null; }
function getRunStats() { return []; }
function getActivitySummary() { return { totalRuns: 0, lastRunAt: 0 }; }
function clearCaches() {}

module.exports = {
  CURRENCY_NAMES, ODYLE_ITEMS, CHECKLIST_LABELS,
  loadCharacters, loadCurrencies, getCurrencies, currencyCount, getInventory, clearTicketsCache,
  loadChecklist, loadLootSessions, lootBaseline,
  loadRuns, detectDifficulty, runClearMs, median, getRunStats, getActivitySummary, clearCaches,
};
