// Mutations.jsx — mutaciones y su multiplicador. Datos: gameData.js
import { MUTATIONS } from "../data/gameData.js";
import { formatPercent, formatMoney } from "../utils/formatters.js";
import { useT } from "../../../i18n.jsx";
import Mascota from "../../../components/Mascota.jsx";
import "../styles/EggCalculator.css";

export default function Mutations() {
    const t = useT("ride-and-hatch");

    return (
        <>
            <Mascota texto={t("mutations.mascot")} />

            <div className="rh-main">
                <section className="rh-panel" aria-label={t("tabs.mutations")}>
                    <div className="rh-head">
                        <h2>{t("tabs.mutations")}</h2>
                        <span className="rh-meta">{MUTATIONS.length}</span>
                    </div>
                    <div className="rh-scroll">
                        <table className="rh-table">
                            <thead>
                                <tr>
                                    <th>{t("tabs.mutations")}</th>
                                    <th>{t("mutations.multiplier")}</th>
                                    <th>{t("mutations.obtainedWith")}</th>
                                    <th>{t("mutations.chance")}</th>
                                    <th>{t("mutations.price")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {MUTATIONS.map((m) => (
                                    <tr key={m.id}>
                                        <td className="rh-pet">{m.name}</td>
                                        <td><span className="rh-gold-pill">×{m.multiplier}</span></td>
                                        <td>{t(`item.${m.item}`, { fallback: m.item })}</td>
                                        <td>{formatPercent(m.chance)}</td>
                                        <td>{formatMoney(m.price)}</td>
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
