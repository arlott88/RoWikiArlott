import { useT } from "../../../i18n.jsx";
import { Link, useLang } from "../../../router.jsx";
import { petDetailPath, ridePath, humanizeEgg } from "../../../routes.js";
import { ECONOMY } from "../data/gameData.js";
import { allPets, petIncome, incomeBySizeBand } from "../utils/statFormulas.js";
import { formatMoneyPerSec, formatPercent, rarityLabel } from "../utils/formatters.js";
import Mascota from "../../../components/Mascota.jsx";
import "../styles/EggCalculator.css";

export default function PetDetail({ pet }) {
    const t = useT("ride-and-hatch");
    const lang = useLang();
    if (!pet) return null;

    const name = t(`pet.${pet.id}`, { fallback: pet.name });
    const rarityKey = pet.group === "exclusive" ? "EXCLUSIVE" : pet.rarity;
    const rarity = t(`rarity.${rarityKey}`, { fallback: rarityLabel(rarityKey) });
    const biome = t(`biome.${pet.biomeName}`, { fallback: pet.biomeName });
    const source = pet.egg
        ? t(`egg.${pet.egg}`, { fallback: humanizeEgg(pet.egg) })
        : t(`biome.${pet.acquisition}`, { fallback: pet.acquisition });
    const bands = incomeBySizeBand(pet, 1);
    const year100 = petIncome(pet, 1, ECONOMY.maxPetYears);
    const formula = t("wiki.formula", {
        size: ECONOMY.incomeSizeExponent,
        age: ECONOMY.incomeAgeBonus,
        max: ECONOMY.multipliersByRebirth[7],
    });
    const related = allPets()
        .filter((p) => p.id !== pet.id && ((pet.egg && p.egg === pet.egg) || p.biomeName === pet.biomeName))
        .sort((a, b) => Math.abs(a.base - pet.base) - Math.abs(b.base - pet.base))
        .slice(0, 6);

    return (
        <>
            <Mascota texto={t("petDetail.mascot")} />
            <div className="rh-main">
                <section className="rh-panel rh-pet-detail" aria-labelledby="h-pet">
                    <div className="rh-head">
                        <div className="rh-row">
                            <Link className="rh-chip" to={ridePath(lang, "wiki")}>← {t("petDetail.back")}</Link>
                        </div>
                        <div className="rh-row">
                            <span className="rh-badge" style={{ "--c": `var(--rar-${rarityKey.toLowerCase()})` }}>{rarity}</span>
                        </div>
                    </div>
                    <h2 id="h-pet">{name}</h2>
                    <dl className="rh-stats rh-stats-row">
                        <div><dt>{t("wiki.origin")}</dt><dd>{biome}</dd></div>
                        <div><dt>{t("wiki.egg")}</dt><dd>{source}</dd></div>
                        <div><dt>{t("common.baseIncome")}</dt><dd>{formatMoneyPerSec(pet.base)}</dd></div>
                        <div><dt>{t("wiki.year100")}</dt><dd>{formatMoneyPerSec(year100)}</dd></div>
                        <div><dt>{t("common.speed")}</dt><dd>{pet.speed}</dd></div>
                    </dl>

                    <h3 className="rh-subtitle">{t("petDetail.incomeTitle")}</h3>
                    <div className="rh-scroll">
                        <table className="rh-table">
                            <thead>
                                <tr>
                                    <th>{t("petDetail.size")}</th>
                                    <th>{t("petDetail.range")}</th>
                                    <th>{t("petDetail.chance")}</th>
                                    <th>{t("petDetail.mult")}</th>
                                    <th>{t("petDetail.income1")}</th>
                                    <th>{t("petDetail.income100")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bands.map((b) => (
                                    <tr key={`${b.min}-${b.max}`}>
                                        <td className="rh-pet">{t(`size.${b.name}`, { fallback: b.name })}</td>
                                        <td>{b.min}–{b.max}</td>
                                        <td>{formatPercent(b.chance)}</td>
                                        <td>×{b.mult.toFixed(2)}</td>
                                        <td>{formatMoneyPerSec(b.income)}</td>
                                        <td>{formatMoneyPerSec(petIncome(pet, b.mid, ECONOMY.maxPetYears))}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="rh-meta rh-pet-formula">{formula}</p>

                    <div className="rh-pet-tools">
                        <div>
                            <h3 className="rh-subtitle">{t("petDetail.tools")}</h3>
                            <div className="rh-chips">
                                <Link className="rh-chip" to={ridePath(lang, "eggs")}>{t("petDetail.eggLink")}</Link>
                                <Link className="rh-chip" to={ridePath(lang, "compare")}>{t("petDetail.compareLink")}</Link>
                                <Link className="rh-chip" to={ridePath(lang, "rebirths")}>{t("tabs.rebirths")}</Link>
                            </div>
                        </div>
                        {related.length > 0 && (
                            <div>
                                <h3 className="rh-subtitle">{t("petDetail.related")}</h3>
                                <div className="rh-chips">
                                    {related.map((p) => (
                                        <Link key={p.id} className="rh-chip" to={petDetailPath(lang, p)}>
                                            {t(`pet.${p.id}`, { fallback: p.name })}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}
