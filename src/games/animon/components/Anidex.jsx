import { useContext, useState } from "react";
import dex, { OBTAIN } from "../data/anidex.js";
import moves from "../data/moves.js";
import abilities from "../data/abilities.js";
import { RANKED, RATING, TIERS } from "../data/rating.js";
import { COLOR as TIER_COLOR } from "./TierList.jsx";
import { COLORS, MoveTable, Panel, RankList, TCtx, Tag, damage, describe, utility } from "./Reference.jsx";

export const STATS = ["hp", "attack", "defense", "spAttack", "spDefense", "speed"];
export const total = (a) => STATS.reduce((n, s) => n + a.baseStats[s], 0);
const TYPES = [...new Set(dex.flatMap((a) => a.types))].sort();
const SECTIONS = [...new Set(dex.map((a) => a.section))];
const TIER_OF = Object.fromEntries(RANKED.map((r) => [r.a.id, r.tier]));

function TierBadge({ id }) {
    const tier = TIER_OF[id];
    return tier ? <span className="an-tierb" style={{ "--c": TIER_COLOR[tier] }}>Tier {tier}</span> : null;
}

// Color e icono (trazos SVG 24x24) de cada tipo
export const BADGE = {
    Air: ["#a0d2ff", "M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"],
    Dark: ["#8a6a5c", "M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"],
    Demon: ["#d9457f", "M5 3c0 5 2 6 4 6M19 3c0 5-2 6-4 6M6 13a6 6 0 0 0 12 0c0-6-12-6-12 0zM9 14h1M14 14h1"],
    Dragon: ["#8a63f0", "M4 20c0-9 6-15 16-16-2 3-2 4-1 6-2 0-3 1-3 2l3 2c-2 4-6 4-8 3l-1 3M14 8h.5"],
    Electric: ["#ffdc32", "M13 2 4 14h7l-1 8 9-12h-7z"],
    Fighting: ["#e0554a", "M6 11V7a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v7c0 4-3 7-7 7s-7-3-7-6v-3a2 2 0 0 1 2-1h7"],
    Fire: ["#ff5a2e", "M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 2-3 0-6 2-10z"],
    Ground: ["#c99c46", "M2 20 9 7l4 7 3-4 6 10z"],
    Ice: ["#66dcff", "M12 2v20M3 7l18 10M21 7 3 17M9 4l3 2 3-2M9 20l3-2 3 2"],
    Leaf: ["#50c850", "M5 19C3 9 10 4 20 4c0 11-6 17-15 15zM4 21 14 10"],
    Light: ["#fff08c", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"],
    Normal: ["#c4c4c4", "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"],
    Power: ["#ff8c28", "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"],
    Psychic: ["#ff64c8", "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],
    Shadow: ["#9a78c8", "M5 21V10a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2zM9 10h.5M14 10h.5"],
    Summon: ["#c478ea", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3l5 16L3 9h18L7 19z"],
    Water: ["#2e9bff", "M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"],
    Weapon: ["#b8c2d1", "M20 3h-5L5 13l6 6L21 9V4zM4 14l6 6M7 17l-4 4"],
};

// Etiqueta de tipo al estilo del juego: banda con degradado, icono a la izquierda y nombre con contorno
export function TypeLabel({ id }) {
    const t = useContext(TCtx);
    const [, path] = BADGE[id] ?? BADGE.Normal;
    return (
        <span className="an-tl" style={{ "--c": COLORS[id] ?? "#a8a29a" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={path} />
            </svg>
            {t("tag_" + id, id)}
        </span>
    );
}

function Emblem({ types }) {
    const [main, second = main] = types.map((y) => BADGE[y] ?? BADGE.Normal);
    return (
        <span className="an-emblem" style={{ "--a": main[0], "--b": second[0] }}>
            <span className="an-hex">
                <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={main[1]} />
                    </svg>
                </span>
            </span>
        </span>
    );
}

export default function Anidex({ t, open }) {
    const [q, setQ] = useState("");
    const [type, setType] = useState("");
    const [section, setSection] = useState("");
    const [sort, setSort] = useState("number");
    const [picked, setPicked] = useState([]);

    const nm = (a) => t("animon." + a.id, a.name);
    const value = (a) => (sort === "total" ? total(a) : a.baseStats[sort]);
    const list = dex.filter((a) =>
        (nm(a).toLowerCase().includes(q.toLowerCase()) || a.name.toLowerCase().includes(q.toLowerCase())) &&
        (!type || a.types.includes(type)) &&
        (!section || a.section === section));
    if (sort !== "number") list.sort((a, b) => value(b) - value(a));

    const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-3)));
    const compared = picked.map((id) => dex.find((a) => a.id === id));
    const select = (val, set, first, options, label = (o) => o) => (
        <select className="rh-input an-select" value={val} onChange={(e) => set(e.target.value)}>
            {first && <option value="">{first}</option>}
            {options.map((o) => <option key={o} value={o}>{label(o)}</option>)}
        </select>
    );

    return (
        <>
            {compared.length > 0 && (
                <section className="rh-panel">
                    <div className="rh-head"><h2>{t("compare")}</h2><button className="rh-chip" onClick={() => setPicked([])}>{t("clear")}</button></div>
                    <div className="rh-scroll">
                        <table className="rh-table">
                            <thead><tr><th>{t("stat")}</th>{compared.map((a) => <th key={a.id}>{nm(a)}</th>)}</tr></thead>
                            <tbody>
                            {[...STATS, "total"].map((s) => {
                                const vals = compared.map((a) => (s === "total" ? total(a) : a.baseStats[s]));
                                return <tr key={s}><td>{t(s)}</td>{vals.map((v, i) => <td key={i} className={vals.length > 1 && v === Math.max(...vals) ? "up" : ""}>{v}</td>)}</tr>;
                            })}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("dex")}</h2><span className="rh-meta">{list.length} / {dex.length}</span></div>
                <div className="rh-row rh-filters">
                    <input className="rh-input" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
                    {select(type, setType, t("allTypes"), TYPES, (y) => t("tag_" + y, y))}
                    {select(section, setSection, t("allSections"), SECTIONS, (s) => t("sec_" + s))}
                    {select(sort, setSort, null, ["number", "total", ...STATS], (s) => `${t("sortBy")}: ${t(s)}`)}
                </div>
                {!list.length && <p className="rh-empty">{t("empty")}</p>}
                <div className="an-grid">
                    {list.map((a) => (
                        <article key={a.id} className={`an-card${picked.includes(a.id) ? " on" : ""}`}>
                            <button className="an-open" onClick={() => open(a.id)}>
                                <Emblem types={a.types} />
                                <TierBadge id={a.id} />
                                <span className="rh-meta an-num">{a.section === "anidex" ? `#${a.number}` : t("sec_" + a.section)}</span>
                                <strong className="an-name">{nm(a)}</strong>
                                <span className="an-types">{a.types.map((y) => <TypeLabel key={y} id={y} />)}</span>
                                <span className="an-total">{t("total")} {total(a)}</span>
                            </button>
                            <label className="rh-meta an-check"><input type="checkbox" checked={picked.includes(a.id)} onChange={() => toggle(a.id)} /> {t("compare")}</label>
                        </article>
                    ))}
                </div>
            </section>
        </>
    );
}


// ---------- Probabilidad de captura (misma fórmula que CatchChance del juego) ----------

const CELLS = [
    { id: "AniCell", name: "AniCell", mod: 1 },
    { id: "LightAniCell", name: "Super Cell", mod: 2 },
    { id: "HeavyAniCell", name: "Elite Cell", mod: 3 },
    { id: "MaxCell", name: "Max Cell", mod: 2, raid: 90 },
    { id: "MasterCell", name: "Master Cell", mod: 255 },
];
// Cápsulas de tipo: todas dan x3.5 si el Animon tiene ese tipo (si no, x1)
const TYPE_CELLS = [
    { id: "PsychicCell", name: "Psychic Cell", type: "Psychic" },
    { id: "ElectricCell", name: "Electric Cell", type: "Electric" },
    { id: "ShadowCell", name: "Shadow Cell", type: "Shadow" },
    { id: "LeafCell", name: "Leaf Cell", type: "Leaf" },
    { id: "WaterCell", name: "Water Cell", type: "Water" },
    { id: "DemonCell", name: "Demon Cell", type: "Demon" },
];
const HP_STEPS = [100, 50, 25, 10, 1];
const flo = (x) => Math.floor(x * 4096) / 4096;

// rate = catchRate de la especie, hp = % de vida restante, mod = multiplicador de la cápsula, status = bono de estado
export function catchChance(rate, hp, mod, status = 1) {
    const r = Math.min(255, Math.floor(rate ?? 45));
    const H = 100;
    const a = Math.max(1, flo(flo(flo((3 * H - 2 * hp) * r * mod) / (3 * H)) * status));
    if (a >= 255) return 1;
    const b = Math.floor(65536 / (Math.floor((255 / a) ** 0.1875 * 4096) / 4096));
    return Math.min(1, (b / 65536) ** 4);
}
const pct = (c) => (c >= 1 ? "100%" : c < 0.001 ? "<0.1%" : `${(c * 100).toFixed(c < 0.1 ? 1 : 0)}%`);

function CatchTable({ t, rate, types }) {
    const [hp, setHp] = useState(50);
    const [status, setStatus] = useState(1);
    const cells = [...CELLS.slice(0, 4), ...TYPE_CELLS.filter((c) => types.includes(c.type)).map((c) => ({ ...c, mod: 3.5 })), CELLS[4]];
    return (
        <section className="rh-panel">
            <div className="rh-head"><h2>{t("catchChance", "Probabilidad de captura")}</h2><span className="rh-meta">{t("catchRate")}: {rate}</span></div>
            <div className="rh-row rh-filters">
                <label className="rh-meta">{t("catchHp", "Vida restante")}: <b>{hp}%</b>{" "}
                    <input type="range" min="1" max="100" value={hp} onChange={(e) => setHp(+e.target.value)} />
                </label>
                <select className="rh-input an-select" value={status} onChange={(e) => setStatus(+e.target.value)}>
                    <option value={1}>{t("catchNoStatus", "Sin estado")}</option>
                    <option value={1.5}>{t("catchAilment", "Parálisis / veneno / quemadura (×1.5)")}</option>
                    <option value={2.5}>{t("catchSleep", "Dormido / congelado (×2.5)")}</option>
                </select>
            </div>
            <div className="rh-scroll">
                <table className="rh-table">
                    <thead><tr><th>{t("catchCell", "Cápsula")}</th><th>×</th>{HP_STEPS.map((h) => <th key={h}>{h}%</th>)}<th>{hp}%</th></tr></thead>
                    <tbody>
                    {cells.map((c) => (
                        <tr key={c.id}>
                            <td>{c.name}</td>
                            <td>{c.mod === 255 ? "∞" : c.mod}</td>
                            {HP_STEPS.map((h) => <td key={h}>{pct(catchChance(rate, h, c.mod, status))}</td>)}
                            <td className="up">{pct(catchChance(rate, hp, c.mod, status))}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <p className="rh-meta">{t("catchNote", "Probabilidad de captura al lanzar la cápsula (las 4 sacudidas). Max Cell: tras vencer a un jefe de raid captura el 90 %; fuera de raid funciona como una Super Cell. Las cápsulas de tipo (×3.5) solo aparecen si el Animon tiene ese tipo. Quick, Timer, Dusk, Repeat, Heavy Duty y Reverse no se incluyen.")}</p>
        </section>
    );
}

// ---------- Ficha de cada Animon ----------

const byId = Object.fromEntries(dex.map((a) => [a.id, a]));
const moveById = Object.fromEntries(moves.map((m) => [m.id, m]));

export function Detail({ t, id, open }) {
    const a = byId[id];
    const rows = a.learnset.map(([level, m]) => ({ ...moveById[m], level }));
    const unique = [...new Map(rows.map((m) => [m.id, m])).values()];
    const hits = unique.filter((m) => m.power > 0).sort((x, y) => damage(y, a) - damage(x, a)).slice(0, 4);
    const tactics = unique.filter((m) => !hits.includes(m) && utility(m) >= 0.3).sort((x, y) => utility(y) - utility(x)).slice(0, 4);
    const ability = abilities[a.ability];
    const rec = RATING[id];
    const abil = (k) => ({ name: t("ability." + k, abilities[k].name), desc: t("abilityDesc." + k, abilities[k].description), tier: abilities[k].tier });
    const ways = OBTAIN[id] ?? [];
    const from = dex.filter((x) => x.evolvesTo.some((e) => e.into === id));
    const nm = (x) => t("animon." + x.id, x.name);
    const link = (x) => <button className="rh-chip" onClick={() => open(x.id)}>{nm(x)}</button>;
    const how = (e) => [e.level && `${t("level")} ${e.level}`, ...Object.entries(e.conditions ?? {}).map(([k, v]) => `${t("cond_" + k, k)}: ${t("val_" + v, v)}`)].filter(Boolean).join(", ");
    const where = (w) => {
        if (w.k === "wild") return `${t("place_" + w.place, w.place)} (${w.zone}), ${t("level")} ${w.min}–${w.max}. ${t("day")} ${w.day}%, ${t("night")} ${w.night}%`;
        if (w.k === "egg") {
            const egg = t("egg_" + w.egg, w.egg);
            return w.chance ? `${egg}: ${w.chance}%` : egg;
        }
        return `${t("raid")} ${w.stars}★`;
    };

    return (
        <>
            <div><button className="rh-chip" onClick={() => open(null)}>← {t("back")}</button></div>
            <section className="rh-panel">
                <div className="rh-head"><h2>{nm(a)}</h2><span><TierBadge id={a.id} />{a.types.map((x) => <TypeLabel key={x} id={x} />)}</span></div>
                <div className="rh-cols">
                    <div className="rh-col">
                        {[...STATS, "total"].map((s) => {
                            const v = s === "total" ? total(a) : a.baseStats[s];
                            return (
                                <div key={s} className="an-stat">
                                    <span>{t(s)}</span>
                                    <meter min="0" max={s === "total" ? 900 : 180} value={v} />
                                    <b>{v}</b>
                                </div>
                            );
                        })}
                    </div>
                    <div className="rh-col">
                        <p><b>{t("ability")}:</b> {ability ? t("ability." + a.ability, ability.name) : a.ability} {ability && <Tag id={ability.tier} label={t("tier_" + ability.tier)} />}<br /><span className="rh-meta">{ability && t("abilityDesc." + a.ability, ability.description)}</span></p>
                        <p>{t("catchRate")}: <b>{a.catchRate}</b><br />{t("baseExp")}: <b>{a.baseExp}</b></p>
                        <h3>{t("obtain")}</h3>
                        <ul>
                            {ways.map((w, i) => <li key={i}>{where(w)}</li>)}
                            {a.starter && <li>{t("starter")}</li>}
                        </ul>
                        {!ways.length && !a.starter && !from.length && <p className="rh-empty">{t("unknown")}</p>}
                        {from.map((x) => <div key={x.id} className="rh-row">{t("evolvesFrom")} {link(x)}</div>)}
                        {a.evolvesTo.map((e) => byId[e.into] && <div key={e.into} className="rh-row">{t("evolvesTo")} {link(byId[e.into])}<span className="rh-meta">{how(e)}</span></div>)}
                    </div>
                </div>
            </section>
            <CatchTable t={t} rate={a.catchRate} types={a.types} />
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("recommended")}</h2></div>
                <div className="rh-cols">
                    <div className="rh-col">
                        {ability?.tier === "signature" && (
                            <>
                                <h3>{t("exclusiveAbility")}</h3>
                                <p><b>{abil(a.ability).name}</b> <Tag id="signature" label={t("tier_signature")} /><span className="an-desc">{abil(a.ability).desc}</span></p>
                            </>
                        )}
                        <h3>{t("recAbilities")}</h3>
                        <ol className="an-top">
                            {rec.picks.map((k) => (
                                <li key={k}><b>{abil(k).name}</b><Tag id={abil(k).tier} label={t("tier_" + abil(k).tier)} /><span className="an-desc">{abil(k).desc}</span></li>
                            ))}
                        </ol>
                        <p className="rh-meta">{t("recAbilitiesNote")}</p>
                    </div>
                    <div className="rh-col">
                        <h3>{t("recMoves")}</h3>
                        <ol className="an-top">
                            {rec.set.map((m) => (
                                <li key={m.id}>
                                    <b>{t("move." + m.id, m.name)}</b><TypeLabel id={m.type} />
                                    {m.power > 0 && <span className="rh-meta an-desc">{t("power")} {m.power} · {t("accuracy")} {m.accuracy ?? 100}%</span>}
                                    <span className="an-desc">{describe(m, t)}</span>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </section>
            <div className="an-moves">
                <Panel t={t} title="moves"><MoveTable t={t} rows={rows} /></Panel>
                <section className="rh-panel">
                    <div className="rh-head"><h2>{t("useful")}</h2></div>
                    <RankList t={t} title="bestDamage" list={hits} />
                    <RankList t={t} title="bestUtility" list={tactics} />
                </section>
            </div>
        </>
    );
}