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
        covers: "Cubre", none: "Ninguno", summary: "Resumen del equipo", covered: "Tipos cubiertos",
        missing: "Sin ventaja contra", weak: "Cuidado contra (más débiles que resistentes)", safe: "Sin puntos débiles claros",
        advice: "Recomendaciones", replace: (n, types) => `Cambia a ${n}: repite tipo ${types}. Opciones:`,
        add: "Para los huecos libres:", ok: "No hay tipos repetidos.", gain: "cubre además", noResults: "Sin resultados",
    },
    en: {
        title: "Team builder", note: "Pick up to 6 Eleon. Each one starts with the recommended moves and you can change them. Coverage counts super effective attacks; defense uses types only, no passives.",
        pick: "Choose an Eleon…", move: "Move", rec: "Use recommended", remove: "Remove", clear: "Clear team",
        covers: "Covers", none: "None", summary: "Team summary", covered: "Types covered",
        missing: "No advantage against", weak: "Watch out for (more weak than resistant)", safe: "No clear weak spots",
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
        <section className="rh-panel">
            <div className="rh-head">
                <h2>{s.title}</h2>
                {members.length > 0 && <button type="button" className="rh-chip" onClick={() => save(EMPTY)}>{s.clear}</button>}
            </div>
            <p className="el-desc">{s.note}</p>

            <div className="el-team">
                {team.map((slot, i) => {
                    const r = slot && BY_ID.get(slot.id);
                    return (
                        <div key={i} className="el-team-card">
                            <EleonPicker
                                value={slot?.id} used={used} empty={s.noResults}
                                label={`Eleon ${i + 1}`} placeholder={`${i + 1}. ${s.pick}`}
                                onChoose={(id) => choose(i, id)}
                            />
                            {r && (
                                <>
                                    <EleonImage name={r.e.name} size={72} />
                                    <div>{tags(r.e.types)} <b style={{ color: TIER_COLOR[r.tier] }}>{r.tier}</b></div>
                                    {slot.moves.map((id, j) => (
                                        <select key={j} className={`rh-input${id ? " el-move" : ""}`} style={{ "--c": TYPE_COLOR[MOVE.get(id)?.type] }} aria-label={`${s.move} ${j + 1}`} value={id}
                                                onChange={(e) => setSlot(i, { ...slot, moves: slot.moves.map((x, k) => (k === j ? e.target.value : x)) })}>
                                            <option value="">{s.move} {j + 1}</option>
                                            {learnable(r).map((m) => (
                                                <option key={m} value={m} disabled={slot.moves.includes(m) && m !== id}>
                                                    {t(`move.${m}`, MOVE.get(m).name)} · {typeName(MOVE.get(m).type)}{MOVE.get(m).power ? ` · ${MOVE.get(m).power}` : ""}
                                                </option>
                                            ))}
                                        </select>
                                    ))}
                                    <div className="el-team-actions">
                                        <button type="button" className="rh-chip" onClick={() => setSlot(i, { ...slot, moves: recommended(r) })}>{s.rec}</button>
                                        <button type="button" className="rh-chip" onClick={() => setSlot(i, null)}>{s.remove}</button>
                                    </div>
                                    <div>{s.covers} ({coverage(slot.moves).length}): {tags(coverage(slot.moves))}</div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>

            {members.length > 0 && (
                <>
                    <h3>{s.summary}</h3>
                    <p>{s.covered} ({covered.length}/{TYPES.length}): {tags(covered)}</p>
                    <p>{s.missing} ({missing.length}): {tags(missing)}</p>
                    <p>{s.weak}: {danger.length
                        ? danger.map((d) => `${typeName(d.type)} (${d.weak}/${d.resist})`).join(", ")
                        : s.safe}</p>

                    <h3>{s.advice}</h3>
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
                </>
            )}
        </section>
    );
}