'use strict';
/**
 * Requisitos de entrada de la Temporada 2 (16 dic 2026).
 * NC cambió el requisito de Expedición/Trascendencia/Santuario de nivel de objeto a
 * Poder de Combate (CP). Tabla oficial del parche del 16-dic-2026:
 *  - Expediciones (Exploración/Normal/Hard) y Trascendencia (Fase 1/2 de Deus y Arkanis;
 *    Fases 1-3 del Templo Divino de Vida Hundido).
 *  - Ludra (Santuario): NC no publicó el CP; se usan referencias de jugadores (~180k
 *    Normal, ~235k Hard) marcadas como estimadas.
 *  - Contenido futuro incluido como referencia (no se muestra hasta su salida).
 */

const S2_CP_GATES = {
  'Krao Cave': { Exploration: 0, Normal: 40000, Hard: 120000 },
  'Urugugu Canyon': { Exploration: 0, Normal: 60000, Hard: 120000 },
  'Fire Temple': { Exploration: 0, Normal: 80000, Hard: 120000 },
  'Draupnir': { Exploration: 40000, Normal: 40000, Hard: 120000 },
  'Vakron Sky Island': { Exploration: 60000, Normal: 60000, Hard: 120000 },
  'Ferocious Horn Den': { Exploration: 80000, Normal: 80000, Hard: 120000 },
  'Cradle of Nihility': { Exploration: 180000, Normal: 180000, Hard: 220000 },
  'Dying Dramata\'s Nest': { Normal: 180000, Hard: 220000 },
  'Hall of Illusion': { Normal: 200000, Hard: 220000 },
  'Azure Breath Island': { Normal: 200000, Hard: 220000 },
  'Chalice of Muspel': { Easy: 280000, Normal: 320000, Hard: 360000, estimated: true },
  'Deus Research Base': { 1: 60000, 2: 100000 },
  'Shattered Arkanis': { 1: 60000, 2: 100000 },
  'Submerged Life Temple': { 1: 180000, 2: 210000, 3: 240000 },
  'Mirror of Scarlet Desire': { 1: 240000, 2: 270000, 3: 300000, estimated: true },
  'Abyssal Forge: Ludra': {
    Easy: 180000, Normal: 180000, Hard: 235000, estimated: true,
    note: 'NC no publicó el CP de Ludra; referencia de jugadores (~180k Normal, ~235k Hard).',
  },
};

const ES_TO_EN = {
  'Cueva de Krao': 'Krao Cave', 'Cañón de Urugugu': 'Urugugu Canyon', 'Templo de Fuego': 'Fire Temple', 'Draupnir': 'Draupnir',
  'Nido del Dramata Muerto': "Dying Dramata's Nest", 'Base de Investigación Deus': 'Deus Research Base', 'Arkanis Fragmentado': 'Shattered Arkanis',
  'Isla Aérea de Vakron': 'Vakron Sky Island', 'Caverna del Cuerno Feroz': 'Ferocious Horn Den', 'Cuna de la Nada': 'Cradle of Nihility',
  'Corredor de la Ilusión': 'Hall of Illusion', 'Isla del Aliento Azul': 'Azure Breath Island', 'Ciudadela del Daeva Corrupto': 'Fallen Daeva Citadel',
  'Forja Abismal: Ludra': 'Abyssal Forge: Ludra', 'Templo Divino de Vida Hundido': 'Submerged Life Temple', 'Espejo de Deseo Rojo': 'Mirror of Scarlet Desire',
  'Purificatorio de Erosión': 'Corroded Decontamination Facility', 'Cáliz de Muspel': 'Chalice of Muspel',
};

function diffKeyOf(diff, cat) {
  const d = String(diff || '').toLowerCase();
  if (d === 'easy') return cat === 'raid' ? 'Easy' : 'Exploration';
  if (d === 'normal') return 'Normal';
  if (d === 'advanced' || d === 'hard') return 'Hard';
  return null;
}

/** Devuelve { combatPower, estimated, note, difficultyKey } o null si no hay dato. */
function cpGateFor({ name, nameEn, diff, stage, cat }) {
  const en = nameEn || ES_TO_EN[name] || name;
  const table = S2_CP_GATES[en];
  if (!table) return null;
  const stageNum = Number(stage) > 0 ? Number(stage) : null;
  if (stageNum && table[stageNum] != null) return { combatPower: table[stageNum], estimated: !!table.estimated, note: table.note || null, difficultyKey: `Fase ${stageNum}`, areaEn: en };
  const dk = diffKeyOf(diff, cat);
  if (dk && table[dk] != null) return { combatPower: table[dk], estimated: !!table.estimated, note: table.note || null, difficultyKey: dk, areaEn: en };
  return null;
}

/** Lista de tramos de CP para la pestaña Contenido (solo contenido disponible hoy). */
const GATE_LIST_ES = [
  { area: 'Cueva de Krao', difficulty: 'Exploración', en: 'Krao Cave', key: 'Exploration' },
  { area: 'Cueva de Krao', difficulty: 'Normal', en: 'Krao Cave', key: 'Normal' },
  { area: 'Cañón de Urugugu', difficulty: 'Normal', en: 'Urugugu Canyon', key: 'Normal' },
  { area: 'Draupnir', difficulty: 'Normal', en: 'Draupnir', key: 'Normal' },
  { area: 'Templo de Fuego', difficulty: 'Normal', en: 'Fire Temple', key: 'Normal' },
  { area: 'Caverna del Cuerno Feroz', difficulty: 'Normal', en: 'Ferocious Horn Den', key: 'Normal' },
  { area: 'Cueva de Krao', difficulty: 'Hard', en: 'Krao Cave', key: 'Hard' },
  { area: 'Cañón de Urugugu', difficulty: 'Hard', en: 'Urugugu Canyon', key: 'Hard' },
  { area: 'Templo de Fuego', difficulty: 'Hard', en: 'Fire Temple', key: 'Hard' },
  { area: 'Draupnir', difficulty: 'Hard', en: 'Draupnir', key: 'Hard' },
  { area: 'Isla Aérea de Vakron', difficulty: 'Hard', en: 'Vakron Sky Island', key: 'Hard' },
  { area: 'Caverna del Cuerno Feroz', difficulty: 'Hard', en: 'Ferocious Horn Den', key: 'Hard' },
  { area: 'Cuna de la Nada', difficulty: 'Normal', en: 'Cradle of Nihility', key: 'Normal' },
  { area: 'Cuna de la Nada', difficulty: 'Hard', en: 'Cradle of Nihility', key: 'Hard' },
  { area: 'Base de Investigación Deus', difficulty: 'Fase 1', en: 'Deus Research Base', key: 1 },
  { area: 'Base de Investigación Deus', difficulty: 'Fase 2', en: 'Deus Research Base', key: 2 },
  { area: 'Arkanis Fragmentado', difficulty: 'Fase 1', en: 'Shattered Arkanis', key: 1 },
  { area: 'Arkanis Fragmentado', difficulty: 'Fase 2', en: 'Shattered Arkanis', key: 2 },
  { area: 'Templo Divino de Vida Hundido', difficulty: 'Fase 1', en: 'Submerged Life Temple', key: 1 },
  { area: 'Templo Divino de Vida Hundido', difficulty: 'Fase 2', en: 'Submerged Life Temple', key: 2 },
  { area: 'Forja Abismal: Ludra', difficulty: 'Normal', en: 'Abyssal Forge: Ludra', key: 'Normal' },
  { area: 'Forja Abismal: Ludra', difficulty: 'Hard', en: 'Abyssal Forge: Ludra', key: 'Hard' },
];

function season2GateList() {
  return GATE_LIST_ES.map(g => {
    const table = S2_CP_GATES[g.en] || {};
    const cp = Number(table[g.key]) || 0;
    return { area: g.area, difficulty: g.difficulty, combatPower: cp, estimated: !!table.estimated, note: table.note || null };
  }).filter(g => g.combatPower > 0).sort((a, b) => a.combatPower - b.combatPower || a.area.localeCompare(b.area));
}

module.exports = { S2_CP_GATES, ES_TO_EN, cpGateFor, diffKeyOf, season2GateList };
