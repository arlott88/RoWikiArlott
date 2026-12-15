// Reglas confirmadas en AnimonData (cliente). La herencia y la especie del huevo se deciden en el servidor y no están aquí.
export const MAX_IV = 32;
export const HATCH_LEVEL = 1;
export const INCUBATORS = [["common", 2560], ["uncommon", 2048], ["rare", 1536], ["legendary", 1024], ["infinite", 1024]];

// [grado, IV mínimo, bono, color de etiqueta]
const GRADES = [["SSS", 32, 0.25, "signature"], ["S", 31, 0.15, "legendary"], ["A", 24, 0.1, "epic"], ["B", 16, 0.05, "rare"], ["C", 8, 0.02, "uncommon"], ["D", 4, 0.01, "common"], ["F", 0, 0, "common"]];
export const grade = (iv) => GRADES.find((g) => iv >= g[1]);

// Estadística final sin objeto ni habilidad; mult es el efecto de la naturaleza (1 = neutro)
export function finalStat(base, stat, iv, level, mult = 1, trained = 0) {
    const core = Math.floor(((2 * base + iv + Math.floor(trained / 4)) * level) / 100);
    const bonus = 1 + grade(iv)[2];
    if (stat === "hp") return base <= 1 ? 1 : Math.floor((core + level + 10) * bonus);
    return Math.floor((core + 5) * mult * bonus);
}

// Estimación ajustada a muy pocos huevos (2 higher, 1 lower) (no es la regla del juego).
// Los valores son diferencias respecto al padre con el IV más alto.
export const EGGS = {
    higher: { add: 1, min: -1, max: 3 },
    lower: { add: 0, min: -2, max: 2 },
};