// gameData.js — Economía, tamaños, crecimiento, suerte y rebirths de RIDE AND HATCH.
// Los PETS y HUEVOS ahora viven en petsData.js (aquí se re-exportan para que
// los demás archivos que importan de "gameData.js" sigan funcionando igual).
//   [EXACTO]   = sale tal cual del archivo del juego (.rbxlx del 2026-12-13 11:25).
//   [ESTIMADO] = NO está en el archivo (vive en el servidor): reemplázalo.

import { RARITIES, BIOME_ROWS, BIOME_PET_IDS } from "./petsData.js";

// Re-exports de los datos de pets/huevos (compatibilidad con imports antiguos)
export {
    RARITIES, BIOME_ROWS, STOCK_ROWS, BIOME_PET_IDS,
    PETS, ALL_EGGS, EGGS, EGG_GROUPS,
} from "./petsData.js";

export const THEME = {
    fondo: "#0b0a0c",
    panel: "#17151a",
    panel2: "#211e26",
    oro: "#d6b45a",
    blanco: "#f3eee2",
    tenue: "#a8a29a",
    fuenteMarca: '"Gochi Hand", cursive',
    fuenteTexto: '"Outfit", system-ui, sans-serif',
    rarezas: {
        COMMON: "#b5b1ba",
        RARE: "#5fa8ff",
        EPIC: "#b57bff",
        LEGENDARY: "#ffb84d",
        SECRET: "#ff5c7a",
        LUNAR: "#687bdb",
        EXCLUSIVE: "#39daed",
    },
};

export const RARITY_LABEL_ES = {
    COMMON: "Común", RARE: "Raro", EPIC: "Épico", LEGENDARY: "Legendario",
    SECRET: "Secreto", LUNAR: "Lunar", EXCLUSIVE: "Exclusivo",
};

// [EXACTO] Economía global (índice de los arreglos = rebirths hechos, 0..9)
export const ECONOMY = {
    multipliersByRebirth: [1, 1, 2, 2, 3, 3, 4, 4, 4, 4],
    capacitiesByRebirth: [4, 5, 5, 6, 6, 7, 7, 8, 8, 9],
    luckCaps: [30, 50, 70, 90, 110, 130, 150, 170, 190, 220],
    luckCostFactor: 0.2,
    luckUpgradeSteps: [1, 5, 10],
    masteryGate: 210,          // una mejora de suerte no puede saltarse este nivel
    // Con 9 rebirths, costo de cada nivel de suerte del 211 al 220
    masteryLuckCosts: [2e10, 9e9, 1.08e10, 1.26e10, 1.44e10, 1.62e10, 2.4e10, 3.2e10, 4e10, 5e10],
    incomeSizeExponent: 0.6,   // producción = base * tamaño^0.6 * ...
    incomeAgeBonus: 0.735,     // ... * (1 + 0.735*(min(años,100)-1)/99)
    ascendedBonusPerYear: 0.004, // ... * (1 + 0.004*max(0, años-100))
    primordialMultiplier: 1.5, // mutación Primordial
    maxPetYears: 100,
    maxAscendedYears: 150,     // solo pets ascendidos
    salePriceFactor: 30,       // venta = floor(producción*30); los lunares usan "sale"
    rebirthCosts: [1e6, 7.2e7, 4.3e8, 1.06e9, 2.12e9, 5.15e9, 8.45e9, 1.2e10, 3e10],
};

// [EXACTO] Mejoras lunares
export const LUNAR = {
    primordialPrice: 1.75e8,
    primordialSuccess: 0.25,
    ascensionPrice: 3.5e8,
};

// [EXACTO] Bandas de tamaño
export const SIZE_BANDS = [
    { min: 0.25, max: 0.39, chance: 0.03 },
    { min: 0.39, max: 0.69, chance: 0.38 },
    { min: 0.69, max: 0.89, chance: 0.25 },
    { min: 0.89, max: 1.11, chance: 0.26 },
    { min: 1.11, max: 1.49, chance: 0.06 },
    { min: 1.49, max: 2.0, chance: 0.02 },
];

// [EXACTO] Nombre del tamaño (sizeName): <0.4 Tiny, <0.89 Small, ≤1.11 Medium, <1.5 Big, resto Huge
export const SIZE_NAMES = [
    { name: "Tiny", label: "Diminuto", below: 0.4 },
    { name: "Small", label: "Pequeño", below: 0.89 },
    { name: "Medium", label: "Mediano", belowOrEqual: 1.11 },
    { name: "Big", label: "Grande", below: 1.5 },
    { name: "Huge", label: "Enorme", below: Infinity },
];

// [EXACTO] Velocidad de montura de los pets SECRET y LUNAR según tamaño (rideSpeed)
export const SECRET_SIZE_SPEED = { Huge: 1.25, Big: 1.15 };

// XP por año a partir de 100 (un valor por cada tramo de 10 años)
const ASCENDED_XP = [7200, 9000, 10800, 12600, 14400];

// [EXACTO] Crecimiento por edad (PetGrowth)
export const GROWTH = {
    maxAge: 100,
    maxAscendedAge: 150,
    secondsPerFood: 120,
    unfedXPPerSecond: 0.05,
    xpToNextYear: (years) =>
        years < 100 ? 600 + 20 * years : ASCENDED_XP[Math.min(4, Math.floor((years - 100) / 10))],
    fruits: [
        { id: "ForestBerry", name: "Forest Berry", food: 4, price: 900, xp: 4 },
        { id: "HoneyApple", name: "Honey Apple", food: 12, price: 2400, xp: 48 },
        { id: "SunPeach", name: "Sun Peach", food: 30, price: 48000, xp: 360 },
        { id: "CrystalMelon", name: "Crystal Melon", food: 55, price: 720000, xp: 6000 },
        { id: "Starfruit", name: "Starfruit", food: 80, price: 2250000, xp: 30300, foodByRank: [80, 78, 74, 70, 60] },
        { id: "RoyalDragonfruit", name: "Royal Dragonfruit", food: 100, price: 6700000, xp: 110000, foodByRank: [100, 100, 100, 100, 80] },
    ],
};

// [EXACTO] Boosts de evento de suerte
export const LUCK_BOOSTS = [
    { id: "none", label: "Sin boost", mult: 1 },
    { id: "Luck", label: "Evento ×1.5", mult: 1.5 },
    { id: "Luck2", label: "Evento ×2", mult: 2 },
];

// [ESTIMADO] Probabilidades por rareza (C, R, E, L, S). El juego las calcula en el
// SERVIDOR. Solo SECRET = 0.8% en suerte 1 viene del dueño; las otras 4 son estimadas
// (reescaladas para sumar 1). Para las reales: Admin > "Luck and Odds" > "View odds",
// anota varios niveles y pégalos en MEASURED_RATES (se interpola entre ellos).
export const BASE_RATES = [0.59819, 0.24925, 0.10967, 0.03489, 0.008];
export const LUCK_MODEL = {
    bonusPerLevel: [0, 0.10, 0.20, 0.35, 0.50],
};
// Formato: { 1: [0.6, 0.25, 0.11, 0.035, 0.005], 30: [ ... ], 170: [ ... ] }
export const MEASURED_RATES = {};

// [ESTIMADO] Probabilidad distinta por huevo según el dinero de sus pets.
// Cada pet no-común se compara con el promedio de ingreso de su misma rareza en los 7 biomas:
//   factor = (promedio de la rareza / ingreso del pet) ^ incomeExponent
// Un pet más barato que el promedio sube su probabilidad; uno más caro la baja.
// La diferencia la absorbe el pet COMÚN del huevo (los "otros" suben o bajan en sentido contrario).
//   incomeExponent  : 0 = todos los huevos iguales · 0.3 = suave · 0.5 = medio · 1 = fuerte
//   firstAdjustedRank: desde qué rank se ajusta (2 = todos menos el común)
//   minLowShare     : porcentaje mínimo que siempre conserva el común (0.02 = 2%)
//   overrides       : probabilidades reales por huevo cuando las midas, como factores por rank
//                     [común, raro, épico, legendario, secreto]. Ej: { AncientRuinsEgg: [1, 0.8, 0.7, 0.6, 0.5] }
export const EGG_ODDS = {
    incomeExponent: 0.3,
    firstAdjustedRank: 2,
    minLowShare: 0.02,
    overrides: {},
};

// [EXACTO] Requisitos por rebirth (PetsvalosEconomyConfig.Rebirths).
// Para hacer el rebirth N hay que cumplir DOS cosas: pagar el costo en dinero y tener
// los 7 pets exigidos. En los rebirths 1 a 8 es 1 pet de cada bioma: cada fila indica el
// rank (1=COMMON ... 5=SECRET) en el orden de BIOME_ROWS:
// Desert, Lake, Fantasy, Sakura, Lava, Frost, Ancient.
const REBIRTH_NEED_RANKS = [
    [1, 1, 1, 1, 1, 1, 1], // Rebirth 1
    [2, 2, 2, 2, 1, 1, 1], // Rebirth 2
    [3, 3, 2, 2, 2, 2, 1], // Rebirth 3
    [4, 3, 3, 3, 2, 2, 2], // Rebirth 4
    [4, 4, 3, 3, 3, 2, 2], // Rebirth 5
    [5, 3, 3, 4, 3, 3, 2], // Rebirth 6
    [5, 3, 4, 3, 5, 3, 3], // Rebirth 7
    [5, 5, 5, 5, 5, 4, 4], // Rebirth 8
];

const biomeNeed = (bi, rank) => ({
    biomeId: BIOME_ROWS[bi].id,
    biomeName: BIOME_ROWS[bi].name,
    petId: BIOME_PET_IDS[bi][rank - 1],
    rarity: RARITIES[rank - 1],
});

// El rebirth 9 es especial: pide un lunar, Umbra Chimera y un Golem Primordial.
const REBIRTH_9_NEEDS = [
    { biomeId: "Desert", biomeName: BIOME_ROWS[0].name, petId: "Lunar_Desert", rarity: "LUNAR" },
    biomeNeed(2, 5),
    { biomeId: "Stock", biomeName: "Stock", petId: "Fusion_UmbraChimera", rarity: "SECRET" },
    biomeNeed(3, 5),
    biomeNeed(4, 5),
    biomeNeed(5, 5),
    { ...biomeNeed(6, 5), mutation: "Primordial" },
];

const REBIRTH_NEEDS = [
    ...REBIRTH_NEED_RANKS.map((ranks) => ranks.map((rank, bi) => biomeNeed(bi, rank))),
    REBIRTH_9_NEEDS,
];

// number = rebirth que se obtiene (pasa de number-1 a number).
// Los multiplicadores, capacidad y suerte máx. son los que tendrás DESPUÉS de hacerlo.
export const REBIRTHS = REBIRTH_NEEDS.map((needs, i) => {
    const rarityCount = {};
    needs.forEach(({ rarity }) => { rarityCount[rarity] = (rarityCount[rarity] || 0) + 1; });
    return {
        number: i + 1,
        cost: ECONOMY.rebirthCosts[i],
        multiplierBefore: ECONOMY.multipliersByRebirth[i],
        multiplierAfter: ECONOMY.multipliersByRebirth[i + 1],
        capacityAfter: ECONOMY.capacitiesByRebirth[i + 1],
        luckCapAfter: ECONOMY.luckCaps[i + 1],
        needs,
        rarityCount,
    };
});

// [ESTIMADO] Probabilidad de que un huevo de zona dé su pet lunar (0.002 = 0.2%).
export const LUNAR_CHANCE = 0.002;

// [ESTIMADO] Puntos extra para el secreto en los huevos de zona (0.002 = 0.2%).
export const SECRET_BONUS = 0.002;

// [EXACTO] Mutaciones del juego. Por ahora solo existe Primordial.
export const MUTATIONS = [
    {
        id: "Primordial",
        name: "Primordial",
        multiplier: ECONOMY.primordialMultiplier,
        item: "Primordial Stone",
        chance: LUNAR.primordialSuccess,
        price: LUNAR.primordialPrice,
    },
];