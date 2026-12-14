// eggProbabilities.js — probabilidades de huevos. Funciones puras, sin JSX.
// Modelo (ESTIMADO salvo que llenes MEASURED_RATES / EGG_ODDS.overrides en gameData.js):
//   1) Tasa por rareza según la suerte:  peso_i = base_i * (1 + bonusPorNivel_i * (suerteEfectiva - 1)), normalizado.
//      suerteEfectiva = suerte * boost de evento. Si hay MEASURED_RATES se interpola entre esos niveles.
//   2) Ajuste por huevo: los pets no-comunes suben o bajan según su ingreso comparado con el
//      promedio de su rareza (ver EGG_ODDS). El pet común del huevo absorbe la diferencia.
import {
    EGGS, PETS, BASE_RATES, LUCK_MODEL, MEASURED_RATES, EGG_ODDS, ECONOMY,
} from "../data/gameData.js";

const sum = (a) => a.reduce((x, y) => x + y, 0);
const normalize = (a) => { const t = sum(a) || 1; return a.map((x) => x / t); };

// Ingreso promedio por rank (1..5) entre los pets de los 7 biomas
const REFERENCE_BASE = [1, 2, 3, 4, 5].map((rank) => {
    const list = Object.values(PETS).filter((p) => p.group === "biome" && p.rank === rank).map((p) => p.base);
    return sum(list) / (list.length || 1);
});

export const isEstimatedModel = () => Object.keys(MEASURED_RATES).length === 0;

export function clampLuck(value, rebirth = 0) {
    const cap = ECONOMY.luckCaps[rebirth] ?? ECONOMY.luckCaps[0];
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n)) return 1;
    return Math.min(cap, Math.max(1, n));
}

const effectiveLuck = (luck, boost = 1) => Math.max(1, luck * boost);

// Interpola linealmente entre los niveles medidos (si existen)
function measuredRates(level) {
    const keys = Object.keys(MEASURED_RATES).map(Number).sort((a, b) => a - b);
    if (!keys.length) return null;
    if (level <= keys[0]) return normalize(MEASURED_RATES[keys[0]]);
    if (level >= keys[keys.length - 1]) return normalize(MEASURED_RATES[keys[keys.length - 1]]);
    const hi = keys.findIndex((k) => k >= level);
    const [k0, k1] = [keys[hi - 1], keys[hi]];
    const t = (level - k0) / (k1 - k0);
    return normalize(MEASURED_RATES[k0].map((v, i) => v + (MEASURED_RATES[k1][i] - v) * t));
}

/** Tasa global por rareza [común, raro, épico, legendario, secreto] para una suerte. */
export function rarityRates(luck, boost = 1) {
    const eff = effectiveLuck(luck, boost);
    const measured = measuredRates(eff);
    if (measured) return measured;
    return normalize(BASE_RATES.map((b, i) => b * (1 + LUCK_MODEL.bonusPerLevel[i] * (eff - 1))));
}

// Factor de un pet: override del huevo o comparación de su ingreso con el promedio de su rareza
function petFactor(egg, pet) {
    const ov = EGG_ODDS.overrides[egg.id]?.[pet.rank - 1];
    if (ov !== undefined) return ov;
    if (pet.rank < EGG_ODDS.firstAdjustedRank) return 1;
    return Math.pow(REFERENCE_BASE[pet.rank - 1] / pet.base, EGG_ODDS.incomeExponent);
}

// Probabilidades de los pets de un huevo para unas tasas por rareza dadas. Siempre suman 1.
function eggChances(egg, pets, rates) {
    const high = pets.filter((p) => p.rank >= EGG_ODDS.firstAdjustedRank);
    const low = pets.filter((p) => p.rank < EGG_ODDS.firstAdjustedRank);
    let highChances = high.map((p) => rates[p.rank - 1] * petFactor(egg, p));
    const cap = low.length ? 1 - EGG_ODDS.minLowShare : 1;
    const total = sum(highChances);
    if (total > cap) highChances = highChances.map((c) => (c * cap) / total);
    const lowShare = Math.max(0, 1 - sum(highChances));
    const lowRates = low.map((p) => rates[p.rank - 1]);
    const lowSum = sum(lowRates) || 1;

    const byId = {};
    high.forEach((p, i) => { byId[p.id] = highChances[i]; });
    low.forEach((p, i) => { byId[p.id] = (lowShare * lowRates[i]) / lowSum; });
    return normalize(pets.map((p) => byId[p.id]));
}

/** Lista de huevos filtrada por nombre, bioma, id o nombre de pet. */
export function filterEggs(query = "") {
    const q = query.trim().toLowerCase();
    if (!q) return EGGS;
    return EGGS.filter((e) =>
        [e.name, e.biome, e.id, ...e.pets.map((id) => PETS[id]?.name || "")].some((t) => t.toLowerCase().includes(q)));
}

/** Probabilidades por pet de un huevo: { egg, rows:[{ pet, baseChance, adjustedChance }] } */
export function computeEggOdds(eggId, luck = 1, boost = 1) {
    const egg = EGGS.find((e) => e.id === eggId) || null;
    if (!egg) return { egg: null, rows: [] };
    const pets = egg.pets.map((id) => PETS[id]).filter(Boolean);
    if (!pets.length) return { egg, rows: [] };
    if (pets.length === 1) return { egg, rows: [{ pet: pets[0], baseChance: 1, adjustedChance: 1 }] };
    const base = eggChances(egg, pets, rarityRates(1, 1));
    const adjusted = eggChances(egg, pets, rarityRates(luck, boost));
    return { egg, rows: pets.map((pet, i) => ({ pet, baseChance: base[i], adjustedChance: adjusted[i] })) };
}

/** Tasas por rareza [común, raro, épico, legendario, secreto] de ESE huevo (cambian al cambiar de huevo). */
export function eggRarityRates(eggId, luck = 1, boost = 1) {
    const { rows } = computeEggOdds(eggId, luck, boost);
    if (rows.length < 2) return rarityRates(luck, boost);
    const byRank = [0, 0, 0, 0, 0];
    rows.forEach((r) => { byRank[r.pet.rank - 1] = r.adjustedChance; });
    return byRank;
}