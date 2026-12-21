import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { animonDetailPath } from "../../../routes.js";
import dex, { OBTAIN } from "../data/anidex.js";
import abilities from "../data/abilities.js";
import types from "../data/types.js";
import { RANKED } from "../data/rating.js";
import { BADGE, TypeLabel } from "./Anidex.jsx";
import { match } from "./Reference.jsx";

const TYPE_NAMES = Object.keys(types);

function effectiveness(atk, defTypes) {
    return defTypes.reduce((mult, def) => {
        const chart = types[atk];
        if (!chart) return mult;
        if (chart.strong.includes(def)) return mult * 2;
        if (chart.weak.includes(def) || chart.none.includes(def)) return mult * 0.5;
        return mult;
    }, 1);
}

function recommendedTypes(defTypes) {
    if (!defTypes.length) return { x4: [], x2: [] };
    const x4 = [];
    const x2 = [];
    for (const atk of TYPE_NAMES) {
        const m = effectiveness(atk, defTypes);
        if (m >= 4) x4.push(atk);
        else if (m >= 2) x2.push(atk);
    }
    return { x4, x2 };
}

function recommendedAnimons(defTypes, x4, x2) {
    const good = new Set([...x4, ...x2]);
    if (!good.size) return [];
    const score = (a) => Math.max(...a.types.map((tp) => effectiveness(tp, defTypes)));
    return RANKED
        .filter((r) => !r.a.evolvesTo.length && r.a.types.some((tp) => good.has(tp)))
        .sort((a, b) => score(b.a) - score(a.a) || b.points - a.points)
        .slice(0, 4)
        .map((r) => r.a);
}

const WORLD_BOSSES = [
    {
        id: "wishing-dragon",
        name: "Wishing Dragon",
        kind: "world",
        badge: "Nv. 20",
        types: ["Dragon"],
        mechanicKey: "raidMech_wishingDragon",
        mechanicFallback: "Jefe de evento en Shibuya Shrine (Wishing Balls). Usa Wishing Meteor y Eternal Roar. Drops: WishingDragon, TM50 (15%), 50 Jewels (50%) y 2,500 Berries.",
    },
    {
        id: "sea-beast",
        name: "Sea Beast",
        kind: "world",
        badge: "Nv. 22",
        types: ["Water"],
        mechanicKey: "raidMech_seaBeast",
        mechanicFallback: "Jefe marino con ataques de área (Whirlpool, Breach, Roar). Drops: SeaBeast, SeaBeastDagger (15%), SeaBeastHelmet (15%), 50 Jewels y 2,500 Berries.",
    },
];

const RAID_ORDER = [
    { id: 124, kind: "totem" },
    { id: 125, kind: "totem" },
    { id: 174, kind: "totem" },
    { id: 173, kind: "totem" },
    { id: 169, kind: "totem" },
    { id: 171, kind: "totem" },
    { id: 138, kind: "event", stars: 5, mechKey: "raidMech_corruptedTyrant" },
    { id: 228, kind: "event", stars: 5, mechKey: "raidMech_ancientGiant" },
    { id: 246, kind: "event", stars: 5, mechKey: "raidMech_krampus" },
];

export default function Raids({ t }) {
    const lang = useLang();
    const [q, setQ] = useState("");
    const [filter, setFilter] = useState("all");

    const nm = (a) => t("animon." + a.id, a.name);

    const raidEntries = RAID_ORDER
        .map((cfg) => {
            const a = dex.find((x) => x.id === cfg.id);
            if (!a) return null;
            const raidInfo = OBTAIN[a.id]?.find((o) => o.k === "raid");
            const ab = abilities[a.ability];
            const stars = cfg.stars ?? raidInfo?.stars;
            const mechanic = cfg.mechKey
                ? t(cfg.mechKey)
                : ab
                    ? `${t("ability." + a.ability, ab.name)}: ${t("abilityDesc." + a.ability, ab.description)}`
                    : "";
            return {
                id: a.id,
                dexId: a.id,
                animon: a,
                name: nm(a),
                rawName: a.name,
                kind: cfg.kind,
                badge: stars ? `${stars}★` : t("raid"),
                types: a.types,
                mechanic,
            };
        })
        .filter(Boolean);

    const worldEntries = WORLD_BOSSES.map((b) => ({
        ...b,
        mechanic: t(b.mechanicKey, b.mechanicFallback),
    }));

    const all = [...raidEntries, ...worldEntries].filter((b) => {
        if (filter !== "all" && b.kind !== filter) return false;
        return !q.trim() || match(b.name, q) || (b.rawName && match(b.rawName, q));
    });

    return (
        <section className="rh-panel">
            <div className="rh-head">
                <h2>{t("raids")}</h2>
                <input
                    className="rh-input rh-grow"
                    type="search"
                    placeholder={t("search")}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
            </div>

            <div className="rh-chips">
                {[
                    ["all", t("allSections")],
                    ["totem", t("raidTotems")],
                    ["event", t("raidEvents")],
                    ["world", t("worldBosses")],
                ].map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        className={`rh-chip${filter === key ? " on" : ""}`}
                        onClick={() => setFilter(key)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <p className="rh-warn" role="note">{t("raidGeneralMech")}</p>

            {!all.length && <p className="rh-empty">{t("empty")}</p>}

            <div className="rh-scroll">
                <table className="rh-table an-wrap">
                    <thead>
                        <tr>
                            <th>{t("raidBoss")}</th>
                            <th>{t("type")}</th>
                            <th>{t("raidMechanic")}</th>
                            <th>{t("raidRecommendedTypes")}</th>
                            <th>{t("raidRecommendedAnimons")}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {all.map((b) => {
                            const { x4, x2 } = recommendedTypes(b.types);
                            const picks = recommendedAnimons(b.types, x4, x2);
                            return (
                                <tr key={b.id}>
                                    <td>
                                        <div className="an-raid-boss">
                                            {b.animon ? (
                                                <Link className="an-raid-link" to={animonDetailPath(lang, b.animon)}>
                                                    {b.name}
                                                </Link>
                                            ) : (
                                                <strong>{b.name}</strong>
                                            )}
                                            <span className="an-raid-star">{b.badge}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="an-raid-types">
                                            {b.types.map((tp) => <TypeLabel key={tp} id={tp} />)}
                                        </div>
                                    </td>
                                    <td className="an-raid-mech">{b.mechanic}</td>
                                    <td>
                                        <div className="an-raid-rec">
                                            {x4.length > 0 && (
                                                <div className="an-raid-group">
                                                    <span className="up">×4</span>
                                                    {x4.map((tp) => <TypeLabel key={tp} id={tp} />)}
                                                </div>
                                            )}
                                            {x2.length > 0 && (
                                                <div className="an-raid-group">
                                                    <span className="rh-gold-pill">×2</span>
                                                    {x2.map((tp) => <TypeLabel key={tp} id={tp} />)}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="an-raid-animons">
                                            {picks.map((a) => {
                                                const [tc, path] = BADGE[a.types[0]] ?? BADGE.Normal;
                                                return (
                                                    <Link
                                                        key={a.id}
                                                        className="rh-chip an-tl-chip"
                                                        style={{ "--tc": tc }}
                                                        to={animonDetailPath(lang, a)}
                                                    >
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                            <path d={path} />
                                                        </svg>
                                                        <span>{nm(a)}</span>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
