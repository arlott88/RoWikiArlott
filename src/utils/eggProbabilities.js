// eggProbabilities.js — TODO el cálculo de probabilidades de huevos.
import { EGGS, PETS, BASE_RATES, LUCK_MODEL, MEASURED_RATES, ECONOMY } from "../data/gameData.js";

const normalize = (arr) => {
    const s = arr.reduce((a, b) => a + b, 0) || 1;
    return arr.map((x) => x / s);
};

// Interpola tasas medidas del juego (MEASURED_RATES) si existen
function measuredRates(luck) {
    const levels = Object.keys(MEASURED_RATES).map(Number).sort((a, b) => a - b);
    if (!levels.length) return null;
    if (luck <= levels[0]) return MEASURED_RATES[levels[0]];
    if (luck >= levels[levels.length - 1]) return MEASURED_RATES[levels[levels.length - 1]];
    const hi = levels.find((l) => l >= luck);
    const lo = [...levels].reverse().find((l) => l <= luck);
    if (lo === hi) return MEASURED_RATES[lo];
    const t = (luck - lo) / (hi - lo);
    return normalize(MEASURED_RATES[lo].map((v, i) => v + (MEASURED_RATES[hi][i] - v) * t));
}

// Tasas por rareza [C,R,E,L,S] para un nivel de suerte (1–170) y un boost (1, 1.5, 2)
export function rarityRates(luck = 1, boost = 1) {
    const effective = 1 + (luck - 1) * boost;
    const measured = measuredRates(effective);
    if (measured) return normalize([...measured]);
    const weights = BASE_RATES.map((r, i) => r * (1 + (effective - 1) * LUCK_MODEL.bonusPerLevel[i]));
    return normalize(weights);
}

export const isEstimatedModel = () => Object.keys(MEASURED_RATES).length === 0;

export const getEgg = (id) => EGGS.find((e) => e.id === id);

// Probabilidad de cada pet de un huevo: base (suerte 1) vs ajustada. Ordenado de mayor a menor.
export function computeEggOdds(eggId, luck = 1, boost = 1) {
    const egg = getEgg(eggId);
    if (!egg || !egg.pets.length) return { egg, rows: [], known: false };
    const base = rarityRates(1, 1);
    const adj = rarityRates(luck, boost);
    const rows = egg.pets.map((id) => {
        const pet = PETS[id];
        let b, a;
        if (egg.hatchModel === "rarity") { b = base[pet.rank - 1]; a = adj[pet.rank - 1]; }
        else { b = 1 / egg.pets.length; a = b; }
        return { pet, baseChance: b, adjustedChance: a };
    });
    rows.sort((x, y) => y.adjustedChance - x.adjustedChance);
    return { egg, rows, known: true };
}

// Suerte máxima permitida por rebirth
export const clampLuck = (luck, rebirth) =>
    Math.min(ECONOMY.luckCaps[rebirth], Math.max(1, Math.round(Number(luck) || 1)));

// Búsqueda de huevos para el selector (solo huevos de bioma, que tienen varios pets)
export function filterEggs(query) {
    const q = query.trim().toLowerCase();
    return EGGS.filter((e) => {
        if (e.hatchModel !== "rarity") return false;
        if (!q) return true;
        if (e.name.toLowerCase().includes(q) || e.biome.toLowerCase().includes(q)) return true;
        return e.pets.some((id) => PETS[id].name.toLowerCase().includes(q));
    });
}