import { finalStat } from "./breeding.js";

// [nombre, sube 10%, baja 10%]
export const NATURES = [
    ["Hardy"], ["Lonely", "attack", "defense"], ["Brave", "attack", "speed"], ["Adamant", "attack", "spAttack"], ["Naughty", "attack", "spDefense"],
    ["Bold", "defense", "attack"], ["Docile"], ["Relaxed", "defense", "speed"], ["Impish", "defense", "spAttack"], ["Lax", "defense", "spDefense"],
    ["Timid", "speed", "attack"], ["Hasty", "speed", "defense"], ["Serious"], ["Jolly", "speed", "spAttack"], ["Naive", "speed", "spDefense"],
    ["Modest", "spAttack", "attack"], ["Mild", "spAttack", "defense"], ["Quiet", "spAttack", "speed"], ["Bashful"], ["Rash", "spAttack", "spDefense"],
    ["Calm", "spDefense", "attack"], ["Gentle", "spDefense", "defense"], ["Sassy", "spDefense", "speed"], ["Careful", "spDefense", "spAttack"], ["Quirky"],
];

// Estadística con una naturaleza concreta; sin índice = neutra
export function natureStat(base, stat, iv, level, nature, trained = 0) {
    const [, plus, minus] = NATURES[nature] ?? [];
    return finalStat(base, stat, iv, level, plus === stat ? 1.1 : minus === stat ? 0.9 : 1, trained);
}