// EggCalculator.jsx — solo interfaz. Datos: gameData.js · cálculos: utils · texto: formatters.js
import { useMemo, useState } from "react";
import { EGGS, ECONOMY, LUCK_BOOSTS, PETS } from "../data/gameData.js";
import { computeEggOdds, filterEggs, clampLuck, eggRarityRates, isEstimatedModel } from "../utils/eggProbabilities.js";
import { luckUpgradeTotal, petIncome, maxLuck, ratesWithLunar, rowsWithLunar } from "../utils/statFormulas.js";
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
    const rates = useMemo(
        () => ratesWithLunar(eggRarityRates(eggId, luck, boost), eggRarityRates(eggId, 1, 1)[4]),
        [eggId, luck, boost],
    );
    const egg = odds.egg;

    const rows = useMemo(() => {
        const lunarPet = Object.values(PETS).find((p) => p.rarity === "LUNAR" && p.egg === eggId);
        const r = rowsWithLunar(odds.rows, lunarPet);
        if (sortBy === "rarity") r.sort((a, b) => b.pet.rank - a.pet.rank);
        else r.sort((a, b) => b.adjustedChance - a.adjustedChance);
        return r;
    }, [odds, sortBy, eggId]);

    const changeRebirth = (r) => { setRebirth(r); setLuck((l) => clampLuck(l, r)); };
    const setLuckSafe = (v) => setLuck(clampLuck(v, rebirth));
    const upgradeCost = luck > 1 ? luckUpgradeTotal(1, luck, rebirth) : 0;
    const presets = [1, Math.round(cap / 2), cap];

    return (
        <>
            <Mascota texto={`Estas son las probabilidades del ${egg?.name}. Cambia el huevo, la suerte o el boost para ver qué pets pueden salir.`} />

            <div className="rh-main">
                {/* Configuración: huevo + suerte en un solo panel de dos columnas */}
                <section className="rh-panel rh-cols" aria-label="Configuración">
                    {/* 1 · Selección de huevo */}
                    <div className="rh-col">
                        <div className="rh-head">
                            <h2 id="h-huevo">1 · Elige un huevo</h2>
                            <input className="rh-input rh-grow" type="search" placeholder="Buscar huevo, bioma o pet…"
                                   value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar huevo" />
                        </div>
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
                    </div>

                    {/* 2 · Suerte */}
                    <div className="rh-col">
                        <div className="rh-head">
                            <h2 id="h-suerte">2 · Suerte</h2>
                            <select className="rh-input rh-auto rh-gold-box" value={rebirth} onChange={(e) => changeRebirth(Number(e.target.value))} aria-label="Rebirth">
                                {ECONOMY.luckCaps.map((c, i) => (
                                    <option key={i} value={i}>Rebirth {i} · suerte {c} · {formatMultiplier(ECONOMY.multipliersByRebirth[i])}</option>
                                ))}
                            </select>
                        </div>
                        <div className="rh-row rh-luckrow">
                            <span id="lbl-suerte" className="rh-gold-pill">Nivel: {luck} / {cap}</span>
                            <input type="range" min={1} max={cap} value={luck} onChange={(e) => setLuckSafe(e.target.value)} aria-labelledby="lbl-suerte" />
                            <input className="rh-input rh-num rh-gold-box" type="number" min={1} max={cap} value={luck}
                                   onChange={(e) => setLuckSafe(e.target.value)} aria-label="Nivel de suerte" />
                        </div>
                        <div className="rh-row">
                            {presets.map((p, i) => (
                                <button key={i} className="rh-chip" onClick={() => setLuckSafe(p)}>{p === cap ? `Máx ${p}` : p === 1 ? "Mín 1" : `Mitad ${p}`}</button>
                            ))}
                            <label className="rh-inline">Boost
                                <select className="rh-input" value={boostId} onChange={(e) => setBoostId(e.target.value)}>
                                    {LUCK_BOOSTS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                                </select>
                            </label>
                        </div>
                        <dl className="rh-stats">
                            <div className="rh-gold-box"><dt>Costo de subir 1 → {luck}</dt><dd>{luck > 1 ? formatMoney(upgradeCost) : "—"}</dd></div>
                        </dl>
                    </div>
                </section>

                {/* 3 · Resultados */}
                <section className="rh-panel" aria-labelledby="h-res">
                    <div className="rh-head">
                        <h2 id="h-res">3 · {egg?.name}</h2>
                        <p className="rh-meta rh-rates">
                            <span>Tasas por rareza:</span>
                            {["COMMON", "RARE", "EPIC", "LEGENDARY", "SECRET", "LUNAR"].map((r, i) => (
                                <span key={r} style={{ color: `var(--rar-${r.toLowerCase()})` }}>{r === "LUNAR" ? "Lu" : rarityLabel(r)[0]} {formatPercent(rates[i])}</span>
                            ))}
                        </p>
                        <select className="rh-input rh-auto" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Ordenar">
                            <option value="chance">Ordenar: por probabilidad</option>
                            <option value="rarity">Ordenar: por rareza</option>
                        </select>
                    </div>
                    {isEstimatedModel() && (
                        <p className="rh-warn" role="note">Las probabilidades son aproximadas.</p>
                    )}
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
                                        <span className="rh-gold-pill">{formatPercent(adjustedChance)}</span>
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
        </>
    );
}