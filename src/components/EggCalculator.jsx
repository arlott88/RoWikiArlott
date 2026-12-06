// EggCalculator.jsx — solo interfaz. Datos: gameData.js · cálculos: utils · texto: formatters.js
import { useMemo, useState } from "react";
import { EGGS, ECONOMY, LUCK_BOOSTS, PETS } from "../data/gameData.js";
import { computeEggOdds, filterEggs, clampLuck, eggRarityRates, isEstimatedModel } from "../utils/eggProbabilities.js";
import { luckUpgradeTotal, petIncome, maxLuck } from "../utils/statFormulas.js";
import {
    formatPercent, formatOneIn, formatDelta, formatMoney, formatMoneyPerSec,
    formatMultiplier, rarityLabel,
} from "../utils/formatters.js";
import Mascota from "./Mascota.jsx";
import "../styles/EggCalculator.css";

export default function EggCalculator() {
    const [query, setQuery] = useState("");
    const [eggId, setEggId] = useState(EGGS[0].id);
    const [rebirth, setRebirth] = useState(0);
    const [luck, setLuck] = useState(1);
    const [boostId, setBoostId] = useState("none");
    const [sortBy, setSortBy] = useState("chance"); // chance | rarity

    const boost = LUCK_BOOSTS.find((b) => b.id === boostId).mult;
    const cap = maxLuck(rebirth);
    const eggs = useMemo(() => filterEggs(query), [query]);
    const odds = useMemo(() => computeEggOdds(eggId, luck, boost), [eggId, luck, boost]);
    // Tasas por rareza del huevo elegido: cambian al cambiar de huevo, de suerte o de boost
    const rates = useMemo(() => eggRarityRates(eggId, luck, boost), [eggId, luck, boost]);
    const egg = odds.egg;

    const rows = useMemo(() => {
        const r = [...odds.rows];
        if (sortBy === "rarity") r.sort((a, b) => b.pet.rank - a.pet.rank);
        return r;
    }, [odds, sortBy]);

    const changeRebirth = (r) => { setRebirth(r); setLuck((l) => clampLuck(l, r)); };
    const setLuckSafe = (v) => setLuck(clampLuck(v, rebirth));
    const upgradeCost = luck > 1 ? luckUpgradeTotal(1, luck, rebirth) : 0;
    const presets = [1, Math.round(cap / 2), cap];

    return (
        <div className="rh-grid">
            <Mascota texto="¡Hola! Elige un huevo, ajusta tu suerte y mira qué pets pueden salir." />

            {isEstimatedModel() && (
                <p className="rh-warn" role="note">Las probabilidades son aproximadas.</p>
            )}

            {/* 1 · Selección de huevo */}
            <section className="rh-panel" aria-labelledby="h-huevo">
                <h2 id="h-huevo">1 · Elige un huevo</h2>
                <input className="rh-input" type="search" placeholder="Buscar huevo, bioma o pet…"
                       value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar huevo" />
                <ul className="rh-eggs">
                    {eggs.map((e) => (
                        <li key={e.id}>
                            <button className={`rh-egg ${e.id === eggId ? "on" : ""}`} onClick={() => setEggId(e.id)}>
                                <span className="rh-egg-name">{e.name}</span>
                                <span className="rh-egg-sub">{e.biome}</span>
                            </button>
                        </li>
                    ))}
                    {!eggs.length && <li className="rh-empty">Sin resultados.</li>}
                </ul>
            </section>

            {/* 2 · Suerte */}
            <section className="rh-panel" aria-labelledby="h-suerte">
                <h2 id="h-suerte">2 · Configura la suerte</h2>
                <label className="rh-label">Rebirth
                    <select className="rh-input" value={rebirth} onChange={(e) => changeRebirth(Number(e.target.value))}>
                        {ECONOMY.luckCaps.map((c, i) => (
                            <option key={i} value={i}>Rebirth {i} · suerte máx. {c} · ingresos {formatMultiplier(ECONOMY.multipliersByRebirth[i])}</option>
                        ))}
                    </select>
                </label>
                <label className="rh-label">Nivel de suerte: <b>{luck}</b> / {cap}
                    <input type="range" min={1} max={cap} value={luck} onChange={(e) => setLuckSafe(e.target.value)} />
                </label>
                <div className="rh-row">
                    <input className="rh-input rh-num" type="number" min={1} max={cap} value={luck}
                           onChange={(e) => setLuckSafe(e.target.value)} aria-label="Nivel de suerte" />
                    {presets.map((p, i) => (
                        <button key={i} className="rh-chip" onClick={() => setLuckSafe(p)}>{p === cap ? `Máx ${p}` : p === 1 ? "Mín 1" : `Mitad ${p}`}</button>
                    ))}
                </div>
                <div className="rh-chips" role="group" aria-label="Boost de evento">
                    {LUCK_BOOSTS.map((b) => (
                        <button key={b.id} className={`rh-chip ${boostId === b.id ? "on" : ""}`} onClick={() => setBoostId(b.id)}>{b.label}</button>
                    ))}
                </div>
                <dl className="rh-stats">
                    <div><dt>Costo de subir 1 → {luck}</dt><dd>{luck > 1 ? formatMoney(upgradeCost) : "—"}</dd></div>
                    <div><dt>Tasas por rareza · {egg?.name}</dt>
                        <dd className="rh-rates">
                            {["COMMON", "RARE", "EPIC", "LEGENDARY", "SECRET"].map((r, i) => (
                                <span key={r} style={{ color: `var(--rar-${r.toLowerCase()})` }}>{rarityLabel(r)[0]} {formatPercent(rates[i])}</span>
                            ))}
                        </dd>
                    </div>
                </dl>
            </section>

            <Mascota texto={`Estas son las probabilidades del ${egg?.name}.`} />

            {/* 3 · Resultados */}
            <section className="rh-panel rh-wide" aria-labelledby="h-res">
                <div className="rh-head">
                    <h2 id="h-res">3 · {egg?.name}</h2>
                    <div className="rh-chips" role="group" aria-label="Ordenar">
                        <button className={`rh-chip ${sortBy === "chance" ? "on" : ""}`} onClick={() => setSortBy("chance")}>Por probabilidad</button>
                        <button className={`rh-chip ${sortBy === "rarity" ? "on" : ""}`} onClick={() => setSortBy("rarity")}>Por rareza</button>
                    </div>
                </div>
                <div className="rh-scroll">
                    <table className="rh-table">
                        <thead><tr><th>Pet</th><th>Rareza</th><th>Base (suerte 1)</th><th>Ajustada</th><th>Cambio</th><th>Prob. 1 en…</th><th>Ingreso base</th></tr></thead>
                        <tbody>
                        {rows.map(({ pet, baseChance, adjustedChance }) => (
                            <tr key={pet.id}>
                                <td className="rh-pet">{pet.name}</td>
                                <td><span className="rh-badge" style={{ "--c": `var(--rar-${pet.rarity.toLowerCase()})` }}>{rarityLabel(pet.rarity)}</span></td>
                                <td>{formatPercent(baseChance)}</td>
                                <td className="rh-strong">
                                    {formatPercent(adjustedChance)}
                                    <span className="rh-bar-bg"><span className="rh-bar-fill" style={{ width: `${Math.min(100, adjustedChance * 100)}%`, background: `var(--rar-${pet.rarity.toLowerCase()})` }} /></span>
                                </td>
                                <td className={adjustedChance >= baseChance ? "up" : "down"}>{formatDelta(baseChance, adjustedChance)}</td>
                                <td>{formatOneIn(adjustedChance)}</td>
                                <td>{formatMoneyPerSec(petIncome(PETS[pet.id]))}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}