// rating.js — set recomendado, habilidad recomendada y tier list. Es una orientación de la wiki, no oficial.
//
// Una sola puntuación (0-100) por Animon: rendimiento global estimado, no un ranking competitivo oficial.
//   50% estadísticas base y rol · 10% habilidad exclusiva · 25% movimientos · 5% sinergia · 10% tipos
// Exports: RATING (ficha individual), RANKED (clasificación única), DISTRIBUTION (Animon por tier), TIERS, TIER_CUTS.
import dex from "./anidex.js";
import moves from "./moves.js";
import abilities from "./abilities.js";
import types from "./types.js";
import { damage, utility } from "../components/Reference.jsx";

export const TIERS = ["SSS", "SS", "S", "A", "B", "C", "D", "F"];

// Puntuación mínima (0-100) para entrar en cada tier. Ajusta estos números mirando DISTRIBUTION.
export const TIER_CUTS = { SSS: 80, SS: 74, S: 68, A: 62, B: 56, C: 50, D: 46, F: 0 };
const tierOf = (points) => TIERS.find((t) => points >= TIER_CUTS[t]) ?? "F";

// Pesos (suman 100). "synergy" es la sinergia del set; "typing", ventajas y desventajas de tipos.
export const WEIGHTS = { stats: 50, ability: 10, moves: 25, synergy: 5, typing: 10 };

// Nota 1-10 de cada habilidad exclusiva en combate. Edítala si no estás de acuerdo (sin nota = 5).
const ABILITY_SCORE = {
    Absorption: 7, Adaptability: 4, AmberDischarge: 5, AntiMagic: 7, BattleSpirit: 8, BigBangDrive: 6, BloodInTheWater: 5,
    BloodManipulation: 4, BoogieWoogie: 5, ChopChopBody: 8, Cleave: 6, CleaveKing: 7, ClimaTact: 6, ColaEngine: 7,
    Confiscation: 6, ConquerorsHaki: 9, CoreSwap: 7, CursedChild: 7, CursedManipulation: 6, DarknessAbsorption: 6,
    DevilForm: 6, Devour: 7, DivergentFist: 9, DragonsFear: 8, EquivalentExchange: 6, Eternal: 8, FatherOfTheSea: 4,
    FeralFrenzy: 6, FierySkin: 6, FinalForm: 5, FishManKarate: 7, FistOfLove: 5, FullRestriction: 8, GalacticTyranny: 6,
    GeniusTrap: 7, GiantsPride: 6, GraniteBlast: 5, HeatedBlood: 6, HeavenlyAwakening: 7, HeavenlyRestriction: 6,
    HollowMask: 6, HopeOfTheFuture: 4, HundredPercentRage: 8, IceAge: 7, IdleDeathGamble: 6, IdleTransfiguration: 5,
    Infinity: 9, InheritedFlame: 7, KillingIntent: 8, KingOfGiants: 9, KnightsVow: 5, LogiaBody: 7, LoveRendezvous: 6,
    MagmaBody: 7, ManaConcealment: 6, Metavision: 5, MythicalBeastAmber: 6, NamekianRegeneration: 8,
    NationalLevelHunter: 7, Nihilism: 3, NineShadows: 5, NothingHappened: 9, Overtime: 8, PawRepel: 8, PredatorEye: 7,
    PrincesPride: 4, ProjectionSorcery: 4, Ratio: 6, RestrictedBody: 6, Restructure: 8, RubberBody: 7, Sacrifice: 6,
    ShadowClone: 7, ShinigamiEyes: 7, SniperKing: 6, SolarFlare: 6, SoulKing: 4, SpeedOfLight: 6, StarRage: 5,
    StrawDollResonance: 6, Struggler: 6, TimeRewind: 8, TitanTransformation: 9, UnlikelyMiracle: 9, VirtualMass: 8,
    WakingWrath: 6, WarriorsBlood: 6, WhateverHappens: 8, WorldsStrongestSwordsman: 7, ZombieMarking: 5,
};

// A qué tipo de Animon beneficia cada habilidad exclusiva: "physical" | "special" | "speed" | "bulk".
// Una habilidad no vale lo mismo para todos: con la etiqueta, la nota sube si el Animon encaja y baja si no.
// Rellénala según lo que hace cada habilidad (sin etiqueta = neutral). Ejemplo: Cleave: "physical".
const ABILITY_FIT = {};

// Nota 1-10 de las habilidades comunes (las que se obtienen girando). Las secretas y las de utilidad no se recomiendan.
const GENERIC_SCORE = {
    Awakened: 10, Gifted: 9, LoneWolf: 7, Finisher: 7, Vampiric: 7, SecondWind: 7, Overclock: 7, Bloodlust: 6, CorneredBeast: 6,
    Unshaken: 6, Regeneration: 6, Quickdraw: 5, BruteForce: 5, ArcaneSurge: 5, SwiftStride: 5, IronWall: 5, EmberFists: 5,
    VitalPoint: 5, BigHeart: 4, SpikedAura: 4,
};

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const isPhysical = (a) => a.baseStats.attack >= a.baseStats.spAttack;
const bulkOf = (a) => a.baseStats.hp + a.baseStats.defense + a.baseStats.spDefense;

// ---------- Habilidades ----------

// Ajusta una nota según el Animon: ofensiva física o especial, velocidad y resistencia
function fitGeneric(a, k) {
    const physical = isPhysical(a);
    let n = GENERIC_SCORE[k];
    if (k === "BruteForce") n += physical ? 2 : -3;
    if (k === "ArcaneSurge") n += physical ? -3 : 2;
    if (k === "EmberFists") n += physical ? 1 : -3;
    if (k === "SwiftStride" || k === "Overclock" || k === "Quickdraw") n += a.baseStats.speed >= 90 ? 1 : 0;
    if (["IronWall", "BigHeart", "SecondWind", "Regeneration"].includes(k)) n += bulkOf(a) < 250 ? 1 : 0;
    return n;
}

function picks(a) {
    return Object.keys(GENERIC_SCORE).filter((k) => abilities[k]).sort((x, y) => fitGeneric(a, y) - fitGeneric(a, x)).slice(0, 3);
}

// Nota de la habilidad exclusiva para ESTE Animon (1-10)
function exclusiveValue(a, key) {
    let n = ABILITY_SCORE[key] ?? 5;
    const tag = ABILITY_FIT[key];
    if (tag === "physical") n += isPhysical(a) ? 1.5 : -2;
    if (tag === "special") n += isPhysical(a) ? -2 : 1.5;
    if (tag === "speed") n += a.baseStats.speed >= 90 ? 1 : -1;
    if (tag === "bulk") n += bulkOf(a) >= 250 ? 1 : -1;
    return clamp(n, 1, 10);
}

// ---------- Tipos ----------

const NAMES = Object.keys(types);
// Las inmunidades están desactivadas en el juego: "none" hace ×0.5 (igual que en Reference.jsx)
const hit = (from, to) => {
    const r = types[from];
    if (!r) return 1;
    if (r.strong.includes(to)) return 2;
    return r.weak.includes(to) || r.none.includes(to) ? 0.5 : 1;
};
// Proxy del metajuego: cuántos Animon hay de cada tipo
const freq = Object.fromEntries(NAMES.map((n) => [n, dex.filter((x) => x.types.includes(n)).length]));
const freqSum = Object.values(freq).reduce((x, y) => x + y, 0) || 1;

// Tipos a los que golpea súper eficaz algún movimiento de la lista
const coveredBy = (list) => new Set(NAMES.filter((n) => list.some((m) => m.power > 0 && hit(m.type, n) === 2)));

// Perfil de tipos: defensa frente a los tipos más frecuentes (60%) + cobertura ofensiva con sus propios tipos (40%)
function typing(a) {
    let defense = 0;
    for (const x of NAMES) {
        const mult = a.types.reduce((m, t) => m * hit(x, t), 1);
        defense += (freq[x] / freqSum) * -Math.log2(mult);
    }
    const offense = coveredBy(a.types.map((type) => ({ type, power: 1 }))).size / NAMES.length;
    return clamp(0.5 + defense / 2) * 0.6 + offense * 0.4;
}

// ---------- Movimientos ----------

const moveById = Object.fromEntries(moves.map((m) => [m.id, m]));
// Potencia efectiva sin estadística (ya contada en las estadísticas): potencia × precisión × STAB × costes
const effective = (m, a) => damage(m, a) / (a.baseStats[m.category === "Special" ? "spAttack" : "attack"] || 1);

// 3 de daño elegidos de forma voraz (daño + cobertura nueva de tipos) + 1 de utilidad; se completa si falta alguno
function moveSet(a) {
    const known = [...new Set(a.learnset.map(([, id]) => id))].map((id) => moveById[id]).filter(Boolean);
    const hits = known.filter((m) => m.power > 0).sort((x, y) => damage(y, a) - damage(x, a));
    const top = hits[0] ? damage(hits[0], a) || 1 : 1;
    const set = [];
    while (set.length < 3) {
        const have = coveredBy(set);
        let best = null;
        let bestValue = -Infinity;
        for (const m of hits) {
            if (set.includes(m)) continue;
            const gain = [...coveredBy([m])].filter((n) => !have.has(n)).length / NAMES.length;
            const value = damage(m, a) / top + 1.5 * gain;
            if (value > bestValue) { best = m; bestValue = value; }
        }
        if (!best) break;
        set.push(best);
    }
    const tactic = known.filter((m) => !set.includes(m) && utility(m) >= 0.3).sort((x, y) => utility(y) - utility(x))[0];
    if (tactic) set.push(tactic);
    for (const m of [...hits, ...known]) if (set.length < 4 && !set.includes(m)) set.push(m);
    return set;
}

// ---------- Cálculo ----------

const total = (a) => Object.values(a.baseStats).reduce((x, y) => x + y, 0);

// Estadísticas por rol: ofensiva principal, velocidad y resistencia pesan más que la ofensiva secundaria
function roleStats(a) {
    const s = a.baseStats;
    const off = Math.max(s.attack, s.spAttack);
    const low = Math.min(s.attack, s.spAttack);
    return 1.2 * off + 0.3 * low + s.speed + 0.8 * s.hp + 0.5 * s.defense + 0.5 * s.spDefense;
}

const raw = dex.map((a) => {
    const set = moveSet(a);
    const attacks = set.filter((m) => m.power > 0).sort((x, y) => effective(y, a) - effective(x, a));
    const physical = isPhysical(a);
    const score = exclusiveValue(a, a.ability);

    // Potencia ofensiva: el mejor ataque cuenta entero, los siguientes menos
    const offense = attacks.reduce((n, m, i) => n + effective(m, a) * ([1, 0.6, 0.3][i] ?? 0.15), 0);
    const coverage = coveredBy(set).size / NAMES.length;
    const sustain = set.reduce((n, m) => n + utility(m), 0);

    // Sinergia: STAB, categoría de los ataques, prioridad/recuperación y encaje de la habilidad
    const stab = attacks.length ? attacks.filter((m) => a.types.includes(m.type)).length / attacks.length : 0;
    const aligned = attacks.length ? attacks.filter((m) => (m.category === "Special") === !physical).length / attacks.length : 0;
    const prio = set.some((m) => m.priority > 0) ? 1 : 0;
    const heals = set.some((m) => m.heal || m.drain) ? 1 : 0;
    const tag = ABILITY_FIT[a.ability];
    const abilityFit = !tag ? 0.5 : tag === "physical" ? +physical : tag === "special" ? +!physical : tag === "speed" ? +(a.baseStats.speed >= 90) : +(bulkOf(a) >= 250);
    const synergy = 0.3 * stab + 0.25 * aligned + 0.1 * prio + 0.1 * (heals && bulkOf(a) >= 250 ? 1 : 0) + 0.25 * abilityFit;

    return {
        a, set, score, picks: picks(a),
        stats: total(a),
        role: roleStats(a),
        offense, coverage, sustain, synergy,
        typing: typing(a),
        // Si la exclusiva es floja para este Animon, conviene Awakened (+8% a todas las estadísticas)
        best: score >= 6 || !abilities.Awakened ? a.ability : "Awakened",
    };
});

const max = (k) => Math.max(...raw.map((r) => r[k])) || 1;
const [maxStats, maxRole, maxOffense] = [max("stats"), max("role"), max("offense")];

const scored = raw.map((r) => {
    const parts = {
        stats: 0.5 * (r.stats / maxStats) + 0.5 * (r.role / maxRole),
        ability: (r.score - 1) / 9,
        moves: 0.55 * (r.offense / maxOffense) + 0.2 * r.coverage + 0.25 * clamp(r.sustain / 3),
        synergy: r.synergy,
        typing: r.typing,
    };
    const points = Object.entries(WEIGHTS).reduce((n, [k, v]) => n + v * parts[k], 0);
    return { ...r, parts, power: r.offense, points, tier: tierOf(points) };
});

const ranked = [...scored].sort((x, y) => y.points - x.points);

export const RATING = Object.fromEntries(ranked.map((r) => [r.a.id, r]));
export const RANKED = ranked;

// Cuántos Animon hay en cada tier: úsalo para calibrar TIER_CUTS (p. ej. console.table(DISTRIBUTION))
export const DISTRIBUTION = Object.fromEntries(TIERS.map((t) => [t, ranked.filter((r) => r.tier === t).length]));