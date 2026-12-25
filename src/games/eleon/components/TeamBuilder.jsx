import { useEffect, useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { eleonDetailPath } from "../../../routes.js";
import { RANKED, TIER_COLOR } from "../data/rating.js";
import CHART from "../data/typeChart.js";
import moves from "../data/moves.js";
import { TCtx, Tag, TYPE_COLOR } from "./Reference.jsx";
import EleonImage from "./EleonImage.jsx";

const TYPES = Object.keys(CHART);
const KEY = "eleon-team";
const EMPTY = [null, null, null, null, null, null];
const BY_ID = new Map(RANKED.map((r) => [r.e.id, r]));
const MOVE = new Map(moves.map((m) => [m.id, m]));
const NAMED = [...RANKED].sort((a, b) => a.e.name.localeCompare(b.e.name));

const TEXT = {
    es: {
        title: "Armar equipo", note: "Elige hasta 6 Eleon. Cada uno empieza con los movimientos recomendados y puedes cambiarlos. La cobertura cuenta los ataques súper efectivos; la defensa usa solo los tipos, sin pasivas.",
        pick: "Elegir Eleon…", move: "Movimiento", rec: "Usar recomendados", remove: "Quitar", clear: "Vaciar equipo",
        covers: "Súper efectivo contra", moves: "Movimientos", isRec: "Recomendados", weakCount: (w, r) => `${w} débil${w === 1 ? "" : "es"}, ${r} resiste${r === 1 ? "" : "n"}`, none: "Ninguno", summary: "Resumen del equipo", covered: "Tipos cubiertos",
        missing: "Sin ventaja contra", weak: "Cuidado contra", safe: "Sin puntos débiles claros",
        advice: "Recomendaciones", replace: (n, types) => `Cambia a ${n}: repite tipo ${types}. Opciones:`,
        add: "Para los huecos libres:", ok: "No hay tipos repetidos.", gain: "cubre además", noResults: "Sin resultados",
    },
    en: {
        title: "Team builder", note: "Pick up to 6 Eleon. Each one starts with the recommended moves and you can change them. Coverage counts super effective attacks; defense uses types only, no passives.",
        pick: "Choose an Eleon…", move: "Move", rec: "Use recommended", remove: "Remove", clear: "Clear team",
        covers: "Super effective against", moves: "Moves", isRec: "Recommended", weakCount: (w, r) => `${w} weak, ${r} resist`, none: "None", summary: "Team summary", covered: "Types covered",
        missing: "No advantage against", weak: "Watch out for", safe: "No clear weak spots",
        advice: "Suggestions", replace: (n, types) => `Replace ${n}: repeats ${types} type. Options:`,
        add: "For the empty slots:", ok: "No repeated types.", gain: "also covers", noResults: "No results",
    },
};

const recommended = (r) => [0, 1, 2, 3].map((i) => r.moves.set[i]?.id ?? "");
const learnable = (r) => [...new Set(r.e.learnset.map(([, id]) => id))].filter((id) => MOVE.has(id)).sort();

// Tipos contra los que algún ataque de la lista es súper efectivo
const coverage = (ids) => TYPES.filter((type) =>
    ids.some((id) => MOVE.get(id)?.power > 0 && CHART[MOVE.get(id).type]?.[type] > 1));

const taken = (e, type) => e.types.reduce((n, d) => n * (CHART[type]?.[d] ?? 1), 1);

// 3 opciones sin repetir tipo, priorizando tier alto y lo que le falta al equipo
function suggest(others, used) {
    const types = new Set(others.flatMap((m) => m.r.e.types));
    const have = new Set(others.flatMap((m) => coverage(m.moves)));
    return RANKED
        .filter((r) => !r.e.evolvesTo.length && !used.has(r.e.id) && !r.e.types.some((y) => types.has(y)))
        .map((r) => ({ r, gain: coverage(recommended(r)).filter((y) => !have.has(y)) }))
        .sort((a, b) => (b.r.points + 3 * b.gain.length) - (a.r.points + 3 * a.gain.length))
        .slice(0, 3);
}

// Ignora mayúsculas y tildes
const clean = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

// Campo "Elegir Eleon": se escribe para filtrar y se elige de la lista
function EleonPicker({ value, used, placeholder, label, empty, onChoose }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState("");
    const [active, setActive] = useState(0);
    const selected = BY_ID.get(value);
    const query = clean(q);
    const list = NAMED.filter((x) => clean(x.e.name).includes(query));

    const start = () => { setOpen(true); setQ(""); setActive(0); };
    const pick = (x) => {
        if (!x || (used.has(x.e.id) && x.e.id !== value)) return;
        onChoose(x.e.id);
        setOpen(false);
    };
    const onKeyDown = (e) => {
        if (e.key === "Escape") return setOpen(false);
        if (e.key !== "Enter" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        if (!open) return start();
        if (e.key === "Enter") return pick(list[active]);
        const next = Math.max(0, Math.min(list.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)));
        setActive(next);
        e.currentTarget.nextElementSibling?.children[next]?.scrollIntoView({ block: "nearest" });
    };

    return (
        <div className="el-picker">
            <input
                className="rh-input" role="combobox" aria-expanded={open} aria-label={label} autoComplete="off"
                placeholder={selected && !open ? "" : placeholder}
                value={open ? q : selected ? `${selected.e.name} (${selected.tier})` : ""}
                onFocus={start} onClick={() => !open && start()} onBlur={() => setOpen(false)} onKeyDown={onKeyDown}
                onChange={(e) => { setOpen(true); setQ(e.target.value); setActive(0); }}
            />
            {open && (
                // preventDefault evita que el campo pierda el foco antes del clic
                <ul role="listbox" onMouseDown={(e) => e.preventDefault()}>
                    {list.map((x, i) => {
                        const taken = used.has(x.e.id) && x.e.id !== value;
                        return (
                            <li key={x.e.id} role="option" aria-selected={i === active} aria-disabled={taken} onClick={() => pick(x)}>
                                <EleonImage name={x.e.name} size={24} />
                                <span>{x.e.name}</span>
                                <b style={{ color: TIER_COLOR[x.tier] }}>{x.tier}</b>
                            </li>
                        );
                    })}
                    {!list.length && <li aria-disabled="true">{empty}</li>}
                </ul>
            )}
        </div>
    );
}

// Guarda solo datos válidos (por si cambian los Eleon o sus movimientos)
function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return EMPTY.map((_, i) => {
            const r = BY_ID.get(saved?.[i]?.id);
            if (!r) return null;
            const known = new Set(learnable(r));
            return { id: r.e.id, moves: [0, 1, 2, 3].map((j) => (known.has(saved[i].moves?.[j]) ? saved[i].moves[j] : "")) };
        });
    } catch {
        return EMPTY;
    }
}

export default function TeamBuilder({ t }) {
    const lang = useLang();
    const s = TEXT[lang] ?? TEXT.es;
    const [team, setTeam] = useState(EMPTY);
    const [active, setActive] = useState(0);

    useEffect(() => setTeam(load()), []);

    const save = (next) => {
        setTeam(next);
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin almacenamiento */ }
    };
    const setSlot = (i, value) => save(team.map((x, j) => (j === i ? value : x)));
    const choose = (i, id) => {
        const r = BY_ID.get(Number(id));
        setSlot(i, r ? { id: r.e.id, moves: recommended(r) } : null);
    };

    const members = team.filter(Boolean).map((m) => ({ ...m, r: BY_ID.get(m.id) }));
    const used = new Set(members.map((m) => m.id));
    const covered = TYPES.filter((y) => members.some((m) => coverage(m.moves).includes(y)));
    const missing = TYPES.filter((y) => !covered.includes(y));
    const danger = TYPES.map((type) => ({
        type,
        weak: members.filter((m) => taken(m.r.e, type) > 1).length,
        resist: members.filter((m) => taken(m.r.e, type) < 1).length,
    })).filter((d) => d.weak > d.resist).sort((a, b) => (b.weak - b.resist) - (a.weak - a.resist));

    // Se conservan los de mayor puntuación; se cambia el que repite tipo con uno mejor
    const kept = new Set();
    const repeated = [...members].sort((a, b) => b.r.points - a.r.points).flatMap((m) => {
        const same = m.r.e.types.filter((y) => kept.has(y));
        if (same.length) return [{ m, same }];
        m.r.e.types.forEach((y) => kept.add(y));
        return [];
    });

    const slot = team[active];
    const r = slot && BY_ID.get(slot.id);

    const typeName = (y) => t(`tag_${y}`, y);
    const tags = (list) => (
        <span className="el-team-tags">
            {list.length ? <TCtx.Provider value={t}>{list.map((y) => <Tag key={y} id={y} />)}</TCtx.Provider> : s.none}
        </span>
    );
    const options = (list) => (
        <ul className="el-team-options">
            {list.map(({ r, gain }) => (
                <li key={r.e.id}>
                    <EleonImage name={r.e.name} size={36} />
                    <Link to={eleonDetailPath(lang, r.e)}>{r.e.name}</Link>
                    <b style={{ color: TIER_COLOR[r.tier] }}>{r.tier}</b>
                    {tags(r.e.types)}
                    {gain.length > 0 && <small>{s.gain}: {gain.map(typeName).join(", ")}</small>}
                </li>
            ))}
        </ul>
    );

    return (
        <section className="rh-panel el-builder">
            <div className="rh-head">
                <h2>{s.title}</h2>
                {members.length > 0 && <button type="button" className="rh-chip" onClick={() => save(EMPTY)}>{s.clear}</button>}
            </div>
            {/* El equipo de un vistazo: se toca uno para verlo abajo */}
            <div className="el-slots">
                {team.map((x, i) => {
                    const m = x && BY_ID.get(x.id);
                    return (
                        <button key={i} type="button" className={`el-slot${i === active ? " on" : ""}`} aria-pressed={i === active} aria-label={m ? m.e.name : `${i + 1}. ${s.pick}`} onClick={() => setActive(i)}>
                            {m ? <EleonImage name={m.e.name} size={52} /> : <i aria-hidden="true">+</i>}
                            <span>{m ? m.e.name : i + 1}</span>
                            <em aria-hidden="true">{m?.e.types.map((y) => <u key={y} style={{ background: TYPE_COLOR[y] }} />)}</em>
                        </button>
                    );
                })}
            </div>

            <div className="el-editor">
                <div className="el-editor-head">
                    <EleonPicker
                        key={active} value={slot?.id} used={used} empty={s.noResults}
                        label={`Eleon ${active + 1}`} placeholder={s.pick}
                        onChoose={(id) => choose(active, id)}
                    />
                    {r && (
                        <>
                            {tags(r.e.types)}
                            <button type="button" className="rh-chip el-remove" onClick={() => setSlot(active, null)}>{s.remove}</button>
                        </>
                    )}
                </div>
                {r && (
                    <div className="el-editor-body">
                        <div>
                            <div className="el-editor-title">
                                <h3>{s.moves}</h3>
                                {slot.moves.join() !== recommended(r).join() && (
                                    <button type="button" className="rh-chip" onClick={() => setSlot(active, { ...slot, moves: recommended(r) })}>{s.rec}</button>
                                )}
                            </div>
                            <div className="el-team-moves">
                                {slot.moves.map((id, j) => (
                                    <select key={j} className={`rh-input${id ? " el-move" : ""}`} style={{ "--c": TYPE_COLOR[MOVE.get(id)?.type] }} aria-label={`${s.move} ${j + 1}`} value={id}
                                            onChange={(e) => setSlot(active, { ...slot, moves: slot.moves.map((x, k) => (k === j ? e.target.value : x)) })}>
                                        <option value="">{s.move} {j + 1}</option>
                                        {learnable(r).map((m) => (
                                            <option key={m} value={m} disabled={slot.moves.includes(m) && m !== id}>
                                                {t(`move.${m}`, MOVE.get(m).name)} · {typeName(MOVE.get(m).type)}{MOVE.get(m).power ? ` · ${MOVE.get(m).power}` : ""}
                                            </option>
                                        ))}
                                    </select>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {members.length > 0 && (
                <>
                    <h3>{s.summary}</h3>
                    <dl className="el-team-summary">
                        <div><dt>{s.missing} ({missing.length})</dt><dd>{tags(missing)}</dd></div>
                        <div>
                            <dt>{s.weak}</dt>
                            <dd>{danger.length
                                ? danger.map((d) => <span key={d.type} className="el-team-danger">{tags([d.type])} {s.weakCount(d.weak, d.resist)}</span>)
                                : s.safe}</dd>
                        </div>
                    </dl>

                    <details className="rh-more el-advice">
                        <summary>{s.advice}</summary>
                        {!repeated.length && <p>{s.ok}</p>}
                        {repeated.map(({ m, same }) => (
                            <div key={m.id}>
                                <p>{s.replace(m.r.e.name, same.map(typeName).join(" / "))}</p>
                                {options(suggest(members.filter((x) => x.id !== m.id), used))}
                            </div>
                        ))}
                        {members.length < 6 && (
                            <div>
                                <p>{s.add}</p>
                                {options(suggest(members, used))}
                            </div>
                        )}
                    </details>
                </>
            )}
        </section>
    );
}