import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { eleonPath, eleonDetailPath } from "../../../routes.js";
import eleons from "../data/eleons.js";
import moves from "../data/moves.js";
import LOCATIONS from "../data/locations.js";
import { STATS, total } from "./EleonPedia.jsx";
import { TIER_OF, TIER_COLOR, SET_OF, setAtLevel } from "../data/rating.js";
import { build } from "../data/natures.js";
import { TCtx, Panel, MoveTable, Tag } from "./Reference.jsx";
import EleonImage from "./EleonImage.jsx";

const byId = Object.fromEntries(eleons.map((e) => [e.id, e]));
const moveById = Object.fromEntries(moves.map((m) => [m.id, m]));

export function Detail({ t, id }) {
    const lang = useLang();
    const e = byId[id];
    const rows = e.learnset.map(([level, m]) => ({ ...moveById[m], level, name: t(`move.${m}`, m), description: t(`moveDesc.${m}`, moveById[m]?.description) }));
    const { focus, natures } = build(e);
    // Cada movimiento del set con el primer nivel en que lo aprende
    const maxLevel = Math.max(...e.learnset.map(([level]) => level));
    // Nivel elegido; se recuerda para qué Eleon es, así otra ficha empieza con el set completo
    const [chosen, setChosen] = useState({ id, level: maxLevel });
    const level = chosen.id === id ? chosen.level : maxLevel;
    const setIds = level >= maxLevel ? SET_OF[e.id] : setAtLevel(e, level);
    const setRows = setIds.map((m) => rows.find((r) => r.id === m));
    const from = eleons.filter((x) => x.evolvesTo.some((v) => v.into === e.id));
    const link = (x) => <Link className="rh-chip" to={eleonDetailPath(lang, x)}>{x.name}</Link>;
    const places = LOCATIONS[e.id] ?? [];
    const place = (p) => [
        t(`loc_${p.kind}`),
        p.route,
        p.min && `${t("level")} ${p.max && p.max !== p.min ? `${p.min}-${p.max}` : p.min}`,
        p.time && t(`time_${p.time}`),
        p.weather && t(`weather_${p.weather}`, p.weather),
    ].filter(Boolean).join(" · ");
    const passive = (label, name) => name && (
        <p><b>{t(label)}:</b> {t(`ability.${name}`, name)}<span className="el-desc">{t(`abilityDesc.${name}`, "")}</span></p>
    );

    return (
        <TCtx.Provider value={t}>
            <div><Link className="rh-chip" to={eleonPath(lang, "pedia")}>← {t("back")}</Link></div>
            <section className="rh-panel">
                <div className="rh-head"><h2>#{e.number} {e.name}</h2><span>{e.types.map((x) => <Tag key={x} id={x} />)}</span></div>
                <dl className="el-info">
                    <div><dt>{t("tier")}</dt><dd style={{ color: TIER_COLOR[TIER_OF[e.id]] }}>{TIER_OF[e.id]}</dd></div>
                    <div><dt>{t("focus")}</dt><dd>{t(`focus_${focus}`)}</dd></div>
                </dl>
                <div className="rh-cols">
                    <div className="rh-col el-stats">
                        {[...STATS, "total"].map((s) => {
                            const v = s === "total" ? total(e) : e.baseStats[s];
                            const pct = Math.min(100, (v / (s === "total" ? 900 : 180)) * 100);
                            return (
                                <div key={s} className={`el-stat el-s-${s}`}>
                                    <span className="el-stat-lbl">{t(s)}</span>
                                    <b className="el-stat-val">{v}</b>
                                    <span className="el-stat-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="rh-col">
                        <EleonImage name={e.name} size={220} />
                        <p className="el-desc">{t(`desc.${e.id}`, e.description)}</p>
                        {passive("ability", e.ability)}
                        {passive("hidden", e.hidden)}
                        <p><b>{t("natures")}:</b>
                            {natures.map((n) => (
                                <span key={n.name} className="el-desc">{t(`nature.${n.name}`, n.name)}: +10% {t(n.up)}, −10% {t(n.down)}</span>
                            ))}
                        </p>
                        {e.formOf && byId[e.formOf] && <div className="rh-row">{t("formOf")} {link(byId[e.formOf])}</div>}
                        {from.map((x) => <div key={x.id} className="rh-row">{t("evolvesFrom")} {link(x)}</div>)}
                        {e.evolvesTo.map((v) => (
                            <div key={v.into} className="rh-row">
                                {t("evolvesTo")} {link(byId[v.into])}
                                <span className="rh-meta">{[v.level && `${t("level")} ${v.level}`, v.item && `${t("specialEvo")} ${t(`item.${v.item}`, v.item)}`].filter(Boolean).join(" · ")}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <Panel t={t} title="location">
                {places.map((p, i) => <p key={i}>{place(p)}</p>)}
                {!places.length && from.map((x) => <div key={x.id} className="rh-row">{t("locEvolve")} {link(x)}</div>)}
                {!places.length && !from.length && <p className="el-desc">{t(e.formOf ? "locForm" : "locNone")}</p>}
            </Panel>
            <Panel t={t} title="bestSet">
                <label className="rh-row">
                    {t("yourLevel")} <b>{level}</b>
                    <input type="range" min="1" max={maxLevel} value={level} style={{ flex: "1 1 160px" }}
                           onChange={(ev) => setChosen({ id, level: Number(ev.target.value) })} />
                </label>
                <MoveTable t={t} rows={setRows} />
            </Panel>
            <Panel t={t} title="moves"><MoveTable t={t} rows={rows} /></Panel>
        </TCtx.Provider>
    );
}