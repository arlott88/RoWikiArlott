import { Fragment, createContext, useContext, useState } from "react";
import dex from "../data/anidex.js";

export const COLORS = {
    Fire: "#f2421e", Water: "#0080ff", Ice: "#66dcff", Ground: "#b48c3c", Air: "#a0d2ff", Leaf: "#50c850",
    Electric: "#ffdc32", Dragon: "#643cc8", Normal: "#b4b4b4", Summon: "#b464dc", Fighting: "#be3c32", Power: "#ff8c28",
    Weapon: "#a0aab9", Shadow: "#3c2850", Light: "#fff08c", Dark: "#50372d", Psychic: "#ff64c8", Demon: "#b93269",
    Physical: "#e8663c", Special: "#5a8cf0", Status: "#9aa0a8",
    common: "#cdd2de", uncommon: "#6edc7d", rare: "#46a0ff", epic: "#b260ff", legendary: "#ffc634", signature: "#ff6b8b", secret: "#40e0d0",
};

export const TCtx = createContext((k, fallback) => fallback ?? k);

export function Tag({ id, label }) {
    const t = useContext(TCtx);
    const color = COLORS[id] ?? "#a8a29a";
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    const ink = r * 0.299 + g * 0.587 + b * 0.114 > 140 ? "#0b0a0c" : "#f3eee2";
    return <span className="an-tag" style={{ background: color, color: ink }}>{label ?? t("tag_" + id, id)}</span>;
}

// Valor táctico de los efectos: bajar al rival, subir las propias, estados, curación y prioridad
export function utility(m) {
    let u = 0;
    for (const c of [m.statChange, ...(m.statChanges ?? [])].filter(Boolean)) {
        const gain = c.target === "self" ? c.stages : -c.stages;
        u += gain * ((c.chance ?? 100) / 100);
    }
    if (m.statusEffect) u += (/sleep|para|freez|stun/i.test(m.statusEffect) ? 2 : 1.4) * ((m.statusChance ?? 100) / 100);
    if (m.flinchChance) u += m.flinchChance / 100;
    if (m.heal) u += 3 * m.heal;
    if (m.drain) u += m.drain;
    if (m.priority > 0) u += 0.5 * m.priority;
    return u * ((m.accuracy ?? 100) / 100);
}

// Daño esperado: potencia × precisión × mismo tipo (1.5) × estadística ofensiva, con descuento por costes
export function damage(m, a) {
    const cost = (m.charge ? 0.5 : 1) * (1 - 0.5 * (m.recoilFraction ?? 0)) * (1 - 0.5 * (m.hpCostFraction ?? 0));
    return (m.power ?? 0) * ((m.accuracy ?? 100) / 100) * (a.types.includes(m.type) ? 1.5 : 1) * a.baseStats[m.category === "Special" ? "spAttack" : "attack"] * cost;
}

const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (_, k) => vars[k]);

// Descripción generada a partir de los datos del movimiento
export function describe(m, t) {
    const out = [];
    const change = (c) => {
        const n = c.stages > 0 ? `+${c.stages}` : `${c.stages}`;
        const text = fill(t(c.target === "self" ? "fx_self" : "fx_foe"), { stat: t(c.stat), n });
        return c.chance ? `${fill(t("fx_chance"), { p: c.chance })}${text}` : text;
    };
    if (m.statChange) out.push(change(m.statChange));
    (m.statChanges ?? []).forEach((c) => out.push(change(c)));
    if (m.statusEffect) out.push(fill(t("fx_" + m.statusEffect), { p: m.statusChance ?? 100 }));
    if (m.flinchChance) out.push(fill(t("fx_flinch"), { p: m.flinchChance }));
    if (m.critBonus) out.push(t("fx_crit"));
    if (m.heal) out.push(fill(t("fx_heal"), { p: Math.round(m.heal * 100) }));
    if (m.drain) out.push(fill(t("fx_drain"), { p: Math.round(m.drain * 100) }));
    if (m.recoilFraction) out.push(fill(t("fx_recoil"), { p: Math.round(m.recoilFraction * 100) }));
    if (m.hpCostFraction) out.push(fill(t("fx_hpCost"), { p: Math.round(m.hpCostFraction * 100) }));
    if (m.priority) out.push(fill(t(m.priority > 0 ? "fx_prioUp" : "fx_prioDown"), { n: m.priority > 0 ? `+${m.priority}` : m.priority }));
    if (m.target === "allAdjacent") out.push(t("fx_allAdjacent"));
    if (m.target === "allAdjacentFoes") out.push(t("fx_allFoes"));
    if (m.requiresWeapon) out.push(t("fx_weapon"));
    if (m.charge) out.push(t("fx_charge"));
    if (m.bind) out.push(t("fx_bind"));
    if (m.reversal) out.push(t("fx_reversal"));
    if (m.confuseAfter) out.push(t("fx_confuseAfter"));
    return out.length ? out.join(" ") : t("fx_none");
}

export function RankList({ t, title, list }) {
    return (
        <>
            <h3>{t(title)}</h3>
            {!list.length && <p className="rh-empty">{t("noUtility")}</p>}
            <ol className="an-top">
                {list.map((m) => (
                    <li key={m.id}>
                        <b>{t("move." + m.id, m.name)}</b><Tag id={m.type} /> <span className="rh-meta">{t("level")} {m.level}</span>
                        {m.power > 0 && <span className="rh-meta an-desc">{t("power")} {m.power} · {t("accuracy")} {m.accuracy ?? 100}%</span>}
                        <span className="an-desc">{describe(m, t)}</span>
                    </li>
                ))}
            </ol>
        </>
    );
}

export function MoveTable({ t, rows }) {
    const [openIdx, setOpenIdx] = useState(null);
    const level = rows[0]?.level !== undefined;
    const cols = [...(level ? ["level"] : []), "name", "type", "category", "power", "accuracy", "pp"];
    return (
        <div className="rh-scroll">
            <table className="rh-table">
                <thead><tr>{cols.map((c) => <th key={c}>{t(c)}</th>)}</tr></thead>
                <tbody>
                    {rows.map((m, i) => {
                        const isOpen = openIdx === i;
                        return (
                            <Fragment key={i}>
                                <tr
                                    className={`an-move-row${isOpen ? " is-open" : ""}`}
                                    onClick={() => setOpenIdx(isOpen ? null : i)}
                                    aria-expanded={isOpen}
                                >
                                    {cols.map((c) => (
                                        <td key={c}>
                                            {(c === "type" || c === "category") && m[c] ? (
                                                <Tag id={m[c]} />
                                            ) : c === "name" && m.id ? (
                                                <span className="an-move-name">
                                                    <span className="an-move-caret" aria-hidden="true">{isOpen ? "▾" : "▸"}</span>
                                                    {t("move." + m.id, m.name)}
                                                </span>
                                            ) : (
                                                m[c] ?? "—"
                                            )}
                                        </td>
                                    ))}
                                </tr>
                                {isOpen && (
                                    <tr className="an-move-desc">
                                        <td colSpan={cols.length}>{describe(m, t)}</td>
                                    </tr>
                                )}
                            </Fragment>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export function Panel({ t, title, q, setQ, children }) {
    return (
        <section className="rh-panel">
            <div className="rh-head"><h2>{t(title)}</h2>{setQ && <input className="rh-input rh-grow" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />}</div>
            {children}
        </section>
    );
}

export const match = (name, q) => name.toLowerCase().includes(q.toLowerCase());

export function AnimonPicker({ t, value, onChange }) {
    const [text, setText] = useState("");
    const [show, setShow] = useState(false);
    const an = (x) => t("animon." + x.id, x.name);
    const current = dex.find((x) => String(x.id) === value);
    const list = [...dex]
        .filter((x) => match(an(x), text) || match(x.name, text))
        .sort((x, y) => an(x).localeCompare(an(y)))
        .slice(0, 40);
    const pick = (v) => { onChange(v); setText(""); setShow(false); };
    return (
        <div className="an-picker">
            <input
                className="rh-input"
                placeholder={t("chooseAnimon")}
                value={show ? text : current ? an(current) : ""}
                onFocus={() => { setText(""); setShow(true); }}
                onChange={(e) => { setText(e.target.value); setShow(true); }}
                onBlur={() => setShow(false)}
            />
            {current && <button className="rh-chip" onClick={() => pick("")}>{t("clear")}</button>}
            {show && (
                <ul className="an-list">
                    {!list.length && <li className="rh-empty">{t("empty")}</li>}
                    {list.map((x) => (
                        <li key={x.id}>
                            <button onMouseDown={(e) => { e.preventDefault(); pick(String(x.id)); }}>{an(x)} <span className="rh-meta">#{x.id}</span></button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}