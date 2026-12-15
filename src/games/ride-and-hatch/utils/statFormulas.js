// statFormulas.js — fórmulas de economía/pets copiadas de PetsvalosEconomyConfig y PetGrowth.
import { ECONOMY, SIZE_BANDS, SIZE_NAMES, SECRET_SIZE_SPEED, GROWTH, PETS, LUNAR_CHANCE, SECRET_BONUS } from "../data/gameData.js";

// Multiplicador de ingreso por tamaño: size^0.6 (1.0 = tamaño 1)
export const sizeMultiplier = (size) => Math.pow(size, ECONOMY.incomeSizeExponent);

// Multiplicador por edad. Hasta 100: 1 + 0.735*(años-1)/99.
// De 101 a 150 (pets ascendidos) se multiplica además por 1 + 0.004*(años-100).
export const ageMultiplier = (years) =>
    (1 + ECONOMY.incomeAgeBonus * (Math.min(years, ECONOMY.maxPetYears) - 1) / (ECONOMY.maxPetYears - 1))
    * (1 + ECONOMY.ascendedBonusPerYear * Math.max(0, years - ECONOMY.maxPetYears));

// production = base * size^0.6 * edad * (Primordial ? 1.5 : 1)   ($ por segundo)
export const petIncome = (pet, size = 1, years = 1, mutation) =>
    pet.base * sizeMultiplier(size) * ageMultiplier(years)
    * (mutation === "Primordial" ? ECONOMY.primordialMultiplier : 1);

// Los lunares tienen precio de venta fijo (pet.sale); el resto, producción × 30
export const petSalePrice = (pet, size = 1, years = 1, mutation) =>
    pet.sale
        ? Math.floor(pet.sale * sizeMultiplier(size))
        : Math.floor(petIncome(pet, size, years, mutation) * ECONOMY.salePriceFactor);

export const rebirthMultiplier = (rebirth) => ECONOMY.multipliersByRebirth[rebirth];

export function sizeName(size) {
    for (const s of SIZE_NAMES) {
        if (s.belowOrEqual !== undefined ? size <= s.belowOrEqual : size < s.below) return s;
    }
    return SIZE_NAMES[SIZE_NAMES.length - 1];
}

// Velocidad de montura: SECRET y LUNAR suben ×1.15 (Big) o ×1.25 (Huge).
// El Dragon usa el promedio de Alicorn y Nine-Tailed Fox.
export function rideSpeed(pet, size) {
    if (pet.id === "Fusion_Dragon") {
        return (rideSpeed(PETS.Fusion_Alicorn, size) + rideSpeed(PETS.Fusion_NineTailedFox, size)) / 2;
    }
    if ((pet.rarity === "SECRET" || pet.rarity === "LUNAR") && size !== undefined) {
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

// Recibe las 5 probabilidades (C, R, E, L, S) y devuelve 6, con el lunar al final.
// Suma SECRET_BONUS al secreto, añade LUNAR_CHANCE y reduce las otras cuatro
// en proporción para que todo siga sumando 100%.
// El lunar crece con la suerte en la misma proporción que el secreto:
// baseSecret es la probabilidad del secreto con suerte 1 (sin boost).
export function ratesWithLunar(rates, baseSecret = rates[4]) {
    const lunar = LUNAR_CHANCE * (rates[4] / baseSecret);
    const secret = rates[4] + SECRET_BONUS;
    const low = rates.slice(0, 4);
    const k = (1 - secret - lunar) / low.reduce((a, b) => a + b, 0);
    return [...low.map((r) => r * k), secret, lunar];
}

// Aplica lo mismo a las filas de la tabla de huevos y agrega la fila lunar.
export function rowsWithLunar(rows, lunarPet) {
    const byRank = [...rows].sort((a, b) => a.pet.rank - b.pet.rank);
    const base = ratesWithLunar(byRank.map((r) => r.baseChance));
    const adjusted = ratesWithLunar(byRank.map((r) => r.adjustedChance), byRank[4].baseChance);
    return [...byRank, { pet: lunarPet }].map((row, i) => ({
        ...row, baseChance: base[i], adjustedChance: adjusted[i],
    }));
}

// luckCost(nivel, rebirth) — idéntico a la función del juego
export function luckCost(level, rebirth = 0, factor = ECONOMY.luckCostFactor) {
    const mastery = ECONOMY.masteryLuckCosts[level - ECONOMY.masteryGate - 1];
    if (rebirth >= 9 && mastery) return mastery;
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