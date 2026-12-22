// rating.js — tier list de Eleon. Es una orientación de la wiki, no oficial.
// Puntuación 0-100: 50% estadísticas base · 25% pasiva · 25% tipos (ventajas y desventajas).
// Los movimientos no cuentan.
import eleons from "./eleons.js";
import CHART from "./typeChart.js";

export const TIERS = ["SSS", "SS", "S", "A", "B", "C", "D", "F"];
export const TIER_COLOR = { SSS: "#ff4d6d", SS: "#ff7a33", S: "#ffb627", A: "#e6e04a", B: "#6edc7d", C: "#46c8ff", D: "#8c8cff", F: "#a8a29a" };
export const WEIGHTS = { stats: 50, passive: 25, typing: 25 };

// Puntuación mínima para entrar en cada tier
export const TIER_CUTS = { SSS: 80, SS: 72, S: 64, A: 56, B: 47, C: 38, D: 28, F: 0 };

// Cuánto cuenta el ataque que el Eleon no usa (el menor entre físico y mágico). 0 = nada, 1 = completo
const UNUSED_ATTACK = 0.2;

function usefulStats({ hp, attack, defense, spAttack, spDefense, speed }) {
    return hp + defense + spDefense + speed + Math.max(attack, spAttack) + UNUSED_ATTACK * Math.min(attack, spAttack);
}

// Nota 1-10 de cada pasiva en combate. Es una estimación: edítala si no estás de acuerdo (sin nota = 5).
const PASSIVE_SCORE = {
    "Abrasive": 5, "Adrenaline Rush": 5, "Agile": 3, "Altruistic": 4, "Amplifier": 6,
    "Arcane Veil": 7, "Ashfall": 6, "Blistering": 5, "Brutality": 5, "Captivating": 6,
    "Cavalier Cascades": 10, "Celestial Veil": 9, "Cheerful": 7, "Chunky": 7, "Crystal Clear": 5,
    "Detox": 5, "Drench": 5, "Emergency Rations": 3, "Empathy": 4, "Enlighten": 7,
    "Extremophile": 4, "Festival Frenzy": 10, "Firepower": 7, "Flame Absorber": 7, "Floromancy": 6,
    "Flowerfall": 6, "Gale Glider": 6, "Gale Storm": 8, "Geospeed": 6, "Grow": 5,
    "Growth Absorber": 7, "High Reign": 4, "Honor Guard": 4, "Hydrate": 7, "Hydro Absorber": 7,
    "Hydrodynamic": 6, "Hyper Cannon": 7, "Ill Fortune": 3, "Ill Revital": 5, "Incendiary": 8,
    "Incompatible": 6, "Last Stand": 7, "Life Drainer": 7, "Magic Rebound": 7, "Magnified": 3,
    "Mastery": 8, "Menacing": 8, "Mirage": 7, "Natures Aura": 8, "Observant": 2,
    "Point Blank": 5, "Poisonous": 3, "Quick Wit": 8, "Radiant Absorption": 6, "Rainfall": 6,
    "Raw Power": 8, "Readjust": 3, "Recompose": 7, "Rehydrate": 4, "Resentment": 5,
    "Ricochet": 4, "Rooted Restoration": 10, "Savage": 8, "Scorch": 5, "See-through": 8,
    "Shadow Step": 7, "Sharp Teeth": 6, "Shed Away": 4, "Shock": 6, "Slasher": 6,
    "Slugger": 6, "Snatcher": 3, "Snowfall": 6, "Snowmend": 4, "Soft Served": 3,
    "Solid": 7, "Sound Veil": 3, "Starfall": 6, "Superconductor": 6, "Tenacity": 6,
    "Thermal Power": 6, "Tough Shell": 7, "Toxic Skin": 4, "Two Heads": 7, "Unfiltered": 4,
    "Unflappable": 5, "Unnerving": 8, "Versatile": 8, "Victory Lap": 7, "Weasel Out": 2,
};

const NAMES = Object.keys(CHART);

// Ventaja: tipos a los que golpea ×2 con sus propios tipos
const strongVs = (e) => NAMES.filter((n) => e.types.some((a) => CHART[a]?.[n] > 1));
// Desventaja: tipos atacantes que le hacen ×2 (o ×4 si afectan a sus dos tipos)
const weakTo = (e) => NAMES
    .map((n) => ({ type: n, mult: e.types.reduce((m, d) => m * (CHART[n][d] ?? 1), 1) }))
    .filter((w) => w.mult > 1);

// Manda la mejor pasiva (70%); la otra suma como alternativa (30%)
function passiveValue(e) {
    const n = [e.ability, e.hidden].filter(Boolean).map((p) => PASSIVE_SCORE[p] ?? 5).sort((a, b) => b - a);
    return 0.7 * n[0] + 0.3 * (n[1] ?? n[0]);
}

// Lleva los valores al rango 0-1 para que cada parte pese lo que dice WEIGHTS
const scale = (values) => {
    const lo = Math.min(...values);
    const range = Math.max(...values) - lo || 1;
    return (v) => (v - lo) / range;
};

const raw = eleons.map((e) => {
    const strong = strongVs(e);
    const weak = weakTo(e);
    return {
        e, strong, weak,
        stats: Object.values(e.baseStats).reduce((a, b) => a + b, 0),
        useful: usefulStats(e.baseStats),
        passive: passiveValue(e),
        advantage: strong.length,
        disadvantage: weak.reduce((n, w) => n + (w.mult > 2 ? 2 : 1), 0),
    };
});

const sStats = scale(raw.map((r) => r.useful));
const sPassive = scale(raw.map((r) => r.passive));
const sAdv = scale(raw.map((r) => r.advantage));
const sDis = scale(raw.map((r) => r.disadvantage));

export const RANKED = raw
    .map((r) => {
        const points =
            WEIGHTS.stats * sStats(r.useful) +
            WEIGHTS.passive * sPassive(r.passive) +
            WEIGHTS.typing * (0.5 * sAdv(r.advantage) + 0.5 * (1 - sDis(r.disadvantage)));
        return { ...r, points, tier: TIERS.find((t) => points >= TIER_CUTS[t]) ?? "F" };
    })
    .sort((a, b) => b.points - a.points);

export const TIER_OF = Object.fromEntries(RANKED.map((r) => [r.e.id, r.tier]));