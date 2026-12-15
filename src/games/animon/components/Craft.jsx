import { useState } from "react";
import recipes from "../data/recipes.js";
import { Tag } from "./Reference.jsx";

export default function Craft({ t }) {
    const [q, setQ] = useState("");
    const has = (s) => s.toLowerCase().includes(q.trim().toLowerCase());
    const list = recipes.filter((r) => has(r.name) || r.mats.some(([m]) => has(m)));

    return (
        <section className="rh-panel">
            <div className="rh-head">
                <h2>{t("craft")}</h2>
                <input className="rh-input rh-grow" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {!list.length && <p className="rh-empty">{t("empty")}</p>}
            <div className="an-abil">
                {list.map((r) => (
                    <article key={r.id} className="an-abil-card">
                        <h3>{r.name}</h3>
                        <Tag id={r.rarity} label={t("tier_" + r.rarity)} />
                        <span className="rh-meta">{t("cat_" + r.cat)} · {r.region}</span>
                        <p>{t("craftDesc." + r.id)}</p>
                        <b>{t("materials")}</b>
                        <ul>
                            {r.mats.map(([name, n]) => <li key={name}>{n} × {name}</li>)}
                        </ul>
                        <span className="rh-meta">
                            {t("money")}: {r.money.toLocaleString()}{r.jewels && ` · ${t("jewels")}: ${r.jewels}`}
                        </span>
                    </article>
                ))}
            </div>
        </section>
    );
}