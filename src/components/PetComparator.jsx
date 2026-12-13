// PetComparator.jsx — compara dos pets. En cada tarjeta eliges el pet con un buscador,
// escribes su tamaño (peso), su edad (año) y eliges su mutación y rebirth; se calcula el dinero por segundo.
// Entre las dos tarjetas aparece una tarjeta con el ganador.
// Datos: gameData.js · cálculos: statFormulas.js · texto: formatters.js
import { useMemo, useState } from "react";
import { PETS, ECONOMY, SIZE_BANDS, MUTATIONS } from "../data/gameData.js";
import { allPets, petIncome, sizeMultiplier, ageMultiplier, rebirthMultiplier, sizeName } from "../utils/statFormulas.js";
import { formatMoney, formatMoneyPerSec, formatMultiplier, formatDelta, rarityLabel } from "../utils/formatters.js";
import Mascota from "./Mascota.jsx";
import "../styles/EggCalculator.css";

const MIN_SIZE = SIZE_BANDS[0].min;                      // 0.25
const MAX_SIZE = SIZE_BANDS[SIZE_BANDS.length - 1].max;  // 2
const MAX_YEARS = ECONOMY.maxPetYears;                   // 100

const badgeColor = (p) => `var(--rar-${p.group === "exclusive" ? "exclusive" : p.rarity.toLowerCase()})`;
const rarityText = (p) => (p.group === "exclusive" ? "Exclusivo" : rarityLabel(p.rarity));
const findMutation = (id) => MUTATIONS.find((m) => m.id === id);

// Disposición: tarjeta A · tarjeta del ganador · tarjeta B (en pantallas angostas se apilan)
const LAYOUT_CSS = `
.cmp-grid { display: grid; grid-template-columns: 1fr minmax(150px, 190px) 1fr; gap: 20px; align-items: start; }
@media (max-width: 900px) { .cmp-grid { grid-template-columns: 1fr; } }
`;

// Estilos de la lista del buscador: una columna con espacio entre resultados y scroll si hay muchos
const listStyle = {
    display: "flex", flexDirection: "column", gap: 10, listStyle: "none",
    margin: "12px 0 14px", padding: 0, maxHeight: 280, overflowY: "auto",
};
const itemStyle = {
    display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    gap: 14, width: "100%", textAlign: "left", padding: "12px 14px",
};

// Texto del input -> tamaño válido (ajustado al rango del juego) o null si está vacío / no es número
function parseSize(text) {
    const raw = String(text).trim();
    const n = Number(raw.replace(",", "."));
    if (!raw || !Number.isFinite(n) || n <= 0) return null;
    return { value: Math.min(MAX_SIZE, Math.max(MIN_SIZE, n)), clamped: n < MIN_SIZE || n > MAX_SIZE };
}

// Texto del input -> año entero entre 1 y 100, o null si está vacío / no es número
function parseYears(text) {
    const raw = String(text).trim();
    const n = Number(raw.replace(",", "."));
    if (!raw || !Number.isFinite(n)) return null;
    const value = Math.min(MAX_YEARS, Math.max(1, Math.round(n)));
    return { value, clamped: value !== n };
}

// Resultado de una tarjeta: null hasta que haya pet, tamaño y edad válidos
function calcSlot(slot) {
    const pet = PETS[slot.petId];
    const size = parseSize(slot.size);
    const years = parseYears(slot.years);
    if (!pet || !size || !years) return null;
    const rebirthMult = rebirthMultiplier(slot.rebirth);
    const mutation = findMutation(slot.mutation);
    return {
        pet, size: size.value, years: years.value, rebirth: slot.rebirth, rebirthMult,
        mutationName: mutation ? mutation.name : "Ninguna",
        mutationMult: mutation ? mutation.multiplier : 1,
        clamped: size.clamped || years.clamped,
        income: petIncome(pet, size.value, years.value, slot.mutation) * rebirthMult,
    };
}

// Una tarjeta: buscador de pet + tamaño + edad + mutación + rebirth + resultado
function PetCard({ title, pets, slot, onChange, result }) {
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const matches = useMemo(
        () => (q ? pets.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 8) : []),
        [pets, q],
    );
    const pet = PETS[slot.petId];

    const pick = (id) => { onChange({ ...slot, petId: id }); setQuery(""); };

    return (
        <div className="rh-col">
            <div className="rh-head">
                <h2>{title}</h2>
            </div>

            {/* Buscador de pet */}
            <input className="rh-input rh-grow" type="search" placeholder="Buscar pet…"
                   value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`Buscar pet para ${title}`} />
            {q && (
                <ul style={listStyle}>
                    {matches.map((p) => (
                        <li key={p.id}>
                            <button type="button" className={`rh-egg ${p.id === slot.petId ? "on" : ""}`} style={itemStyle} onClick={() => pick(p.id)}>
                                <span className="rh-egg-name">{p.name}</span>
                                <span className="rh-egg-sub" style={{ whiteSpace: "nowrap" }}>{rarityText(p)} · {p.biomeName}</span>
                            </button>
                        </li>
                    ))}
                    {!matches.length && <li className="rh-empty">Sin resultados.</li>}
                </ul>
            )}

            {/* Pet elegido */}
            {pet ? (
                <dl className="rh-stats">
                    <div className="rh-gold-box"><dt>Pet elegido</dt><dd>{pet.name}</dd></div>
                    <div><dt>Rareza</dt><dd><span className="rh-badge" style={{ "--c": badgeColor(pet) }}>{rarityText(pet)}</span></dd></div>
                    <div><dt>Dinero base (tamaño ×1, año 1)</dt><dd>{formatMoneyPerSec(pet.base)}</dd></div>
                </dl>
            ) : (
                <p className="rh-meta" style={{ margin: "12px 0" }}>Escribe arriba para buscar y elige un pet.</p>
            )}

            {/* Tamaño y edad */}
            <div className="rh-row" style={{ alignItems: "flex-end", gap: 14 }}>
                <label className="rh-label">Tamaño (peso) · {MIN_SIZE}–{MAX_SIZE}
                    <input className="rh-input rh-num rh-gold-box" type="number" min={MIN_SIZE} max={MAX_SIZE} step="0.01"
                           inputMode="decimal" placeholder="Ej: 1.23" value={slot.size}
                           onChange={(e) => onChange({ ...slot, size: e.target.value })} aria-label={`Tamaño de ${title}`} />
                </label>
                <label className="rh-label">Edad (año) · 1–{MAX_YEARS}
                    <input className="rh-input rh-num rh-gold-box" type="number" min={1} max={MAX_YEARS} step="1"
                           inputMode="numeric" placeholder="Ej: 25" value={slot.years}
                           onChange={(e) => onChange({ ...slot, years: e.target.value })} aria-label={`Edad de ${title}`} />
                </label>
            </div>

            {/* Mutación del pet */}
            <label className="rh-label" style={{ display: "block", marginTop: 14 }}>Mutación
                <select className="rh-input rh-gold-box" style={{ width: "100%" }} value={slot.mutation}
                        onChange={(e) => onChange({ ...slot, mutation: e.target.value })} aria-label={`Mutación de ${title}`}>
                    <option value="">Sin mutación</option>
                    {MUTATIONS.map((m) => (
                        <option key={m.id} value={m.id}>{m.name} · ×{m.multiplier}</option>
                    ))}
                </select>
            </label>

            {/* Rebirth del jugador */}
            <label className="rh-label" style={{ display: "block", marginTop: 14 }}>Rebirth del jugador
                <select className="rh-input rh-gold-box" style={{ width: "100%" }} value={slot.rebirth}
                        onChange={(e) => onChange({ ...slot, rebirth: Number(e.target.value) })} aria-label={`Rebirth de ${title}`}>
                    {ECONOMY.multipliersByRebirth.map((m, i) => (
                        <option key={i} value={i}>Rebirth {i} · {formatMultiplier(m)} ingresos</option>
                    ))}
                </select>
            </label>

            {result?.clamped && (
                <p className="rh-warn" role="note">Tamaño o edad se ajustaron al rango del juego (tamaño {MIN_SIZE}–{MAX_SIZE}, año 1–{MAX_YEARS}).</p>
            )}

            {/* Resultado de esta tarjeta */}
            <dl className="rh-stats" style={{ marginTop: 14 }}>
                <div className="rh-gold-box">
                    <dt>Dinero por segundo</dt>
                    <dd style={{ color: "var(--oro)" }}>{result ? formatMoneyPerSec(result.income) : "—"}</dd>
                </div>
            </dl>
        </div>
    );
}

// Tarjeta del centro: quién gana
function WinnerCard({ ra, rb }) {
    const ready = ra && rb;
    const diff = ready ? ra.income - rb.income : 0;
    const tie = ready && Math.abs(diff) < 1e-9;
    const winner = ready && !tie ? (diff > 0 ? { r: ra, k: "A" } : { r: rb, k: "B" }) : null;

    let name = "—";
    let sub = "Completa las dos tarjetas";
    if (tie) { name = "Empate"; sub = "Generan lo mismo"; }
    else if (winner) { name = winner.r.pet.name; sub = `Pet ${winner.k} ganó`; }

    return (
        <div role="status" style={{
            alignSelf: "center", textAlign: "center", padding: "18px 14px", borderRadius: 14,
            border: "2px solid var(--oro)", background: "var(--panel2)",
            boxShadow: "0 0 14px rgba(214, 180, 90, 0.35)",
        }}>
            <div style={{ fontSize: 28, lineHeight: 1 }} aria-hidden="true">🏆</div>
            <div style={{ color: "var(--tenue)", fontSize: 13, letterSpacing: 1, textTransform: "uppercase", margin: "8px 0 4px" }}>
                {tie ? "Resultado" : "Ganador"}
            </div>
            <div style={{ color: "var(--oro)", fontSize: 20, fontWeight: 700, wordBreak: "break-word" }}>{name}</div>
            <div style={{ color: "var(--blanco)", fontSize: 14, marginTop: 4 }}>{sub}</div>
        </div>
    );
}

export default function PetComparator() {
    const pets = useMemo(() => [...allPets()].sort((a, b) => a.name.localeCompare(b.name)), []);
    const [a, setA] = useState({ petId: null, size: "1", years: "1", mutation: "", rebirth: 0 });
    const [b, setB] = useState({ petId: null, size: "1", years: "1", mutation: "", rebirth: 0 });

    const ra = useMemo(() => calcSlot(a), [a]);
    const rb = useMemo(() => calcSlot(b), [b]);

    // Detalle de la comparación (solo cuando las dos tarjetas están completas)
    const diff = ra && rb ? ra.income - rb.income : 0;
    const tie = ra && rb && Math.abs(diff) < 1e-9;
    const winner = ra && rb && !tie ? (diff > 0 ? { r: ra, k: "A" } : { r: rb, k: "B" }) : null;
    const loser = winner ? (winner.k === "A" ? { r: rb, k: "B" } : { r: ra, k: "A" }) : null;

    const rows = ra && rb ? [
        ["Pet", ra.pet.name, rb.pet.name],
        ["Rareza", rarityText(ra.pet), rarityText(rb.pet)],
        ["Tamaño", `${ra.size} (${sizeName(ra.size).label})`, `${rb.size} (${sizeName(rb.size).label})`],
        ["Multiplicador por tamaño", formatMultiplier(sizeMultiplier(ra.size)), formatMultiplier(sizeMultiplier(rb.size))],
        ["Edad", `Año ${ra.years}`, `Año ${rb.years}`],
        ["Multiplicador por edad", formatMultiplier(ageMultiplier(ra.years)), formatMultiplier(ageMultiplier(rb.years))],
        ["Mutación", ra.mutationName, rb.mutationName],
        ["Multiplicador por mutación", formatMultiplier(ra.mutationMult), formatMultiplier(rb.mutationMult)],
        ["Rebirth", `Rebirth ${ra.rebirth}`, `Rebirth ${rb.rebirth}`],
        ["Multiplicador por rebirth", formatMultiplier(ra.rebirthMult), formatMultiplier(rb.rebirthMult)],
        ["Dinero base del pet", formatMoneyPerSec(ra.pet.base), formatMoneyPerSec(rb.pet.base)],
    ] : [];

    return (
        <>
            <style>{LAYOUT_CSS}</style>
            <Mascota texto="Elige dos pets, escribe el tamaño y la edad, elige la mutación y el rebirth de cada uno y compara cuánto dinero por segundo generan." />

            <div className="rh-main">
                {/* Pet A · ganador · Pet B */}
                <section className="rh-panel cmp-grid" aria-label="Elegir pets a comparar">
                    <PetCard title="Pet A" pets={pets} slot={a} onChange={setA} result={ra} />
                    <WinnerCard ra={ra} rb={rb} />
                    <PetCard title="Pet B" pets={pets} slot={b} onChange={setB} result={rb} />
                </section>

                {/* Detalle de la comparación */}
                <section className="rh-panel" aria-labelledby="h-cmp">
                    <div className="rh-head">
                        <h2 id="h-cmp">Comparación</h2>
                    </div>

                    {!ra || !rb ? (
                        <p className="rh-meta" role="status">Elige un pet, un tamaño y una edad válidos en las dos tarjetas para ver la comparación.</p>
                    ) : (
                        <>
                            <p className="rh-meta rh-status rh-gold-pill" role="status">
                                {tie
                                    ? "Los dos generan lo mismo."
                                    : `${winner.r.pet.name} (${winner.k}) genera ${formatMoneyPerSec(Math.abs(diff))} más que ${loser.r.pet.name} (${loser.k}): ${formatDelta(loser.r.income, winner.r.income)}.`}
                            </p>
                            <div className="rh-scroll">
                                <table className="rh-table">
                                    <thead><tr><th></th><th>Pet A</th><th>Pet B</th></tr></thead>
                                    <tbody>
                                    {rows.map(([label, va, vb]) => (
                                        <tr key={label}><td className="rh-pet">{label}</td><td>{va}</td><td>{vb}</td></tr>
                                    ))}
                                    <tr>
                                        <td className="rh-pet">Dinero por segundo</td>
                                        <td className={`rh-strong ${winner ? (winner.k === "A" ? "up" : "down") : ""}`}>{formatMoneyPerSec(ra.income)}</td>
                                        <td className={`rh-strong ${winner ? (winner.k === "B" ? "up" : "down") : ""}`}>{formatMoneyPerSec(rb.income)}</td>
                                    </tr>
                                    <tr>
                                        <td className="rh-pet">Por minuto</td>
                                        <td>{formatMoney(ra.income * 60)}</td><td>{formatMoney(rb.income * 60)}</td>
                                    </tr>
                                    <tr>
                                        <td className="rh-pet">Por hora</td>
                                        <td>{formatMoney(ra.income * 3600)}</td><td>{formatMoney(rb.income * 3600)}</td>
                                    </tr>
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    <p className="rh-meta" style={{ marginTop: 10 }}>
                        Fórmula del juego: base × tamaño^{ECONOMY.incomeSizeExponent} × (1 + {ECONOMY.incomeAgeBonus} × (año−1)/{MAX_YEARS - 1}) × mutación × multiplicador de rebirth.
                    </p>
                </section>
            </div>
        </>
    );
}