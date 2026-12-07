// PetWiki.jsx — todos los pets y cuánto dinero dan en estado base (tamaño ×1, año 1).
import { useMemo, useState } from "react";
import { RARITIES, ECONOMY, SIZE_BANDS } from "../data/gameData.js";
import { allPets, petIncome, petSalePrice } from "../utils/statFormulas.js";
import { formatMoney, formatMoneyPerSec, rarityLabel, formatPercent } from "../utils/formatters.js";
import "../styles/EggCalculator.css";
import Mascota from "./Mascota.jsx";

const SORTS = {
    income: (a, b) => b.base - a.base,
    name: (a, b) => a.name.localeCompare(b.name),
    speed: (a, b) => b.speed - a.speed,
    rarity: (a, b) => b.rank - a.rank || b.base - a.base,
};

export default function PetWiki() {
    const [q, setQ] = useState("");
    const [rarity, setRarity] = useState("all");
    const [origin, setOrigin] = useState("all");
    const [sort, setSort] = useState("income");

    const pets = useMemo(() => allPets(), []);
    const origins = useMemo(() => ["all", ...new Set(pets.map((p) => p.biomeName))], [pets]);
    const shown = useMemo(() => pets
        .filter((p) => (rarity === "all" || p.rarity === rarity)
            && (origin === "all" || p.biomeName === origin)
            && p.name.toLowerCase().includes(q.trim().toLowerCase()))
        .sort(SORTS[sort]), [pets, q, rarity, origin, sort]);

    const minS = SIZE_BANDS[0].min, maxS = SIZE_BANDS[SIZE_BANDS.length - 1].max;

    return (
        <>
            <Mascota texto="Aquí están todos los pets y cuánto dinero dan en estado base." />

            <div className="rh-main">
                <section className="rh-panel" aria-labelledby="h-wiki">
                    {/* Título y filtros en la misma fila */}
                    <div className="rh-head">
                        <h2 id="h-wiki">Wiki de pets · {shown.length} de {pets.length}</h2>
                        <div className="rh-row rh-filters">
                            <input className="rh-input" type="search" placeholder="Buscar pet…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar pet" />
                            <select className="rh-input" value={rarity} onChange={(e) => setRarity(e.target.value)} aria-label="Rareza">
                                <option value="all">Todas las rarezas</option>
                                {RARITIES.map((r) => <option key={r} value={r}>{rarityLabel(r)}</option>)}
                            </select>
                            <select className="rh-input" value={origin} onChange={(e) => setOrigin(e.target.value)} aria-label="Origen">
                                {origins.map((o) => <option key={o} value={o}>{o === "all" ? "Todos los orígenes" : o}</option>)}
                            </select>
                            <select className="rh-input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
                                <option value="income">Mayor ingreso</option>
                                <option value="rarity">Mayor rareza</option>
                                <option value="speed">Mayor velocidad</option>
                                <option value="name">Nombre A–Z</option>
                            </select>
                        </div>
                    </div>
                    <div className="rh-scroll">
                        <table className="rh-table rh-sticky">
                            <thead><tr>
                                <th>Pet</th><th>Rareza</th><th>Origen</th><th>Huevo</th>
                                <th>Dinero base</th><th>Tamaño {minS}×</th><th>Tamaño {maxS}×</th><th>Año 100 (×1)</th><th>Venta base</th><th>Velocidad</th>
                            </tr></thead>
                            <tbody>
                            {shown.map((p) => (
                                <tr key={p.id}>
                                    <td className="rh-pet">{p.name}</td>
                                    <td><span className="rh-badge" style={{ "--c": `var(--rar-${p.group === "exclusive" ? "exclusive" : p.rarity.toLowerCase()})` }}>{p.group === "exclusive" ? "Exclusivo" : rarityLabel(p.rarity)}</span></td>
                                    <td>{p.biomeName}</td>
                                    <td>{p.egg ? p.egg.replace(/Egg$/, " Egg") : p.acquisition}</td>
                                    <td><span className="rh-gold-pill">{formatMoneyPerSec(p.base)}</span></td>
                                    <td>{formatMoneyPerSec(petIncome(p, minS, 1))}</td>
                                    <td>{formatMoneyPerSec(petIncome(p, maxS, 1))}</td>
                                    <td>{formatMoneyPerSec(petIncome(p, 1, ECONOMY.maxPetYears))}</td>
                                    <td>{formatMoney(petSalePrice(p))}</td>
                                    <td>{p.speed}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                    <details className="rh-more">
                        <summary>Cómo se calcula</summary>
                        <div className="rh-more-body">
                            <p className="rh-meta">
                                “Estado base” = tamaño ×1, año 1, sin rebirth. Fórmula del juego: base × tamaño^{ECONOMY.incomeSizeExponent} × (1 + {ECONOMY.incomeAgeBonus} × (año−1)/99).
                                El rebirth multiplica el total (hasta {ECONOMY.multipliersByRebirth[7]}×).
                            </p>
                            <p className="rh-meta">Probabilidad de tamaño al nacer: {SIZE_BANDS.map((b) => `${b.min}–${b.max}: ${formatPercent(b.chance)}`).join(" · ")}</p>
                        </div>
                    </details>
                </section>
            </div>
        </>
    );
}