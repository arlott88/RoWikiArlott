// rating.js — tier list de Eleon. Es una orientación de la wiki, no oficial.
// Puntuación 0-100: 40% estadísticas · 25% pasiva · 25% movimientos · 10% tipos.
// Todas las escalas usan referencias fijas: añadir un Eleon no cambia la nota de los demás.
import eleons from "./eleons.js";
import CHART from "./typeChart.js";
import moves from "./moves.js";
import META from "./moveMeta.js";
import { build } from "./natures.js";

export const TIERS = ["SSS", "SS", "S", "A", "B", "C", "D", "F"];
export const TIER_COLOR = { SSS: "#ff4d6d", SS: "#ff7a33", S: "#ffb627", A: "#e6e04a", B: "#6edc7d", C: "#46c8ff", D: "#8c8cff", F: "#a8a29a" };
export const WEIGHTS = { stats: 40, passive: 25, moves: 25, typing: 10 };

// Puntuación mínima para entrar en cada tier
export const TIER_CUTS = { SSS: 74.7, SS: 67.5, S: 63.6, A: 57.4, B: 52.4, C: 46.7, D: 38.9, F: 0 };

// Ajuste manual opcional para casos extremos, de -5 a +5 puntos. Ejemplo: "Vinuki": -3
const MOVE_BONUS = {};

// Cuánto cuenta el ataque que el Eleon no usa (el menor entre físico y mágico). 0 = nada, 1 = completo
const UNUSED_ATTACK = 0.2;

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
const moveById = Object.fromEntries(moves.map((m) => [m.id, m]));
const clamp = (x) => Math.min(1, Math.max(0, x));
const scale = (x, lo, hi) => clamp((x - lo) / (hi - lo));

// ---------- Estadísticas ----------

function statsValue({ hp, attack, defense, spAttack, spDefense, speed }) {
    const offense = (Math.max(attack, spAttack) + UNUSED_ATTACK * Math.min(attack, spAttack)) / (1 + UNUSED_ATTACK);
    // Resistencia: PS y defensas se multiplican, así que tener solo una de las dos vale menos
    const bulk = Math.sqrt((hp * (defense + spDefense)) / 2);
    // Velocidad: curva en S alrededor de 75 (la mediana); cerca de ahí cada punto decide más quién pega primero
    const fast = 1 / (1 + Math.exp(-(speed - 75) / 18));
    return 0.4 * scale(offense, 20, 150) + 0.35 * scale(bulk, 30, 130) + 0.25 * fast;
}

// ---------- Movimientos ----------

const learned = (e) => [...new Set(e.learnset.map(([, id]) => id))].map((id) => moveById[id]).filter(Boolean);
// Un ataque de la categoría que no usa vale la mitad
const fits = (m, focus) => focus === "mixed" || (m.category === "Physical") === (focus === "physical");

// Repertorio: 70% el mejor set de 4 (lo que se usa en combate) + 30% la amplitud (planes B)
const SET_WEIGHT = 0.7;

// ---------- Poder real de los ataques ----------

// Golpes por uso. Los de 2 a 5 cuentan como 3, para no sobrevalorarlos
const HITS = { "Double Sting": 2, "Laser Eyes": 2, "Bi-Icicle": 2, "Flurry Punch": 3, "Draconic Flurry": 3, "Gravelrocks": 3, "Pellet Pelt": 3, "Spine Shot": 3 };
// Poder variable, con criterio estricto. Strike Back solo responde a golpes físicos recibidos, así que no cuenta.
// Thousand Cuts dobla al repetirlo, pero exige no fallar ni cambiar de ataque.
// Los que doblan con una condición (Nature Pulse, Lethal Dosage, Torment, Vengeance) cuentan con su poder base.
const FIXED_POWER = { "Strike Back": 0, "Thousand Cuts": 50 };
// Un ataque con menos valor que esto no sirve como respuesta a una debilidad
const MIN_COUNTER = 40;

// Poder esperado de un uso, con la precisión incluida
function expectedPower(m) {
    const accuracy = (m.accuracy ?? 100) / 100;
    // Furious Fists golpea hasta 10 veces y se corta al primer fallo
    if (m.id === "Furious Fists") return m.power * Array.from({ length: 10 }, (_, i) => accuracy ** (i + 1)).reduce((a, b) => a + b, 0);
    return (FIXED_POWER[m.id] ?? m.power ?? 0) * (HITS[m.id] ?? 1) * accuracy;
}

// ---------- Preferencias del set recomendado ----------

// Solo aguantan un turno: alargan el combate, así que no entran en el set
const STALL = new Set(["Guard Up", "Stone Wall", "Wind Barrier", "Hard Shell"]);

// Movimientos de estado que suben stats propios. La mejora sirve también contra el siguiente rival
const SELF_BOOST = {
    "Determination": { atk: "physical", def: true }, "Toughen Up": { atk: "physical", def: true },
    "Enchantment": { atk: "magical", def: true }, "Flutter Dance": { atk: "magical", def: true },
    "Now or Never": { atk: "both", def: true }, "All Out": { atk: "both" },
    "Rally": { atk: "physical" }, "Strength Ritual": { atk: "physical" },
    "Glamour": { atk: "magical" }, "Power Ritual": { atk: "magical" }, "Meditation": { atk: "magical" },
    "Bulk": { def: true }, "Iron Clad": { def: true }, "Crystallize": { def: true },
    "Serenity": { def: true }, "Splash About": { def: true },
    "Haywire": {}, "Scuttle": {},
};

// Movimientos que bajan la defensa del rival: acercan la victoria
const BREAKS_DEFENSE = { "Endear": "physical", "Cuddle": "physical", "Bully": "both" };
const SPEED = new Set(["Haywire", "Scuttle", "Down Coat", "Webbing", "Tripwire"]);
// Estados que desgastan o frenan al rival: ayudan a ganar antes
const AILMENT = new Set(["Static Shock", "Ignite", "Toxic Mist", "Envenomate", "Poison Shards", "Hoarfrost", "Drowsy Spell"]);
// Solo retrasan: bajar el ataque rival, curarse o protegerse
const DELAY = new Set(["Bellow", "Hiss", "Doze Off", "Aid", "Mend", "Forcefield", "Mystic Shield", "Thermal Shield", "Magic Mirror", "Ward", "Purify", "Warm Aura"]);

// Prioridad del movimiento de estado: subir ataque > bajar defensa rival > paralizar, envenenar o quemar > velocidad > otro estado > solo retrasar
function statusRank(m, focus) {
    const fitsFocus = (kind) => kind === "both" || focus === "mixed" || kind === focus;
    const boost = SELF_BOOST[m.id];
    if (boost?.atk && fitsFocus(boost.atk)) return boost.def ? 5.5 : 5;
    if (BREAKS_DEFENSE[m.id] && fitsFocus(BREAKS_DEFENSE[m.id])) return 4;
    if (AILMENT.has(m.id)) return 3;
    if (SPEED.has(m.id)) return 2.5;
    // Memento Mori te debilita; subir defensa o un ataque que no usa tampoco ayuda a ganar
    if (m.id === "Memento Mori") return 0;
    return boost || BREAKS_DEFENSE[m.id] || DELAY.has(m.id) ? 1 : 2;
}

function movepool(e, weak) {
    const { focus } = build(e);
    const known = learned(e);
    // Un ataque vale según la estadística que usa, comparada con la mejor del Eleon
    const { attack, spAttack } = e.baseStats;
    const statRatio = (m) => (m.category === "Physical" ? attack : spAttack) / Math.max(attack, spAttack);
    const value = (m) => expectedPower(m) * (e.types.includes(m.type) ? 1.5 : 1) * statRatio(m) * (META[m.id]?.cost ?? 1);

    // De cada tipo de ataque solo queda el más fuerte para este Eleon
    const strongest = {};
    for (const m of known) {
        if (m.category !== "Status" && value(m) > 0 && (!strongest[m.type] || value(m) > value(strongest[m.type]))) strongest[m.type] = m;
    }
    const pool = known.filter((m) => m.category === "Status" || strongest[m.type] === m);

    // Mide una lista de movimientos: debilidades que contraataca, cobertura y tipos de utilidad
    const measure = (list) => {
        const attacks = list.filter((m) => value(m) > 0);
        const hits = (type, min = 0) => attacks.some((m) => value(m) >= min && CHART[m.type]?.[type] > 1);
        const answered = weak.filter((w) => hits(w.type, MIN_COUNTER)).length;
        const values = attacks.map(value).sort((a, b) => b - a);
        return {
            answered,
            counter: weak.length ? answered / weak.length : 1,
            coverage: NAMES.filter((type) => hits(type)).length / NAMES.length,
            // prioridad, estados, subir stats, bajar stats, curación y protección
            utility: new Set(list.flatMap((m) => META[m.id]?.utility ?? [])).size,
            // fuerza de sus dos mejores ataques
            power: values.slice(0, 2).reduce((n, v) => n + scale(v, 40, 200), 0) / 2,
            // desempate: entre opciones iguales gana la que pega más fuerte
            total: values.reduce((n, v) => n + v, 0),
        };
    };
    const setScore = (list) => {
        const m = measure(list);
        // En 4 espacios, 3 tipos de utilidad ya es un set completo
        return 0.35 * m.counter + 0.15 * m.coverage + 0.3 * m.power + 0.2 * Math.min(1, m.utility / 3) + m.total / 100000;
    };
    const bestOf = (list, score) => list.reduce((best, x) => (score(x) > score(best) ? x : best));

    // Primero se arma el set eligiendo cada vez el movimiento que más lo mejora
    const first = [];
    while (first.length < 4) {
        const options = pool.filter((m) => !first.includes(m) && !STALL.has(m.id));
        if (!options.length) break;
        first.push(bestOf(options, (m) => setScore([...first, m])));
    }

    // El apoyo se decide por los ataques que quedan en el set: si la mayoría son físicos, subida física, y viceversa
    const setFocus = (list) => {
        const attacks = list.filter((m) => m.category !== "Status");
        const physical = attacks.filter((m) => m.category === "Physical").length;
        const magical = attacks.length - physical;
        return physical > magical ? "physical" : magical > physical ? "magical" : focus;
    };
    // Tres ataques primero, para saber si el set es sobre todo físico o mágico
    const set = first.filter((m) => m.category !== "Status");
    const spare = () => pool.filter((m) => !set.includes(m) && m.category !== "Status" && value(m) > 0);
    while (set.length < 3 && spare().length) set.push(bestOf(spare(), (m) => setScore([...set, m])));
    // Si no le alcanzan los tipos, se repite uno con su siguiente mejor ataque
    const repeats = () => known.filter((m) => !set.includes(m) && m.category !== "Status" && value(m) > 0);
    while (set.length < 3 && repeats().length) set.push(bestOf(repeats(), value));
    while (set.length > 3) set.splice(bestOf(set.map((_, i) => i), (i) => setScore(set.toSpliced(i, 1))), 1);
    // El cuarto espacio es para el movimiento de estado que más acerque la victoria
    const statuses = pool.filter((m) => m.category === "Status" && !STALL.has(m.id));
    if (statuses.length) {
        const rank = (m) => statusRank(m, setFocus(set));
        const top = Math.max(...statuses.map(rank));
        set.push(bestOf(statuses.filter((m) => rank(m) === top), (m) => setScore([...set, m])));
    }
    if (set.length < 4 && spare().length) set.push(bestOf(spare(), (m) => setScore([...set, m])));
    // Si aprende muy pocos movimientos, se completa con lo que haya
    set.push(...known.filter((m) => !set.includes(m) && !STALL.has(m.id)).slice(0, 4 - set.length));

    const all = measure(known);
    const breadth = (all.counter + all.coverage + Math.min(1, all.utility / 6)) / 3;
    // La nota usa el set antes de los ajustes de apoyo
    const rated = setScore(first);
    // En los resistentes, Drain Seed es el movimiento de estado preferido: cura y desgasta a la vez
    const seed = known.find((m) => m.id === "Drain Seed");
    const { hp, defense, spDefense } = e.baseStats;
    const tanky = scale(Math.sqrt((hp * (defense + spDefense)) / 2), 30, 130) > scale(Math.max(attack, spAttack), 20, 150);
    const slot = set.findIndex((m) => m.category === "Status");
    if (seed && tanky && slot >= 0 && !set.includes(seed)) set[slot] = seed;

    return {
        set,
        answered: measure(set).answered,
        score: SET_WEIGHT * rated + (1 - SET_WEIGHT) * breadth,
    };
}

// ---------- Pasivas ----------

// Pasivas que potencian movimientos con un rasgo, una categoría o un tipo concretos
const NEEDS_TRAIT = { "Sharp Teeth": "Bite", "Slasher": "Slash", "Slugger": "Punch", "Hyper Cannon": "Blast", "Savage": "Contact", "Life Drainer": "Contact", "Amplifier": "Sound" };
const NEEDS_CATEGORY = { "Thermal Power": "Physical", "Point Blank": "Magical", "Floromancy": "Magical" };
const NEEDS_TYPE = { "Grow": "Flora", "Scorch": "Fire", "Drench": "Water", "Firepower": "Basic", "Enlighten": "Basic" };
// Pasivas que dependen de un campo: cuentan completas solo si el propio Eleon puede crearlo
const NEEDS_FIELD = {
    "Geospeed": "Lay Waste", "Hydrodynamic": "Flooding", "Rehydrate": "Flooding",
    "Floromancy": "Cultivate", "Thermal Power": "Wildfire", "Snowmend": "Snowstorm",
};

// Valor de una pasiva EN ESTE Eleon (0-1): nota general ajustada a sus ataques
function passiveFor(e, name) {
    const known = learned(e);
    const { focus } = build(e);
    let fit = 1;
    const boosted = (test) => {
        const n = known.filter((m) => m.power > 0 && test(m)).length;
        return n >= 2 ? 1 : n === 1 ? 0.8 : 0.4;
    };
    if (NEEDS_TRAIT[name]) fit *= boosted((m) => META[m.id]?.traits.includes(NEEDS_TRAIT[name]));
    if (NEEDS_TYPE[name]) fit *= boosted((m) => m.type === NEEDS_TYPE[name]);
    const category = NEEDS_CATEGORY[name];
    if (category && focus !== "mixed" && (category === "Physical") !== (focus === "physical")) fit *= 0.5;
    const setter = NEEDS_FIELD[name];
    if (setter && !known.some((m) => m.id === setter)) fit *= 0.6;
    return (((PASSIVE_SCORE[name] ?? 5) - 1) / 9) * fit;
}

// Cuenta la mejor pasiva; la segunda solo suma un poco si es buena y nunca resta
function passiveValue(e) {
    const [best = 0.45, other = 0] = [e.ability, e.hidden].filter(Boolean).map((p) => passiveFor(e, p)).sort((a, b) => b - a);
    return clamp(best + 0.15 * Math.max(0, other - 0.45));
}

// ---------- Tipos ----------

// Multiplicador que recibe de cada tipo atacante
const taken = (e) => NAMES.map((n) => ({ type: n, mult: e.types.reduce((m, d) => m * (CHART[n][d] ?? 1), 1) }));

// Castigo por debilidad y premio (negativo) por resistencia o inmunidad
const DEFENSE_COST = { 4: 2.5, 2: 1, 1: 0, 0.5: -0.5, 0.25: -0.75, 0: -1 };

// Pasivas que anulan o reducen a la mitad los ataques de un tipo
const PASSIVE_GUARD = {
    "Detox": { Toxic: 0 }, "Flame Absorber": { Fire: 0 }, "Gale Glider": { Air: 0 }, "Growth Absorber": { Flora: 0 },
    "Hydrate": { Water: 0 }, "Hydro Absorber": { Water: 0 }, "Incendiary": { Fire: 0 }, "Radiant Absorption": { Fairy: 0 },
    "Chunky": { Fire: 0.5, Frost: 0.5 },
};

// Puntaje defensivo (menor es mejor). Con dos pasivas se promedia, porque solo una está activa
function defenseCost(e, received) {
    const cost = (guard = {}) => received.reduce((n, w) => {
        const g = guard[w.type];
        const mult = g === undefined ? w.mult : w.mult * g;
        return n + (DEFENSE_COST[mult] ?? 0);
    }, 0);
    const options = [e.ability, e.hidden].filter(Boolean).map((p) => cost(PASSIVE_GUARD[p]));
    return options.length ? options.reduce((a, b) => a + b, 0) / options.length : cost();
}

// ---------- Cálculo ----------

export const RANKED = eleons
    .map((e) => {
        const received = taken(e);
        const weak = received.filter((w) => w.mult > 1);
        const strong = NAMES.filter((n) => e.types.some((a) => CHART[a]?.[n] > 1));
        const pool = movepool(e, weak);
        const typing = 0.35 * scale(strong.length, 0, 8) + 0.65 * (1 - scale(defenseCost(e, received), -6, 7));
        const points =
            WEIGHTS.stats * statsValue(e.baseStats) +
            WEIGHTS.passive * passiveValue(e) +
            WEIGHTS.moves * pool.score +
            WEIGHTS.typing * typing +
            (MOVE_BONUS[e.name] ?? 0);
        return {
            e, strong, weak, points,
            stats: Object.values(e.baseStats).reduce((a, b) => a + b, 0),
            advantage: strong.length,
            moves: pool,
            tier: TIERS.find((t) => points >= TIER_CUTS[t]) ?? "F",
        };
    })
    .sort((a, b) => b.points - a.points);

export const TIER_OF = Object.fromEntries(RANKED.map((r) => [r.e.id, r.tier]));

export const SET_OF = Object.fromEntries(RANKED.map((r) => [r.e.id, r.moves.set.map((m) => m.id)]));