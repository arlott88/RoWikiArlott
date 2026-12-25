import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { eleonDetailPath } from "../../../routes.js";
import { RANKED, TIERS, TIER_COLOR } from "../data/rating.js";
import { TYPE_COLOR } from "./Reference.jsx";
import EleonImage from "./EleonImage.jsx";

export default function TierList({ t }) {
    const lang = useLang();
    const [finals, setFinals] = useState(false);
    const [q, setQ] = useState("");
    const [type, setType] = useState("");
    const types = [...new Set(RANKED.flatMap((r) => r.e.types))].sort();
    const names = (list) => list.map((x) => t(`tag_${x}`, x)).join(", ") || "—";
    const list = RANKED.filter((r) =>
        (!finals || !r.e.evolvesTo.length) &&
        (!type || r.e.types.includes(type)) &&
        r.e.name.toLowerCase().includes(q.trim().toLowerCase()));
    const tip = (r) => [
        `${r.points.toFixed(1)} pts · ${t("total")} ${r.stats}`,
        `${t("ability")}: ${[r.e.ability, r.e.hidden].filter(Boolean).map((p) => t(`ability.${p}`, p)).join(" / ")}`,
        `${t("advantage")} (${r.advantage}): ${names(r.strong)}`,
        `${t("disadvantage")} (${r.weak.length}): ${r.weak.map((w) => `${t(`tag_${w.type}`, w.type)}${w.mult > 2 ? " ×4" : ""}`).join(", ") || "—"}`,
        `${t("bestSet")}: ${r.moves.set.map((m) => t(`move.${m.id}`, m.name)).join(", ")}`,
        `${t("counters")}: ${r.moves.answered}/${r.weak.length}`,
    ].join("\n");

    return (
        <section className="rh-panel">
            <div className="rh-head">
                <h2>{t("tierlist")}</h2>
                <label className="rh-meta"><input type="checkbox" checked={finals} onChange={(e) => setFinals(e.target.checked)} /> {t("finalOnly")}</label>
            </div>
            <p className="el-desc">{t("tierNote")}</p>
            <div className="rh-row rh-filters">
                <input className="rh-input" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
                <select className="rh-input" aria-label={t("type")} value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="">{t("allTypes")}</option>
                    {types.map((y) => <option key={y} value={y}>{t(`tag_${y}`, y)}</option>)}
                </select>
            </div>
            {!list.length && <p className="rh-empty">{t("empty")}</p>}
            {TIERS.filter((tier) => list.some((r) => r.tier === tier)).map((tier) => (
                <div key={tier} className="el-rank" style={{ "--c": TIER_COLOR[tier] }}>
                    <b>{tier}</b>
                    <div>
                        {list.filter((r) => r.tier === tier).map((r) => (
                            <Link key={r.e.id} className="rh-chip el-tl-chip" title={tip(r)} to={eleonDetailPath(lang, r.e)}>
                                <EleonImage name={r.e.name} size={72} />
                                <span>{r.e.name}</span>
                                <em>{r.e.types.map((y) => <i key={y} style={{ background: TYPE_COLOR[y] }} title={t(`tag_${y}`, y)} />)}</em>
                            </Link>
                        ))}
                    </div>
                </div>
            ))}
        </section>
    );
}