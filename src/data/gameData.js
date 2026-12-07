// gameData.js — TODOS los datos de RIDE AND HATCH en un solo lugar.
//   [EXACTO]   = sale tal cual del archivo del juego (.rbxlx actualizado).
//   [ESTIMADO] = NO está en el archivo (vive en el servidor): reemplázalo.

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
        EXCLUSIVE: "#39daed",
    },
};

// [EXACTO] Rarezas en orden de rank 1..5
export const RARITIES = ["COMMON", "RARE", "EPIC", "LEGENDARY", "SECRET"];
export const RARITY_LABEL_ES = {
    COMMON: "Común", RARE: "Raro", EPIC: "Épico", LEGENDARY: "Legendario",
    SECRET: "Secreto", EXCLUSIVE: "Exclusivo",
};

// [EXACTO] Economía global
export const ECONOMY = {
    multipliersByRebirth: [1, 1, 2, 2, 3, 3, 4, 4],
    capacitiesByRebirth: [4, 5, 5, 6, 6, 7, 7, 8],
    luckCaps: [30, 50, 70, 90, 110, 130, 150, 170],
    luckCostFactor: 0.2,
    luckUpgradeSteps: [1, 5, 10],
    incomeSizeExponent: 0.6,   // producción = base * tamaño^0.6 * ...
    incomeAgeBonus: 0.735,     // ... * (1 + 0.735*(años-1)/99)
    maxPetYears: 100,
    salePriceFactor: 30,       // venta = floor(producción*30)
    rebirthCosts: [1e6, 7.2e7, 4.3e8, 1.06e9, 2.12e9, 5.15e9, 8.45e9],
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

// [EXACTO] Velocidad de montura de los pets SECRET según tamaño (rideSpeed)
export const SECRET_SIZE_SPEED = { Huge: 1.25, Big: 1.15 };

// [EXACTO] Crecimiento por edad (PetGrowth)
export const GROWTH = {
    maxAge: 100,
    secondsPerFood: 120,
    unfedXPPerSecond: 0.05,
    xpToNextYear: (years) => 600 + 20 * years,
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

// [ESTIMADO] Probabilidades por rareza (C, R, E, L, S).
export const BASE_RATES = [0.59819, 0.24925, 0.10967, 0.03489, 0.008];
export const LUCK_MODEL = {
    bonusPerLevel: [0, 0.10, 0.20, 0.35, 0.50],
};
export const MEASURED_RATES = {};

// [ESTIMADO] Probabilidad distinta por huevo según el dinero de sus pets.
export const EGG_ODDS = {
    incomeExponent: 0.3,
    firstAdjustedRank: 2,
    minLowShare: 0.02,
    overrides: {},
};

// [EXACTO] Huevos de bioma. base = $/s por rank 1..5 (COMMON..SECRET)
// pets = [nombre, modelo, velocidad de montura]
const BIOME_ROWS = [
    { id: "Desert", name: "Desert", eggId: "PharaohDesertEgg", eggName: "Desert Egg", reward: 20000, travel: 104,
        base: [120, 350, 1100, 2100, 4000],
        pets: [["Scorpion", "scorpion", 39], ["Beetle", "beetle", 43], ["Dromedary", "dromedary", 52], ["Fennec", "fenec", 63], ["Anubis", "Anubis", 69]] },
    { id: "Lake", name: "Mystic Lake", eggId: "MysticLakeEgg", eggName: "Lake Egg", reward: 26000, travel: 108,
        base: [160, 450, 1400, 2700, 5200],
        pets: [["Turtle", "turtle", 36], ["Otter", "otter", 45], ["Crocodile", "cocodrile", 51], ["Axolotl", "axolote", 59], ["Hydra", "hydra", 67]] },
    { id: "Fantasy", name: "Fairy Forest", eggId: "FairyForestEgg", eggName: "Fantasy Egg", reward: 32500, travel: 119,
        base: [210, 620, 1800, 3400, 6500],
        pets: [["Dryad", "Dryad", 37], ["Fairy Rabbit", "fairyrabbit", 47], ["Toad", "toad", 50], ["Crystal Wolf", "crystalwolf", 62], ["Unicorn", "unicornio", 70]] },
    { id: "Sakura", name: "Sakura Valley", eggId: "SakuraValleyEgg", eggName: "Sakura Egg", reward: 40000, travel: 125,
        base: [260, 750, 2200, 4200, 8000],
        pets: [["Red Panda", "redpanda", 39], ["Ancient Snake", "ancientsnake", 44], ["Raiju", "raiju", 54], ["Kirin", "kirin", 62], ["Kitsune", "Kitsune", 71]] },
    { id: "Lava", name: "Volcano", eggId: "InfernoVolcanoEgg", eggName: "Volcano Egg", reward: 52500, travel: 135,
        base: [350, 950, 2800, 5400, 10500],
        pets: [["Magma Salamander", "magmasalamander", 40], ["Inferno Horse", "infernohorse", 47], ["Magma Bull", "magmabull", 53], ["Volcanic Cerberus", "cerberus", 61], ["Phoenix", "phoenix", 96]] },
    { id: "Frost", name: "Snowy Peaks", eggId: "FrozenPeaksEgg", eggName: "Glacial Egg", reward: 60000, travel: 142,
        base: [430, 1200, 3400, 6400, 12000],
        pets: [["Polar Bear", "polarbear", 38], ["Arctic Fox", "articfox", 46], ["Snow Leopard", "snowleopard", 54], ["Mammoth", "mammuth", 57], ["Yeti", "yeti", 66]] },
    { id: "Ancient", name: "Ancient Ruins", eggId: "AncientRuinsEgg", eggName: "Ruins Egg", reward: 70000, travel: 150,
        base: [500, 1400, 4000, 7500, 14000],
        pets: [["Raccoon", "raccon", 40], ["Deer", "deer", 46], ["Brown Bear", "brownbear", 51], ["Boar", "boar", 60], ["Golem", "golem", 65]] },
];

// [EXACTO] Huevos "Stock" originales (sin los huevos nuevos)
const STOCK_ROWS = [
    { key: "Capybara", name: "Capybara", egg: "StockCapybaraEgg", eggName: "Capybara Egg", price: 350000, speed: 37, base: 240, incubMin: 20 },
    { key: "Alpaca", name: "Alpaca", egg: "StockAlpacaEgg", eggName: "Alpaca Egg", price: 2400000, speed: 44, base: 720, incubMin: 45 },
    { key: "GiantPanda", name: "Panda Bear", egg: "StockGiantPandaEgg", eggName: "Panda Egg", price: 24000000, speed: 50, base: 2400, incubMin: 90 },
    { key: "ObsidianRhino", name: "Obsidian Rhino", egg: "StockObsidianRhinoEgg", eggName: "Rhino Egg", price: 210000000, speed: 58, base: 6000, incubMin: 180 },
    { key: "EclipsePanther", name: "Eclipse Panther", egg: "StockEclipsePantherEgg", eggName: "Panther Egg", price: 960000000, speed: 100, base: 11500, incubMin: 450 },
];

export const PETS = {};
export const ALL_EGGS = [];
const BIOME_PET_IDS = [];

BIOME_ROWS.forEach((b, bi) => {
    const petIds = b.pets.map(([name, model, speed], i) => {
        const id = `${b.id}_${RARITIES[i]}_${name.replace(/ /g, "")}`;
        PETS[id] = {
            id, name, model, biome: b.id, biomeName: b.name, egg: b.eggId,
            rank: i + 1, rarity: RARITIES[i], speed, base: b.base[i], group: "biome",
        };
        return id;
    });
    BIOME_PET_IDS.push(petIds);
    ALL_EGGS.push({
        id: b.eggId, name: b.eggName, group: "biome", biome: b.name,
        incubationMinutes: 10 + 2 * bi, travel: b.travel, reward: b.reward,
        pets: petIds, hatchModel: "rarity",
    });
});

STOCK_ROWS.forEach((s, i) => {
    const id = `Stock_${s.key}`;
    PETS[id] = {
        id, name: s.name, biome: "Stock", biomeName: "Stock", egg: s.egg,
        rank: i + 1, rarity: RARITIES[i], speed: s.speed, base: s.base, group: "stock",
    };
    ALL_EGGS.push({
        id: s.egg, name: s.eggName, group: "stock", biome: "Stock", price: s.price,
        incubationMinutes: s.incubMin, pets: [id], hatchModel: "single",
    });
});

// [EXACTO] Nuevos pets de Stock (sin añadir sus huevos)
PETS["Stock_SnowOwl"] = {
    id: "Stock_SnowOwl", name: "Snow Owl", model: "SnowOwl", biome: "Stock", biomeName: "Stock",
    egg: null, rank: 3, rarity: "EPIC", speed: 56, base: 2900, group: "stock",
};
PETS["Stock_Griffin"] = {
    id: "Stock_Griffin", name: "Griffin", model: "Griffin", biome: "Stock", biomeName: "Stock",
    egg: null, rank: 4, rarity: "LEGENDARY", speed: 68, base: 7200, group: "stock",
};

// [EXACTO] Pets exclusivos (existentes + nuevos)
const ancientRaccoon = PETS["Ancient_COMMON_Raccoon"];
const desertAnubis = PETS["Desert_SECRET_Anubis"];
PETS["Fusion_AscendedAnubis"] = {
    id: "Fusion_AscendedAnubis", name: "Ascended Anubis", biome: "Desert", biomeName: "Fusión",
    egg: "AnubisEgg", rank: 5, rarity: "SECRET", speed: desertAnubis.speed,
    base: desertAnubis.base * 1.8, group: "exclusive", acquisition: "Fusión",
};
PETS["Community_BabyRaccoon"] = {
    id: "Community_BabyRaccoon", name: "Chubby Raccoon", biome: "Community", biomeName: "Comunidad",
    egg: null, rank: 1, rarity: "COMMON", speed: ancientRaccoon.speed,
    base: ancientRaccoon.base, group: "exclusive", acquisition: "Comunidad",
};
PETS["Fusion_AncientTriton"] = {
    id: "Fusion_AncientTriton", name: "Ancient Triton", model: "AncientTriton", biome: "Lake", biomeName: "Fusión",
    egg: "AncientTritonEgg", rank: 5, rarity: "SECRET", speed: 84,
    base: 8200, group: "exclusive", acquisition: "Fusión",
};
PETS["Fusion_Alicorn"] = {
    id: "Fusion_Alicorn", name: "Alicorn", model: "Alicorn", biome: "Fantasy", biomeName: "Fusión",
    egg: "AlicornEgg", rank: 5, rarity: "SECRET", speed: 98,
    base: 15000, group: "exclusive", acquisition: "Fusión",
};
PETS["Exclusive_SnowFox"] = {
    id: "Exclusive_SnowFox", name: "Snow Fox", model: "SnowFox", biome: "Exclusive", biomeName: "Exclusivo",
    egg: null, rank: 1, rarity: "COMMON", speed: 42,
    base: 260, group: "exclusive", acquisition: "Exclusivo",
};
PETS["Exclusive_GoldenGoose"] = {
    id: "Exclusive_GoldenGoose", name: "Golden Goose", model: "GoldenGoose", biome: "Exclusive", biomeName: "Exclusivo",
    egg: null, rank: 3, rarity: "EPIC", speed: 55,
    base: 2500, group: "exclusive", acquisition: "Exclusivo",
};
PETS["Exclusive_NianBeast"] = {
    id: "Exclusive_NianBeast", name: "Nian Beast", model: "NianBeast", biome: "Exclusive", biomeName: "Exclusivo",
    egg: null, rank: 4, rarity: "LEGENDARY", speed: 64,
    base: 4800, group: "exclusive", acquisition: "Exclusivo",
};
PETS["Exclusive_Pegasus"] = {
    id: "Exclusive_Pegasus", name: "Pegasus", model: "Pegasus", biome: "Exclusive", biomeName: "Exclusivo",
    egg: null, rank: 5, rarity: "SECRET", speed: 92,
    base: 9500, group: "exclusive", acquisition: "Exclusivo",
};

// [EXACTO] Pets de Evento / Navidad (sin añadir el huevo)
const CHRISTMAS_PETS = [
    ["Gingerbread", "Gingerbread", 40, 400],
    ["Snowman", "Snowman", 46, 1100],
    ["Reindeer", "Reindeer", 55, 3100],
    ["Yule Dragon", "YuleDragon", 66, 5800],
    ["Krampus", "Krampus", 85, 10500],
];
CHRISTMAS_PETS.forEach(([name, model, speed, base], i) => {
    const id = `Christmas_${RARITIES[i]}_${name.replace(/ /g, "")}`;
    PETS[id] = {
        id, name, model, biome: "Christmas", biomeName: "Navidad", egg: null,
        rank: i + 1, rarity: RARITIES[i], speed, base, group: "exclusive", acquisition: "Evento",
    };
});

// [EXACTO] Huevos de fusión (incluyendo el nuevo AlicornEgg)
ALL_EGGS.push({
    id: "AnubisEgg", name: "Anubis Egg", group: "fusion", biome: "Fusión",
    incubationMinutes: 600, pets: ["Fusion_AscendedAnubis"], hatchModel: "single",
});
ALL_EGGS.push({
    id: "AncientTritonEgg", name: "Ancient Triton Egg", group: "fusion", biome: "Fusión",
    incubationMinutes: 600, pets: ["Fusion_AncientTriton"], hatchModel: "single",
});
ALL_EGGS.push({
    id: "AlicornEgg", name: "Alicorn Egg", group: "fusion", biome: "Fusión",
    incubationMinutes: 600, pets: ["Fusion_Alicorn"], hatchModel: "single",
});

// [EXACTO] tiempo y cupo de los huevos especiales. El contenido lo decide el servidor.
ALL_EGGS.push({
    id: "MYSTERYEgg", name: "Mystery Egg", group: "special", biome: "Especial",
    incubationMinutes: 90, perHalfDay: 11, pets: [], hatchModel: "unknown",
});
ALL_EGGS.push({
    id: "SecretEgg", name: "Secret Egg", group: "special", biome: "Especial",
    incubationMinutes: 480, perHalfDay: 5, pets: [], hatchModel: "unknown",
});

export const EGGS = ALL_EGGS.filter((e) => e.group === "biome");

export const EGG_GROUPS = [
    { id: "all", label: "Todos" },
    { id: "biome", label: "Bioma" },
    { id: "stock", label: "Stock" },
    { id: "fusion", label: "Fusión" },
    { id: "special", label: "Especial" },
];

// [EXACTO] Requisitos por rebirth (PetsvalosEconomyConfig.Rebirths).
const REBIRTH_NEED_RANKS = [
    [1, 1, 1, 1, 1, 1, 1], // Rebirth 1
    [2, 2, 2, 2, 1, 1, 1], // Rebirth 2
    [3, 3, 2, 2, 2, 2, 1], // Rebirth 3
    [4, 3, 3, 3, 2, 2, 2], // Rebirth 4
    [4, 4, 3, 3, 3, 2, 2], // Rebirth 5
    [5, 3, 3, 4, 3, 3, 2], // Rebirth 6
    [5, 3, 4, 3, 5, 3, 3], // Rebirth 7
];

export const REBIRTHS = REBIRTH_NEED_RANKS.map((ranks, i) => {
    const needs = ranks.map((rank, bi) => ({
        biomeId: BIOME_ROWS[bi].id,
        biomeName: BIOME_ROWS[bi].name,
        petId: BIOME_PET_IDS[bi][rank - 1],
    }));
    const rarityCount = {};
    ranks.forEach((rank) => { rarityCount[RARITIES[rank - 1]] = (rarityCount[RARITIES[rank - 1]] || 0) + 1; });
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