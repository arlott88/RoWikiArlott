import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { animonDetailPath } from "../../../routes.js";
import abilities from "../data/abilities.js";
import dex from "../data/anidex.js";
import { COLORS, Panel, Tag, match } from "./Reference.jsx";

// Probabilidad (%) de cada rareza al girar la habilidad
const ROLL = { common: 49.9633, uncommon: 32.72, rare: 12, epic: 5, legendary: 0.25, signature: 0.0667, secret: 0 };
const pct = (n) => `${Number(n.toFixed(n < 1 ? 4 : 2))}%`;

export default function Abilities({ t }) {
    const lang = useLang();
    const [q, setQ] = useState("");
    const [tier, setTier] = useState("");
    const ab = (k, a) => t("ability." + k, a.name);
    const an = (x) => t("animon." + x.id, x.name);

    const groups = Object.keys(ROLL).map((id) => {
        const all = Object.entries(abilities)
            .filter(([, a]) => a.tier === id)
            .map(([key, a]) => ({ key, a, owners: id === "signature" ? dex.filter((x) => x.ability === key) : [] }))
            .filter((r) => id !== "signature" || r.owners.length);
        const list = all
            .filter((r) => match(ab(r.key, r.a), q) || match(r.a.name, q) || r.owners.some((x) => match(an(x), q) || match(x.name, q)))
            .sort((x, y) => ab(x.key, x.a).localeCompare(ab(y.key, y.a)));
        return { id, list, count: all.length };
    });
    const shown = groups.filter((g) => (!tier || g.id === tier) && g.list.length);

    return (
        <>
            <Panel t={t} title="abilities" q={q} setQ={setQ}>
                <div className="rh-chips">
                    <button className={`rh-chip an-chip${tier === "" ? " on" : ""}`} onClick={() => setTier("")}>{t("allTiers")}</button>
                    {groups.map((g) => (
                        <button key={g.id} style={{ "--c": COLORS[g.id] }} className={`rh-chip an-chip${tier === g.id ? " on" : ""}`} onClick={() => setTier(g.id)}>
                            {t("tier_" + g.id)} · {pct(ROLL[g.id])}
                        </button>
                    ))}
                </div>
                {!shown.length && <p className="rh-empty">{t("empty")}</p>}
            </Panel>
            {shown.map((g) => (
                <section key={g.id} className="rh-panel an-tier" style={{ "--c": COLORS[g.id] }}>
                    <div className="rh-head">
                        <h2><Tag id={g.id} label={t("tier_" + g.id)} /></h2>
                        <span className="an-pct">{g.id === "secret" ? t("noRoll") : `${pct(ROLL[g.id])} ${t("perRoll")}`}</span>
                    </div>
                    <div className="an-abil">
                        {g.list.map(({ key, a, owners }) => (
                            <article key={key} className="an-abil-card">
                                <h3>{ab(key, a)}</h3>
                                {g.id !== "secret" && g.id !== "signature" && <span className="an-pct">{pct(ROLL[g.id] / g.count)} {t("thisOne")}</span>}
                                <p>{t("abilityDesc." + key, a.description)}</p>
                                {owners.length > 0 && (
                                    <div className="rh-chips">
                                        <span className="rh-meta">{t("belongsTo")}</span>
                                        {owners.map((x) => <Link key={x.id} className="rh-chip an-chip" to={animonDetailPath(lang, x)}>{an(x)}</Link>)}
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            ))}
        </>
    );
}