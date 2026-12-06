// statFormulas.js — fórmulas de economía/pets copiadas de PetsvalosEconomyConfig y PetGrowth.
import { ECONOMY, SIZE_BANDS, SIZE_NAMES, SECRET_SIZE_SPEED, GROWTH, PETS } from "../data/gameData.js";

// Multiplicador de ingreso por tamaño: size^0.6 (1.0 = tamaño 1)
export const sizeMultiplier = (size) => Math.pow(size, ECONOMY.incomeSizeExponent);

// Multiplicador de ingreso por edad: 1 + 0.735*(años-1)/99
export const ageMultiplier = (years) =>
    1 + ECONOMY.incomeAgeBonus * (years - 1) / (ECONOMY.maxPetYears - 1);

// production = base * size^0.6 * ageMultiplier   ($ por segundo)
export const petIncome = (pet, size = 1, years = 1) =>
    pet.base * sizeMultiplier(size) * ageMultiplier(years);

export const petSalePrice = (pet, size = 1, years = 1) =>
    Math.floor(petIncome(pet, size, years) * ECONOMY.salePriceFactor);

export const rebirthMultiplier = (rebirth) => ECONOMY.multipliersByRebirth[rebirth];

export function sizeName(size) {
    for (const s of SIZE_NAMES) {
        if (s.belowOrEqual !== undefined ? size <= s.belowOrEqual : size < s.below) return s;
    }
    return SIZE_NAMES[SIZE_NAMES.length - 1];
}

// Velocidad de montura: los SECRET suben ×1.15 (Big) o ×1.25 (Huge)
export function rideSpeed(pet, size) {
    if (pet.rarity === "SECRET" && size !== undefined) {
        const k = SECRET_SIZE_SPEED[sizeName(size).name];
        if (k) return Math.round(pet.speed * k);
    }
    return pet.speed;
}

// Ingreso por banda de tamaño (usa el punto medio de cada banda)
export const incomeBySizeBand = (pet, years = 1) =>
    SIZE_BANDS.map((b) => {
        const mid = (b.min + b.max) / 2;
        return { ...b, mid, name: sizeName(mid).name, mult: sizeMultiplier(mid), income: petIncome(pet, mid, years) };
    });

// Multiplicador esperado de tamaño de un pet recién nacido
export const expectedSizeMultiplier = () =>
    SIZE_BANDS.reduce((acc, b) => acc + b.chance * sizeMultiplier((b.min + b.max) / 2), 0);

// Ingreso esperado de un pet recién nacido, promediando las bandas de tamaño
export const expectedNewbornIncome = (pet) =>
    SIZE_BANDS.reduce((acc, b) => acc + b.chance * petIncome(pet, (b.min + b.max) / 2, 1), 0);

// XP que falta para pasar de `years` a `years+1`
export const xpToNextYear = (years) => GROWTH.xpToNextYear(years);

// luckCost(nivel, rebirth) — idéntico a la función del juego
export function luckCost(level, rebirth = 0, factor = ECONOMY.luckCostFactor) {
    if (level === 2 && rebirth === 0) return 791;
    const v = Math.max(0, level - 2);
    const raw = v * 1400 + 8000 + v ** 2 * 170 + v ** 3 * 2;
    let mult = 1 + factor * rebirth;
    if (rebirth === 0 && level <= 30) mult = 0.225;
    return Math.round((raw * mult) / 100) * 100;
}

// Costo total de subir de nivel `from` a `to`
export function luckUpgradeTotal(from, to, rebirth) {
    let total = 0;
    for (let l = from + 1; l <= to; l++) total += luckCost(l, rebirth);
    return total;
}

export const maxLuck = (rebirth) => ECONOMY.luckCaps[rebirth];

export const allPets = () => Object.values(PETS);