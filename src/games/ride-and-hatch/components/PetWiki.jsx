import { useMemo, useState } from "react";
import { RARITIES, ECONOMY, SIZE_BANDS } from "../data/gameData.js";
import { allPets, petIncome } from "../utils/statFormulas.js";
import { formatMoneyPerSec, rarityLabel, formatPercent } from "../utils/formatters.js";
import { useT } from "../../../i18n.jsx";
import { Link, useLang } from "../../../router.jsx";
import { petDetailPath, humanizeEgg } from "../../../routes.js";
import Mascota from "../../../components/Mascota.jsx";
import "../styles/EggCalculator.css";

export default function PetWiki() {
    const t = useT("ride-and-hatch");
    const lang = useLang();
    const [q, setQ] = useState("");
    const [rarity, setRarity] = useState("all");
    const [origin, setOrigin] = useState("all");
    const [sort, setSort] = useState("income");

    const petName = (p) => t(`pet.${p.id}`, { fallback: p.name });
    const biome = (b) => t(`biome.${b}`, { fallback: b });
    const rarName = (r) => t(`rarity.${r}`, { fallback: rarityLabel(r) });

    const pets = useMemo(() => allPets(), []);
    const origins = ["all", ...new Set(pets.map((p) => p.biomeName))];
    const sorts = {
        income: (a, b) => b.base - a.base,
        name: (a, b) => petName(a).localeCompare(petName(b)),
        speed: (a, b) => b.speed - a.speed,
        rarity: (a, b) => b.rank - a.rank || b.base - a.base,
    };
    const shown = pets
        .filter((p) => (rarity === "all" || p.rarity === rarity)
            && (origin === "all" || p.biomeName === origin)
            && petName(p).toLowerCase().includes(q.trim().toLowerCase()))
        .sort(sorts[sort]);

    return (
        <>
            <Mascota texto={t("wiki.mascot")} />
            <div className="rh-main">
                <section className="rh-panel" aria-labelledby="h-wiki">
                    <div className="rh-head">
                        <h2 id="h-wiki">{t("wiki.title", { shown: shown.length, total: pets.length })}</h2>
                        <div className="rh-row rh-filters">
                            <input className="rh-input" type="search" placeholder={t("wiki.search")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("wiki.search")} />
                            <select className="rh-input" value={rarity} onChange={(e) => setRarity(e.target.value)} aria-label={t("common.rarity")}>
                                <option value="all">{t("wiki.allRarities")}</option>
                                {RARITIES.map((r) => <option key={r} value={r}>{rarName(r)}</option>)}
                            </select>
                            <select className="rh-input" value={origin} onChange={(e) => setOrigin(e.target.value)} aria-label={t("wiki.origin")}>
                                {origins.map((o) => <option key={o} value={o}>{o === "all" ? t("wiki.allOrigins") : biome(o)}</option>)}
                            </select>
                            <select className="rh-input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("wiki.sort")}>
                                <option value="income">{t("wiki.sortIncome")}</option>
                                <option value="rarity">{t("wiki.sortRarity")}</option>
                                <option value="speed">{t("wiki.sortSpeed")}</option>
                                <option value="name">{t("wiki.sortName")}</option>
                            </select>
                        </div>
                    </div>
                    <div className="rh-scroll">
                        <table className="rh-table rh-sticky">
                            <thead><tr>
                                <th>Pet</th><th>{t("common.rarity")}</th><th>{t("wiki.origin")}</th><th>{t("wiki.egg")}</th>
                                <th>{t("wiki.baseMoney")}</th><th>{t("wiki.year100")}</th><th>{t("common.speed")}</th>
                            </tr></thead>
                            <tbody>
                            {shown.map((p) => {
                                const key = p.group === "exclusive" ? "EXCLUSIVE" : p.rarity;
                                return (
                                    <tr key={p.id}>
                                        <td className="rh-pet"><Link className="rh-pet-link" to={petDetailPath(lang, p)}>{petName(p)}</Link></td>
                                        <td><span className="rh-badge" style={{ "--c": `var(--rar-${key.toLowerCase()})` }}>{rarName(key)}</span></td>
                                        <td>{biome(p.biomeName)}</td>
                                        <td>{p.egg ? t(`egg.${p.egg}`, { fallback: humanizeEgg(p.egg) }) : p.acquisition}</td>
                                        <td><span className="rh-gold-pill">{formatMoneyPerSec(p.base)}</span></td>
                                        <td>{formatMoneyPerSec(petIncome(p, 1, ECONOMY.maxPetYears))}</td>
                                        <td>{p.speed}</td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                    <details className="rh-more">
                        <summary>{t("wiki.how")}</summary>
                        <div className="rh-more-body">
                            <p className="rh-meta">{t("wiki.formula", { size: ECONOMY.incomeSizeExponent, age: ECONOMY.incomeAgeBonus, max: ECONOMY.multipliersByRebirth[7] })}</p>
                            <p className="rh-meta">{t("wiki.sizeChance", { list: SIZE_BANDS.map((b) => `${b.min}–${b.max}: ${formatPercent(b.chance)}`).join(" · ") })}</p>
                        </div>
                    </details>
                </section>
            </div>
        </>
    );
}