import types from "../data/types.js";
import { COLORS } from "./Reference.jsx";
import { BADGE } from "./Anidex.jsx";

// Etiqueta de tipo al estilo del juego: banda con degradado, icono a la izquierda y nombre con contorno
function TypeLabel({ t, id }) {
    const [, path] = BADGE[id] ?? BADGE.Normal;
    return (
        <span className="an-tl" style={{ "--c": COLORS[id] ?? "#a8a29a" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={path} />
            </svg>
            {t("tag_" + id, id)}
        </span>
    );
}

export default function Types({ t }) {
    const names = Object.keys(types);
    const labels = (list) => (list.length ? list.map((name) => <TypeLabel key={name} t={t} id={name} />) : "—");
    return (
        <section className="rh-panel">
            <div className="rh-head"><h2>{t("types")}</h2></div>
            <div className="rh-scroll">
                <table className="rh-table an-wrap">
                    <thead>
                    <tr>
                        <th>{t("type", "Tipo")}</th>
                        <th className="up">▲ {t("advantage")}</th>
                        <th className="down">▼ {t("disadvantage")}</th>
                    </tr>
                    </thead>
                    <tbody>
                    {names.map((type) => (
                        <tr key={type}>
                            <td><TypeLabel t={t} id={type} /></td>
                            <td>{labels(types[type].strong)}</td>
                            {/* Debilidad: los tipos que le hacen ×2 */}
                            <td>{labels(names.filter((n) => types[n].strong.includes(type)))}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}