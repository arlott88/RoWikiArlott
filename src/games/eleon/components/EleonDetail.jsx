import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { eleonPath, eleonDetailPath } from "../../../routes.js";
import eleons from "../data/eleons.js";
import moves from "../data/moves.js";
import LOCATIONS from "../data/locations.js";
import { STATS, total } from "./EleonPedia.jsx";
import { TIER_OF, TIER_COLOR, SET_OF, setAtLevel } from "../data/rating.js";
import { build } from "../data/natures.js";
import { TCtx, Panel, MoveTable, Tag, TYPE_COLOR } from "./Reference.jsx";
import EleonImage from "./EleonImage.jsx";
import RouteMap, { onMap } from "./RouteMap.jsx";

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
    // Pestaña de movimientos abierta; cada ficha empieza en los recomendados
    const [picked, setPicked] = useState({ id, tab: "set" });
    const tab = picked.id === id ? picked.tab : "set";
    const setIds = level >= maxLevel ? SET_OF[e.id] : setAtLevel(e, level);
    const setRows = setIds.map((m) => rows.find((r) => r.id === m));
    const from = eleons.filter((x) => x.evolvesTo.some((v) => v.into === e.id));
    const link = (x) => <Link className="rh-chip" to={eleonDetailPath(lang, x)}>{x.name}</Link>;
    const places = LOCATIONS[e.id] ?? [];
    const routes = [...new Set(places.map((p) => p.route).filter(Boolean))];
    const passive = (label, name) => name && (
        <div className="el-fact">
            <small>{t(label)}</small>
            <b>{t(`ability.${name}`, name)}</b>
            <p>{t(`abilityDesc.${name}`, "")}</p>
        </div>
    );
    // Primera etapa de la familia
    let root = e;
    const seen = new Set();
    while (!seen.has(root.id)) {
        seen.add(root.id);
        const prev = eleons.find((x) => x.evolvesTo.some((v) => v.into === root.id));
        if (!prev) break;
        root = prev;
    }
    const need = (v) => [v.level && `${t("level")} ${v.level}`, v.item && `${t("specialEvo")} ${t(`item.${v.item}`, v.item)}`].filter(Boolean).join(" · ");
    const card = (x, children) => (
        <Link className={`el-evo-card${x.id === e.id ? " on" : ""}`} to={eleonDetailPath(lang, x)} aria-current={x.id === e.id ? "page" : undefined}
              style={{ "--c": TYPE_COLOR[x.types.at(-1)] }}>
            <EleonImage name={x.name} size={40} />
            <span>{x.name}</span>
            {children}
        </Link>
    );
    // Muchas variantes finales (como Morfur): cuadrícula en vez de ramas apiladas
    const fan = (x) => {
        const level = x.evolvesTo[0].level;
        const same = x.evolvesTo.every((v) => v.level === level);
        return (
            <div className="el-fan">
                <div className="el-fan-root">
                    {card(x)}
                    <p>
                        <b>{x.evolvesTo.length} {t("evoForms")}</b>
                        {same && level && <span>{t("level")} {level}. </span>}
                        <span>{t("evoChoose")}</span>
                    </p>
                </div>
                <ul>
                    {x.evolvesTo.map((v) => (
                        <li key={v.into}>
                            {card(byId[v.into], (
                                <>
                                    <Tag id={byId[v.into].types.at(-1)} />
                                    <small>{v.item ? t(`item.${v.item}`, v.item) : need(v)}</small>
                                    {!same && v.item && v.level && <small>{t("level")} {v.level}</small>}
                                </>
                            ))}
                        </li>
                    ))}
                </ul>
            </div>
        );
    };
    // Cadena completa: imagen y nombre de cada etapa, con el requisito en la flecha
    const stage = (x) => (
        x.evolvesTo.length > 2 && x.evolvesTo.every((v) => !byId[v.into].evolvesTo.length) ? fan(x) : (
            <div className="el-evo">
                {card(x)}
                {x.evolvesTo.length > 0 && (
                    <div className="el-evo-next">
                        {x.evolvesTo.map((v) => (
                            <div key={v.into} className="el-evo-step">
                                <span className="el-evo-need">{need(v)}</span>
                                {stage(byId[v.into])}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )
    );

    return (
        <TCtx.Provider value={t}>
            <div className="el-detail">
                {/* Resumen: lo más consultado se ve al entrar, sin bajar */}
                <section className="el-overview">
                    <header className="el-d-head">
                        <Link className="rh-chip el-back" to={eleonPath(lang, "pedia")} aria-label={t("backPedia")} title={t("backPedia")}>←</Link>
                        <h2><small>#{e.number}</small> {e.name}</h2>
                        <span className="el-d-types">{e.types.map((x) => <Tag key={x} id={x} />)}</span>
                        <dl className="el-info">
                            <div><dt>{t("tier")}</dt><dd><Link to={eleonPath(lang, "tierlist")} style={{ color: TIER_COLOR[TIER_OF[e.id]], textDecoration: "none" }}>{TIER_OF[e.id]}</Link></dd></div>
                            <div><dt>{t("focus")}</dt><dd>{t(`focus_${focus}`)}</dd></div>
                        </dl>
                    </header>

                    <div className="el-d-grid">
                        <div className="el-d-who">
                            <EleonImage name={e.name} size={150} eager />
                            <p className="el-desc">{t(`desc.${e.id}`, e.description)}</p>
                            {e.formOf && byId[e.formOf] && <div className="rh-row">{t("formOf")} {link(byId[e.formOf])}</div>}
                        </div>

                        <div>
                            <h3>{t("baseStats")}</h3>
                            <div className="el-stats">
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
                        </div>

                        <div className="el-d-side">
                            {(e.ability || e.hidden) && (
                                <div>
                                    <h3>{t("passives")}</h3>
                                    <div className="el-facts">
                                        {passive("ability", e.ability)}
                                        {passive("hidden", e.hidden)}
                                    </div>
                                </div>
                            )}
                            <div>
                                <h3>{t("natures")}</h3>
                                <ul className="el-natures">
                                    {natures.map((n) => (
                                        <li key={n.name}>
                                            <b>{t(`nature.${n.name}`, n.name)}</b>
                                            <span className="el-mods">
                                                <span className="up">▲ {t(n.up)} +10%</span>
                                                <span className="down">▼ {t(n.down)} −10%</span>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {root.evolvesTo.length > 0 && (
                        <div className="el-d-evo">
                            <h3>{t("evolution")}</h3>
                            <div className="el-evo-scroll">{stage(root)}</div>
                        </div>
                    )}
                </section>

                <section className="rh-panel">
                    <div className="rh-head"><h2>{t("moves")}</h2></div>
                    <div className="el-tabs" role="group" aria-label={t("moves")}>
                        {[["set", t("tabSet"), setRows.length], ["all", t("tabAll"), rows.length]].map(([key, label, count]) => (
                            <button key={key} type="button" className={tab === key ? "on" : undefined} aria-pressed={tab === key}
                                    onClick={() => setPicked({ id, tab: key })}>
                                {label} ({count})
                            </button>
                        ))}
                    </div>
                    {tab === "set" ? (
                        <>
                            <p className="el-help">{t("setHelp")}</p>
                            <label className="el-level">
                                <span>{t("setLevel")}</span>
                                <b>{t("level")} {level}</b>
                                <input type="range" min="1" max={maxLevel} value={level}
                                       onChange={(ev) => setChosen({ id, level: Number(ev.target.value) })} />
                            </label>
                            <MoveTable t={t} rows={setRows} />
                        </>
                    ) : (
                        <>
                            <p className="el-help">{t("allMovesHelp")}</p>
                            <MoveTable t={t} rows={rows} marked={new Set(setIds)} />
                        </>
                    )}
                </section>

                <Panel t={t} title="location">
                    {routes.some(onMap) && <RouteMap routes={routes} here={t("here")} label={`${t("mapAlt")}: ${routes.filter(onMap).join(", ")}`} />}
                    {places.length > 0 && (
                        <ul className="el-places">
                            {places.map((p, i) => (
                                <li key={i} className={`el-place el-loc-${p.kind}`}>
                                    <div>
                                        <b>{p.route ?? t(`loc_${p.kind}`)}</b>
                                        {p.route && <small>{t(`loc_${p.kind}`)}</small>}
                                    </div>
                                    <span className="el-place-tags">
                                        {p.min && <span>{t("level")} {p.max && p.max !== p.min ? `${p.min}-${p.max}` : p.min}</span>}
                                        {p.time && <span className={`el-time-${p.time}`}>{p.time === "night" ? "☾" : "☀"} {t(`time_${p.time}`)}</span>}
                                        {p.weather && <span>{t(`weather_${p.weather}`, p.weather)}</span>}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    {!places.length && from.map((x) => <div key={x.id} className="rh-row">{t("locEvolve")} {link(x)}</div>)}
                    {!places.length && !from.length && <p className="el-desc">{t(e.formOf ? "locForm" : "locNone")}</p>}
                </Panel>
            </div>
        </TCtx.Provider>
    );
}