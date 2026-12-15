import { useState } from "react";
import dex from "../data/anidex.js";
import { STATS } from "./Anidex.jsx";
import { AnimonPicker, Tag } from "./Reference.jsx";
import { EGGS, HATCH_LEVEL, INCUBATORS, MAX_IV, finalStat, grade } from "../data/breeding.js";

const empty = () => ({ id: "", ivs: [0, 0, 0, 0, 0, 0] });
const clamp = (v) => Math.min(MAX_IV, Math.max(0, Math.floor(Number(v) || 0)));
const Grade = ({ iv }) => <Tag id={grade(iv)[3]} label={grade(iv)[0]} />;

export default function Breeding({ t }) {
    const [parents, setParents] = useState(() => [empty(), empty()]);
    const [egg, setEgg] = useState("higher");
    const set = (i, patch) => setParents((all) => all.map((p, j) => (j === i ? { ...p, ...patch } : p)));
    const [a, b] = parents.map((p) => dex.find((x) => String(x.id) === p.id));
    const same = a && b && a.id === b.id;
    const rule = EGGS[egg];

    return (
        <>
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("breed")}</h2></div>
                <p>{t("bIntro")}</p>
            </section>
            <div className="an-abil">
                {parents.map((p, i) => (
                    <article key={i} className="an-abil-card">
                        <h3>{t(i ? "bParent2" : "bParent1")}</h3>
                        <AnimonPicker t={t} value={p.id} onChange={(id) => set(i, { id })} />
                        {STATS.map((k, j) => (
                            <label key={k} className="an-iv">
                                <span>IV {t(k)}</span>
                                <input className="rh-input" type="number" min="0" max={MAX_IV} value={p.ivs[j]}
                                       onChange={(e) => set(i, { ivs: p.ivs.map((v, x) => (x === j ? clamp(e.target.value) : v)) })} />
                                <Grade iv={p.ivs[j]} />
                            </label>
                        ))}
                    </article>
                ))}
            </div>
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("bResult")}{same ? `: ${t("animon." + a.id, a.name)}` : ""}</h2></div>
                <div className="rh-chips">
                    {Object.keys(EGGS).map((k) => (
                        <button key={k} className={`rh-chip an-chip${egg === k ? " on" : ""}`} onClick={() => setEgg(k)}>{k.toUpperCase()} STATS</button>
                    ))}
                </div>
                {a && b && !same && <p className="rh-empty">{t("bMixed")}</p>}
                <div className="rh-scroll">
                    <table className="rh-table">
                        <thead><tr><th>{t("stat")}</th><th>{t("bEstimate")}</th><th>{t("bRange")}</th>{same && <th>{t("level")} {HATCH_LEVEL}</th>}</tr></thead>
                        <tbody>
                        {STATS.map((k, i) => {
                            const best = Math.max(parents[0].ivs[i], parents[1].ivs[i]);
                            const iv = clamp(best + rule.add);
                            return (
                                <tr key={k}>
                                    <td>{t(k)}</td>
                                    <td>{iv} <Grade iv={iv} /></td>
                                    <td>{clamp(best + rule.min)}–{clamp(best + rule.max)}</td>
                                    {same && <td>{finalStat(a.baseStats[k], k, iv, HATCH_LEVEL)}</td>}
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            </section>
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("bIncubators")}</h2></div>
                <ul>
                    {INCUBATORS.map(([id, steps]) => (
                        <li key={id}>{t(id === "infinite" ? "bInfinite" : "tier_" + id)}: {steps.toLocaleString()} {t("bSteps")}</li>
                    ))}
                </ul>
            </section>
        </>
    );
}