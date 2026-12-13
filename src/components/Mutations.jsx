
// Mutations.jsx — mutaciones y su multiplicador. Datos: gameData.js
import { MUTATIONS } from "../data/gameData.js";
import { formatPercent, formatMoney } from "../utils/formatters.js";
import Mascota from "./Mascota.jsx";
import "../styles/EggCalculator.css";

export default function Mutations() {
    return (
        <>
            <Mascota texto="Aquí ves cada mutación, su multiplicador y cuánto ganaría cada pet con ella." />

            <div className="rh-main">
                {MUTATIONS.map((m) => (
                    <section key={m.id} className="rh-panel" aria-label={m.name}>
                        <h2>{m.name}</h2>
                        <dl className="rh-stats rh-stats-row">
                            <div className="rh-gold-box">
                                <dt>Multiplicador</dt>
                                <dd>×{m.multiplier}</dd>
                            </div>
                            <div>
                                <dt>Se consigue con</dt>
                                <dd>{m.item}</dd>
                            </div>
                            <div>
                                <dt>Probabilidad de éxito</dt>
                                <dd>{formatPercent(m.chance)}</dd>
                            </div>
                            <div>
                                <dt>Precio</dt>
                                <dd>{formatMoney(m.price)}</dd>
                            </div>
                        </dl>
                    </section>
                ))}
            </div>
        </>
    );
}
