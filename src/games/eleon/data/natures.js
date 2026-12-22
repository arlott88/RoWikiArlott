// Naturalezas del juego (SheetOutput_EleonNature). Cada una sube 10% una stat y baja 10% otra.
const NATURES = {
    Sprightly: { up: "speed", down: "spAttack" },
    Gritty: { up: "attack", down: "spAttack" },
    Focused: { up: "attack", down: "speed" },
    Restless: { up: "speed", down: "attack" },
    Imaginative: { up: "spAttack", down: "attack" },
    Brooding: { up: "spAttack", down: "speed" },
    Inspired: { up: "speed", down: "defense" },
    Skittish: { up: "speed", down: "spDefense" },
};

// Recomendación de la wiki según las stats base: ataque dominante y velocidad
const PICKS = {
    physical: { fast: ["Sprightly", "Gritty"], slow: ["Gritty", "Focused"] },
    magical: { fast: ["Restless", "Imaginative"], slow: ["Imaginative", "Brooding"] },
    mixed: { fast: ["Inspired", "Skittish"], slow: ["Focused", "Brooding"] },
};

export function build(e) {
    const { attack, spAttack, speed } = e.baseStats;
    const focus = Math.abs(attack - spAttack) < 10 ? "mixed" : attack > spAttack ? "physical" : "magical";
    return { focus, natures: PICKS[focus][speed >= 65 ? "fast" : "slow"].map((name) => ({ name, ...NATURES[name] })) };
}