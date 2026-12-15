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
                {MUTATIONS.map((m) => (
                    <section key={m.id} className="rh-panel" aria-label={m.name}>
                        <h2>{m.name}</h2>
                        <dl className="rh-stats rh-stats-row">
                            <div className="rh-gold-box">
                                <dt>{t("mutations.multiplier")}</dt>
                                <dd>×{m.multiplier}</dd>
                            </div>
                            <div>
                                <dt>{t("mutations.obtainedWith")}</dt>
                                <dd>{t(`item.${m.item}`, { fallback: m.item })}</dd>
                            </div>
                            <div>
                                <dt>{t("mutations.chance")}</dt>
                                <dd>{formatPercent(m.chance)}</dd>
                            </div>
                            <div>
                                <dt>{t("mutations.price")}</dt>
                                <dd>{formatMoney(m.price)}</dd>
                            </div>
                        </dl>
                    </section>
                ))}
            </div>
        </>
    );
}