// RebirthRequirements.jsx — sección "Requisitos por rebirth". Solo interfaz.
// Datos: gameData.js (REBIRTHS, PETS) · cálculos: statFormulas.js · texto: formatters.js
import { useMemo, useState } from "react";
import { REBIRTHS, PETS, RARITIES } from "../data/gameData.js";
import { petIncome } from "../utils/statFormulas.js";
import { formatMoney, formatMoneyPerSec, formatMultiplier, rarityLabel } from "../utils/formatters.js";
import Mascota from "./Mascota.jsx";
import "../styles/EggCalculator.css";

export default function RebirthRequirements() {
    const [selected, setSelected] = useState(1);   // rebirth que se quiere hacer (1..7)
    const [owned, setOwned] = useState({});        // petId -> true (pets que el jugador ya tiene)
    const [money, setMoney] = useState("");        // dinero actual (texto del input)

    const rb = REBIRTHS[selected - 1];
    const moneyNum = Number(money) || 0;

    const haveCount = useMemo(() => rb.needs.filter((n) => owned[n.petId]).length, [rb, owned]);
    const missingPets = rb.needs.length - haveCount;
    const missingMoney = Math.max(0, rb.cost - moneyNum);
    const ready = missingPets === 0 && missingMoney === 0;

    const toggle = (petId) => setOwned((o) => ({ ...o, [petId]: !o[petId] }));
    const markAll = () => setOwned((o) => Object.fromEntries([...Object.entries(o), ...rb.needs.map((n) => [n.petId, true])]));
    const clearAll = () => setOwned({});

    return (
        <>
            <Mascota texto="Aquí ves qué pets y cuánto dinero necesitas para cada rebirth." />

            <div className="rh-main">
                {/* Un solo panel: rebirth elegido + requisitos + pets */}
                <section className="rh-panel" aria-labelledby="h-rb-cost">
                    <div className="rh-head">
                        <h2 id="h-rb-cost">Rebirth {rb.number}</h2>
                        <p className="rh-meta">Pasas del rebirth {rb.number - 1} al {rb.number}.</p>
                        <select className="rh-input rh-auto rh-gold-box" value={selected} onChange={(e) => setSelected(Number(e.target.value))} aria-label="Elegir rebirth">
                            {REBIRTHS.map((r) => <option key={r.number} value={r.number}>Rebirth {r.number}</option>)}
                        </select>
                    </div>
                    <dl className="rh-stats rh-stats-row">
                        <div className="rh-gold-box"><dt>Costo</dt><dd style={{ color: "var(--oro)" }}>{formatMoney(rb.cost)}</dd></div>
                        <div><dt>Multiplicador de ingresos</dt><dd>{formatMultiplier(rb.multiplierBefore)} → {formatMultiplier(rb.multiplierAfter)}</dd></div>
                        <div><dt>Capacidad de pets en la parcela</dt><dd>{rb.capacityAfter}</dd></div>
                        <div><dt>Suerte máxima</dt><dd>{rb.luckCapAfter}</dd></div>
                    </dl>
                    <div className="rh-money">
                        <label className="rh-label">Tu dinero actual (opcional)
                            <input className="rh-input" type="number" min={0} inputMode="numeric" placeholder="Ej: 430000000"
                                   value={money} onChange={(e) => setMoney(e.target.value)} aria-label="Dinero actual" />
                        </label>
                        <dl className="rh-stats rh-stats-row">
                            <div className="rh-gold-box"><dt>Dinero que te falta</dt><dd>{money === "" ? "—" : missingMoney > 0 ? formatMoney(missingMoney) : "Ya lo tienes ✓"}</dd></div>
                            <div className="rh-gold-box"><dt>Pets que te faltan</dt><dd>{missingPets > 0 ? `${missingPets} de ${rb.needs.length}` : "Los tienes todos ✓"}</dd></div>
                        </dl>
                    </div>
                    <p className="rh-meta rh-status rh-gold-pill" role="status">
                        {ready ? "¡Cumples todo para este rebirth!" : "Marca los pets que ya tienes para ver cuánto te falta."}
                    </p>

                    {/* Pets requeridos */}
                    <div className="rh-head">
                        <h2 id="h-rb-pets">Pets requeridos · {haveCount}/{rb.needs.length}</h2>
                        <div className="rh-chips" role="group" aria-label="Acciones">
                            <button className="rh-chip" onClick={markAll}>Marcar todos</button>
                            <button className="rh-chip" onClick={clearAll}>Limpiar</button>
                        </div>
                    </div>
                    <span className="rh-bar-bg" style={{ width: "100%", height: 8, marginBottom: 8 }} aria-hidden="true">
                        <span className="rh-bar-fill" style={{ width: `${(haveCount / rb.needs.length) * 100}%`, background: "var(--oro)" }} />
                    </span>
                    <div className="rh-scroll">
                        <table className="rh-table">
                            <thead><tr><th>Lo tengo</th><th>Bioma</th><th>Pet</th><th>Rareza</th><th>Ingreso base</th></tr></thead>
                            <tbody>
                            {rb.needs.map((n) => {
                                const pet = PETS[n.petId];
                                return (
                                    <tr key={n.petId}>
                                        <td>
                                            <input type="checkbox" checked={!!owned[n.petId]} onChange={() => toggle(n.petId)}
                                                   aria-label={`Tengo ${pet.name}`} style={{ accentColor: "var(--oro)", width: 18, height: 18 }} />
                                        </td>
                                        <td>{n.biomeName}</td>
                                        <td className="rh-pet">{pet.name}</td>
                                        <td><span className="rh-badge" style={{ "--c": `var(--rar-${pet.rarity.toLowerCase()})` }}>{rarityLabel(pet.rarity)}</span></td>
                                        <td>{formatMoneyPerSec(petIncome(pet))}</td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>

                    {/* Comparativa de los 7 rebirths + explicación (secundario, plegado) */}
                    <details className="rh-more">
                        <summary>Todos los rebirths y cómo funcionan</summary>
                        <div className="rh-more-body">
                            <p className="rh-meta">
                                Para cada rebirth necesitas <b>dinero</b> y tener <b>1 pet de cada uno de los 7 biomas</b> (la rareza que se pide sube con cada rebirth).
                                El número es el rebirth que consigues: el 1 es el primero y el 7 es el máximo. Ingreso base = tamaño ×1, año 1, sin rebirth.
                            </p>
                            <div className="rh-scroll">
                                <table className="rh-table">
                                    <thead><tr>
                                        <th>Rebirth</th><th>Costo</th><th>Ingresos</th><th>Capacidad</th><th>Suerte máx.</th><th>Pets exigidos (por rareza)</th>
                                    </tr></thead>
                                    <tbody>
                                    {REBIRTHS.map((r) => (
                                        <tr key={r.number} onClick={() => setSelected(r.number)} style={{ cursor: "pointer" }}>
                                            <td className="rh-pet">{r.number === selected ? `▶ ${r.number}` : r.number}</td>
                                            <td className="rh-strong">{formatMoney(r.cost)}</td>
                                            <td>{formatMultiplier(r.multiplierBefore)} → {formatMultiplier(r.multiplierAfter)}</td>
                                            <td>{r.capacityAfter}</td>
                                            <td>{r.luckCapAfter}</td>
                                            <td>
                                                {Object.entries(r.rarityCount)
                                                    .sort(([a], [b]) => RARITIES.indexOf(b) - RARITIES.indexOf(a))
                                                    .map(([rar, n]) => (
                                                        <span key={rar} className="rh-badge" style={{ "--c": `var(--rar-${rar.toLowerCase()})`, marginRight: 6 }}>
                                                            {n} {rarityLabel(rar)}
                                                        </span>
                                                    ))}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="rh-meta" style={{ marginTop: 10 }}>Toca una fila para ver sus requisitos arriba.</p>
                        </div>
                    </details>
                </section>
            </div>
        </>
    );
}