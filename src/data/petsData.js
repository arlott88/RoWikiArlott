// petsData.js — TODOS los pets y huevos de RIDE AND HATCH.
//   [EXACTO]   = sale tal cual del archivo del juego (.rbxlx).
//   [ESTIMADO] = NO está en el archivo (vive en el servidor): reemplázalo.
//
// Para agregar un pet nuevo: ve a la sección "Pets exclusivos" (abajo) y copia el
// formato de Alicorn. Si el pet viene de un huevo propio, agrega también su huevo.

// [EXACTO] Rarezas en orden de rank 1..5
export const RARITIES = ["COMMON", "RARE", "EPIC", "LEGENDARY", "SECRET"];

// [EXACTO] Huevos de bioma. base = $/s por rank 1..5 (COMMON..SECRET)
// pets = [nombre, modelo, velocidad de montura]
export const BIOME_ROWS = [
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

// [EXACTO] Huevos "Stock": 1 pet fijo por huevo
export const STOCK_ROWS = [
    { key: "Capybara", name: "Capybara", egg: "StockCapybaraEgg", eggName: "Capybara Egg", price: 350000, speed: 37, base: 240, incubMin: 20 },
    { key: "Alpaca", name: "Alpaca", egg: "StockAlpacaEgg", eggName: "Alpaca Egg", price: 2400000, speed: 44, base: 720, incubMin: 45 },
    { key: "GiantPanda", name: "Panda Bear", egg: "StockGiantPandaEgg", eggName: "Panda Egg", price: 24000000, speed: 50, base: 2400, incubMin: 90 },
    { key: "ObsidianRhino", name: "Obsidian Rhino", egg: "StockObsidianRhinoEgg", eggName: "Rhino Egg", price: 210000000, speed: 58, base: 6000, incubMin: 180 },
    { key: "EclipsePanther", name: "Eclipse Panther", egg: "StockEclipsePantherEgg", eggName: "Panther Egg", price: 960000000, speed: 100, base: 11500, incubMin: 450 },
];

export const PETS = {};
// ALL_EGGS guarda TODOS los huevos (datos exactos). EGGS (más abajo) es la lista que usa la calculadora.
export const ALL_EGGS = [];
// ids de pets por bioma (mismo orden que BIOME_ROWS, rank 1..5)
export const BIOME_PET_IDS = [];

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

// ─────────────────────────────────────────────────────────────
// Pets exclusivos
// ─────────────────────────────────────────────────────────────
const ancientRaccoon = PETS["Ancient_COMMON_Raccoon"];
const desertAnubis = PETS["Desert_SECRET_Anubis"];

// [EXACTO] Ascended Anubis: fusión del Anubis SECRET, base ×1.8
PETS["Fusion_AscendedAnubis"] = {
    id: "Fusion_AscendedAnubis", name: "Ascended Anubis", biome: "Desert", biomeName: "Fusión",
    egg: "AnubisEgg", rank: 5, rarity: "SECRET", speed: desertAnubis.speed,
    base: desertAnubis.base * 1.8, group: "exclusive", acquisition: "Fusión",
};

// [EXACTO] Chubby Raccoon: pet de comunidad (mismos stats que el Raccoon común)
PETS["Community_BabyRaccoon"] = {
    id: "Community_BabyRaccoon", name: "Chubby Raccoon", biome: "Community", biomeName: "Comunidad",
    egg: null, rank: 1, rarity: "COMMON", speed: ancientRaccoon.speed,
    base: ancientRaccoon.base, group: "exclusive", acquisition: "Comunidad",
};

// [EXACTO] Ancient Triton: pet de fusión (ritual "Tidevault Fusion" en Mystic Lake con 2 jugadores,
// cada uno con un Hydra SECRET). Su huevo usa el tiempo de los huevos de fusión (36000 s = 600 min).
PETS["Fusion_AncientTriton"] = {
    id: "Fusion_AncientTriton", name: "Ancient Triton", model: "AncientTriton", biome: "Lake", biomeName: "Fusión",
    egg: "AncientTritonEgg", rank: 5, rarity: "SECRET", speed: 84,
    base: 8200, group: "exclusive", acquisition: "Fusión",
};

// [EXACTO] Alicorn: pet de fusión que parte del Unicorn SECRET del bioma Fantasy.
// Del archivo: model/movement "AlicornPrismatic", velocidad 76, base 8200 $/s, huevo "AlicornEgg", exclusivo.
// Hereda bioma, rank y rareza del Unicorn (SECRET).
// El juego usa "alicornOffering" como ofrenda en la fusión; el detalle del ritual no está confirmado aquí.
PETS["Fusion_Alicorn"] = {
    id: "Fusion_Alicorn", name: "Alicorn", model: "AlicornPrismatic", biome: "Fantasy", biomeName: "Fusión",
    egg: "AlicornEgg", rank: 5, rarity: "SECRET", speed: 76,
    base: 8200, group: "exclusive", acquisition: "Fusión",
};

// [EXACTO] Nine-Tailed Fox (Kurama): fusión que parte del Kitsune SECRET del bioma Sakura.
// Del archivo: model/movement "KyubiSakura", velocidad 77, base 10200 $/s, huevo "NineTailedFoxEgg", exclusivo.
PETS["Fusion_NineTailedFox"] = {
    id: "Fusion_NineTailedFox", name: "Nine-Tailed Fox", model: "KyubiSakura", biome: "Sakura", biomeName: "Fusión",
    egg: "NineTailedFoxEgg", rank: 5, rarity: "SECRET", speed: 77,
    base: 10200, group: "exclusive", acquisition: "Fusión",
};

// [EXACTO] Dragon: fusión que parte del Phoenix SECRET del bioma Lava.
// Del archivo: model/movement "EmberthornDrake", velocidad 76.5, base 11200 $/s, huevo "DragonEgg", exclusivo.
// OJO: en el código del juego está desactivado salvo en Studio o con el atributo EnableDragonFusion,
// así que puede que aún no se pueda conseguir en el juego público.
PETS["Fusion_Dragon"] = {
    id: "Fusion_Dragon", name: "Dragon", model: "EmberthornDrake", biome: "Lava", biomeName: "Fusión",
    egg: "DragonEgg", rank: 5, rarity: "SECRET", speed: 76.5,
    base: 11200, group: "exclusive", acquisition: "Fusión",
};

// [EXACTO] Wendigo: fusión que parte del Yeti SECRET del bioma Frost.
// Ritual: 2 jugadores, cada uno sujeta su Yeti SECRET en un altar; cada Yeti se convierte en huevo.
// Del archivo: model/movement "Wendigo", velocidad 80, base 12200 $/s, huevo "WendigoEgg", exclusivo.
PETS["Fusion_Wendigo"] = {
    id: "Fusion_Wendigo", name: "Wendigo", model: "Wendigo", biome: "Frost", biomeName: "Fusión",
    egg: "WendigoEgg", rank: 5, rarity: "SECRET", speed: 80,
    base: 12200, group: "exclusive", acquisition: "Fusión",
};

// [EXACTO] Orc: fusión que parte del Golem SECRET del bioma Ancient.
PETS["Fusion_Orc"] = {
    id: "Fusion_Orc", name: "Orc", model: "Orc", biome: "Ancient", biomeName: "Fusión",
    egg: "OrcEgg", rank: 5, rarity: "SECRET", speed: 83,
    base: 19000, group: "exclusive", acquisition: "Fusión",
};

// [EXACTO] Umbra Chimera: secreto de Stock, se obtiene fusionando pets de Stock.
PETS["Fusion_UmbraChimera"] = {
    id: "Fusion_UmbraChimera", name: "Umbra Chimera", model: "UmbraChimera", biome: "Stock", biomeName: "Stock",
    egg: "UmbraChimeraEgg", rank: 5, rarity: "SECRET", speed: 102,
    base: 19000, group: "exclusive", acquisition: "Fusión",
};

// ─────────────────────────────────────────────────────────────
// Pets lunares (uno por zona)
// ─────────────────────────────────────────────────────────────
// [EXACTO] Sacados de LunarUpdate. rank 6, rareza "LUNAR".
// sale = precio de venta base (no usa la regla de $/s × 30).
[
    // [biomaId, nombre, modelo, $/s, venta, velocidad]
    ["Desert", "Eagle Owl", "EagleOwl", 14500, 6000000, 101],
    ["Lake", "Kelpie", "Kelpie", 16000, 7500000, 102],
    ["Fantasy", "Mystic Stag", "MysticStag", 17500, 9000000, 103],
    ["Sakura", "Hakutaku", "Hakutaku", 19500, 11000000, 104],
    ["Lava", "Infernal Ram", "InfernalRam", 21500, 15000000, 105],
    ["Frost", "Fenrir", "Fenrir", 24000, 17000000, 106],
    ["Ancient", "Minotaur", "Minotaur", 28000, 20000000, 107],
].forEach(([biomeId, name, model, base, sale, speed]) => {
    const b = BIOME_ROWS.find((row) => row.id === biomeId);
    const id = `Lunar_${biomeId}`;
    PETS[id] = {
        id, name, model, biome: b.id, biomeName: b.name, egg: b.eggId,
        rank: 6, rarity: "LUNAR", speed, base, sale, group: "lunar", acquisition: "Lunar",
    };
});

// ─────────────────────────────────────────────────────────────
// Huevos de fusión y especiales
// ─────────────────────────────────────────────────────────────
// [EXACTO] Los huevos de fusión incuban 36000 s = 600 min, salvo Umbra Chimera (28800 s = 480 min).
[
    ["AnubisEgg", "Anubis Egg", "Fusion_AscendedAnubis"],
    ["AncientTritonEgg", "Ancient Triton Egg", "Fusion_AncientTriton"],
    ["AlicornEgg", "Alicorn Egg", "Fusion_Alicorn"],
    ["NineTailedFoxEgg", "Nine-Tailed Fox Egg", "Fusion_NineTailedFox"],
    ["DragonEgg", "Dragon Egg", "Fusion_Dragon"],
    ["WendigoEgg", "Wendigo Egg", "Fusion_Wendigo"],
    ["OrcEgg", "Orc Egg", "Fusion_Orc"],
    ["UmbraChimeraEgg", "Umbra Chimera Egg", "Fusion_UmbraChimera", 480],
].forEach(([id, name, petId, minutes = 600]) => {
    ALL_EGGS.push({
        id, name, group: "fusion", biome: "Fusión",
        incubationMinutes: minutes, pets: [petId], hatchModel: "single",
    });
});

// [EXACTO] tiempo y cupo de los huevos especiales. El contenido lo decide el servidor.
// [PENDIENTE] pets: [] → agrega los ids de PETS que contienen cuando los sepas.
ALL_EGGS.push({
    id: "MYSTERYEgg", name: "Mystery Egg", group: "special", biome: "Especial",
    incubationMinutes: 90, perHalfDay: 11, pets: [], hatchModel: "unknown",
});
ALL_EGGS.push({
    id: "SecretEgg", name: "Secret Egg", group: "special", biome: "Especial",
    incubationMinutes: 480, perHalfDay: 5, pets: [], hatchModel: "unknown",
});

// Huevos que muestra la calculadora: solo los de bioma (los demás dan 100% o su contenido lo decide el servidor).
export const EGGS = ALL_EGGS.filter((e) => e.group === "biome");

// label = texto en español (compatibilidad). labelKey = clave para t() de i18n.js.
export const EGG_GROUPS = [
    { id: "all", label: "Todos", labelKey: "group.all" },
    { id: "biome", label: "Bioma", labelKey: "group.biome" },
    { id: "stock", label: "Stock", labelKey: "group.stock" },
    { id: "fusion", label: "Fusión", labelKey: "group.fusion" },
    { id: "special", label: "Especial", labelKey: "group.special" },
];