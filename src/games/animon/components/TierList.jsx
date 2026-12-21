import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { animonDetailPath } from "../../../routes.js";
import { RANKED, TIERS } from "../data/rating.js";
import { BADGE } from "./Anidex.jsx";

export const COLOR = { SSS: "#ff4d6d", SS: "#ff7a33", S: "#ffb627", A: "#e6e04a", B: "#6edc7d", C: "#46c8ff", D: "#8c8cff", F: "#a8a29a" };

export default function TierList({ t }) {
    const lang = useLang();
    const [finals, setFinals] = useState(false);
    const [q, setQ] = useState("");
    const nm = (a) => t("animon." + a.id, a.name);
    const has = (s) => s.toLowerCase().includes(q.trim().toLowerCase());
    const list = RANKED.filter((r) => (!finals || !r.a.evolvesTo.length) && (!q.trim() || has(nm(r.a)) || has(r.a.name)));
    return (
        <section className="rh-panel">
            <div className="rh-head">
                <h2>{t("tierlist")}</h2>
                <label className="rh-meta"><input type="checkbox" checked={finals} onChange={(e) => setFinals(e.target.checked)} /> {t("finalOnly")}</label>
            </div>
            <input className="rh-input" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
            {!list.length && <p className="rh-empty">{t("empty")}</p>}
            {TIERS.filter((tier) => !q.trim() || list.some((r) => r.tier === tier)).map((tier) => (
                <div key={tier} className="an-rank" style={{ "--c": COLOR[tier] }}>
                    <b>{tier}</b>
                    <div>
                        {list.filter((r) => r.tier === tier).map((r) => {
                            const [tc, path] = BADGE[r.a.types[0]] ?? BADGE.Normal;
                            return (
                                <Link
                                    key={r.a.id}
                                    className="rh-chip an-tl-chip"
                                    style={{ "--tc": tc }}
                                    title={`${t("total")} ${r.stats} · ${r.points.toFixed(1)} pts`}
                                    to={animonDetailPath(lang, r.a)}
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d={path} />
                                    </svg>
                                    <span>{nm(r.a)}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            ))}
        </section>
    );
}