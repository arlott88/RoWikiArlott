import { useState } from "react";
import { REBIRTHS, PETS, RARITIES } from "../data/gameData.js";
import { petIncome } from "../utils/statFormulas.js";
import { formatMoney, formatMoneyPerSec, formatMultiplier, rarityLabel } from "../utils/formatters.js";
import { useT } from "../../../i18n.jsx";
import Mascota from "../../../components/Mascota.jsx";
import "../styles/EggCalculator.css";

export default function RebirthRequirements() {
    const t = useT("ride-and-hatch");
    const [selected, setSelected] = useState(1);
    const [owned, setOwned] = useState({});
    const [money, setMoney] = useState("");

    const rarName = (r) => t(`rarity.${r}`, { fallback: rarityLabel(r) });
    const rb = REBIRTHS[selected - 1];
    const haveCount = rb.needs.filter((n) => owned[n.petId]).length;
    const missingPets = rb.needs.length - haveCount;
    const missingMoney = Math.max(0, rb.cost - (Number(money) || 0));
    const ready = missingPets === 0 && missingMoney === 0;

    const toggle = (id) => setOwned((o) => ({ ...o, [id]: !o[id] }));
    const markAll = () => setOwned((o) => ({ ...o, ...Object.fromEntries(rb.needs.map((n) => [n.petId, true])) }));

    return (
        <>
            <Mascota texto={t("rebirth.mascot")} />
            <div className="rh-main">
                <section className="rh-panel" aria-labelledby="h-rb-cost">
                    <div className="rh-head">
                        <h2 id="h-rb-cost">Rebirth {rb.number}</h2>
                        <p className="rh-meta">{t("rebirth.from", { from: rb.number - 1, to: rb.number })}</p>
                        <select className="rh-input rh-auto rh-gold-box" value={selected} onChange={(e) => setSelected(Number(e.target.value))} aria-label={t("rebirth.choose")}>
                            {REBIRTHS.map((r) => <option key={r.number} value={r.number}>Rebirth {r.number}</option>)}
                        </select>
                    </div>
                    <dl className="rh-stats rh-stats-row">
                        <div className="rh-gold-box"><dt>{t("rebirth.cost")}</dt><dd style={{ color: "var(--oro)" }}>{formatMoney(rb.cost)}</dd></div>
                        <div><dt>{t("rebirth.multiplier")}</dt><dd>{formatMultiplier(rb.multiplierBefore)} → {formatMultiplier(rb.multiplierAfter)}</dd></div>
                        <div><dt>{t("rebirth.capacity")}</dt><dd>{rb.capacityAfter}</dd></div>
                        <div><dt>{t("rebirth.maxLuck")}</dt><dd>{rb.luckCapAfter}</dd></div>
                    </dl>
                    <div className="rh-money">
                        <label className="rh-label">{t("rebirth.money")}
                            <input className="rh-input" type="number" min={0} inputMode="numeric" placeholder={t("rebirth.example")}
                                   value={money} onChange={(e) => setMoney(e.target.value)} />
                        </label>
                        <dl className="rh-stats rh-stats-row">
                            <div className="rh-gold-box"><dt>{t("rebirth.missingMoney")}</dt><dd>{money === "" ? "—" : missingMoney > 0 ? formatMoney(missingMoney) : t("rebirth.haveMoney")}</dd></div>
                            <div className="rh-gold-box"><dt>{t("rebirth.missingPets")}</dt><dd>{missingPets > 0 ? t("rebirth.of", { n: missingPets, total: rb.needs.length }) : t("rebirth.haveAll")}</dd></div>
                        </dl>
                    </div>
                    <p className="rh-meta rh-status rh-gold-pill" role="status">{ready ? t("rebirth.ready") : t("rebirth.mark")}</p>

                    <div className="rh-head">
                        <h2>{t("rebirth.required")} · {haveCount}/{rb.needs.length}</h2>
                        <div className="rh-chips">
                            <button className="rh-chip" onClick={markAll}>{t("rebirth.markAll")}</button>
                            <button className="rh-chip" onClick={() => setOwned({})}>{t("rebirth.clear")}</button>
                        </div>
                    </div>
                    <span className="rh-bar-bg" style={{ width: "100%", height: 8, marginBottom: 8 }} aria-hidden="true">
                        <span className="rh-bar-fill" style={{ width: `${(haveCount / rb.needs.length) * 100}%`, background: "var(--oro)" }} />
                    </span>
                    <div className="rh-scroll">
                        <table className="rh-table">
                            <thead><tr><th>{t("rebirth.have")}</th><th>{t("rebirth.biome")}</th><th>Pet</th><th>{t("common.rarity")}</th><th>{t("common.baseIncome")}</th></tr></thead>
                            <tbody>
                            {rb.needs.map((n) => {
                                const pet = PETS[n.petId];
                                const name = t(`pet.${n.petId}`, { fallback: pet.name });
                                return (
                                    <tr key={n.petId}>
                                        <td>
                                            <input type="checkbox" checked={!!owned[n.petId]} onChange={() => toggle(n.petId)} aria-label={name}
                                                   style={{ accentColor: "var(--oro)", width: 18, height: 18 }} />
                                        </td>
                                        <td>{t(`biome.${n.biomeName}`, { fallback: n.biomeName })}</td>
                                        <td className="rh-pet">{name}</td>
                                        <td><span className="rh-badge" style={{ "--c": `var(--rar-${pet.rarity.toLowerCase()})` }}>{rarName(pet.rarity)}</span></td>
                                        <td>{formatMoneyPerSec(petIncome(pet))}</td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>

                    <details className="rh-more">
                        <summary>{t("rebirth.all")}</summary>
                        <div className="rh-more-body">
                            <p className="rh-meta">{t("rebirth.help")}</p>
                            <div className="rh-scroll">
                                <table className="rh-table">
                                    <thead><tr>
                                        <th>Rebirth</th><th>{t("rebirth.cost")}</th><th>{t("rebirth.multiplier")}</th><th>{t("rebirth.capacity")}</th><th>{t("rebirth.maxLuck")}</th><th>{t("rebirth.petsByRarity")}</th>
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
                                                            {n} {rarName(rar)}
                                                        </span>
                                                    ))}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="rh-meta" style={{ marginTop: 10 }}>{t("rebirth.tapRow")}</p>
                        </div>
                    </details>
                </section>
            </div>
        </>
    );
}