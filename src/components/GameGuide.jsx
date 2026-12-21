import { useContext } from "react";
import { LanguageContext } from "../i18n.jsx";

export const GUIDE_CONTENT = {
    ride: {
        es: {
            howTitle: "Cómo usar la guía de Ride and Hatch",
            howText:
                "Elige una pestaña arriba según lo que necesites: explora todas las mascotas en la Wiki, calcula probabilidades reales de eclosión ajustadas por tu nivel de Suerte y Boosts, compara ingresos por segundo entre dos mascotas o planifica tu próximo Rebirth marcando las mascotas que ya tienes.",
            mechTitle: "Mecánicas y consejos clave",
            mechItems: [
                "Los ingresos escalan con el tamaño (exponente 1.25), los años de la mascota (+5% por año hasta 100 años) y el multiplicador de Rebirth.",
                "Los huevos con suerte máxima (cap según tu Rebirth) multiplican las probabilidades de rarezas altas y desbloquean mascotas Secret y Lunar.",
                "En el Comparador puedes combinar mutaciones y nivel de Rebirth para saber exactamente qué mascota produce más dinero por segundo.",
            ],
            faqTitle: "Preguntas frecuentes",
            faqs: [
                {
                    q: "¿Cómo se calculan las probabilidades de los huevos?",
                    a: "La calculadora parte de las tasas base de cada huevo y aplica el multiplicador efectivo según tu nivel de Suerte, el límite de tu Rebirth y cualquier Boost activo.",
                },
                {
                    q: "¿Qué influye más en el dinero por segundo de una mascota?",
                    a: "Su ingreso base, la mutación aplicada, el tamaño (hasta 2.0), la edad (hasta 100 años) y tu multiplicador actual de Rebirth.",
                },
                {
                    q: "¿Cómo sé si ya estoy listo para hacer Rebirth?",
                    a: "En la pestaña Rebirths selecciona tu nivel objetivo, introduce tu dinero actual y marca las mascotas requeridas que ya posees para ver cuánto te falta.",
                },
                {
                    q: "¿Los datos de la calculadora son oficiales?",
                    a: "RoWikiArlott es un proyecto independiente creado por fans. Los valores se verifican directamente con las fórmulas y tablas del juego.",
                },
            ],
        },
        en: {
            howTitle: "How to use the Ride and Hatch guide",
            howText:
                "Pick a tab above based on your goal: browse every pet in the Wiki, calculate real hatch odds adjusted by your Luck level and Boosts, compare income per second between two pets, or plan your next Rebirth by checking off the pets you already own.",
            mechTitle: "Key mechanics and tips",
            mechItems: [
                "Income scales with pet size (1.25 exponent), age (+5% per year up to 100 years), and your Rebirth multiplier.",
                "Raising Luck up to your Rebirth cap boosts high-rarity odds and improves your chances for Secret and Lunar pets.",
                "In the Comparator you can combine mutations and Rebirth levels to see which pet generates more money per second.",
            ],
            faqTitle: "Frequently asked questions",
            faqs: [
                {
                    q: "How are egg hatch odds calculated?",
                    a: "The calculator starts from each egg's base rates and applies the effective multiplier from your Luck level, Rebirth cap, and any active Boost.",
                },
                {
                    q: "What affects a pet's money per second the most?",
                    a: "Its base income, active mutation, size (up to 2.0), age (up to 100 years), and your current Rebirth multiplier.",
                },
                {
                    q: "How do I check if I am ready for a Rebirth?",
                    a: "Open the Rebirths tab, select your target Rebirth, enter your current money, and check off the required pets you already have.",
                },
                {
                    q: "Are these calculator numbers official?",
                    a: "RoWikiArlott is an independent fan-made wiki. All values are verified against the game's formulas and data tables.",
                },
            ],
        },
    },
    animon: {
        es: {
            howTitle: "Cómo usar la guía de Animon",
            howText:
                "Usa las pestañas superiores para consultar el Anidex completo, revisar habilidades y probabilidades de tirada, comprobar la tabla de tipos, preparar equipos contra Jefes de Raid, calcular EVs o comparar dos Animon lado a lado con sus IVs y naturalezas.",
            mechTitle: "Mecánicas y consejos clave",
            mechItems: [
                "Toca cualquier movimiento dentro de la ficha de un Animon para desplegar su descripción completa, cambios de estadísticas y efectos de estado.",
                "En Jefes de Raid verás los tipos recomendados (×4 y ×2) y los mejores Animon para romper escudos por fases en Tótems o enfrentar jefes de evento.",
                "La Tier List ordena los Animon según sus estadísticas base, movimientos disponibles y cobertura de tipos.",
            ],
            faqTitle: "Preguntas frecuentes",
            faqs: [
                {
                    q: "¿Cómo veo los detalles y movimientos de un Animon?",
                    a: "Haz clic en cualquier ficha del Anidex o en un nombre dentro de la Tier List o Raids para abrir su página completa con estadísticas, evoluciones y learnset.",
                },
                {
                    q: "¿Cómo funciona la tabla de efectividad de tipos?",
                    a: "Cada tipo muestra contra qué elementos hace daño ×2 (ventaja) y contra cuáles hace ×0.5 (poco eficaz). Si un Animon tiene dos tipos, los multiplicadores se combinan.",
                },
                {
                    q: "¿Qué Animon conviene llevar a una Raid?",
                    a: "En la pestaña Jefes de Raid puedes filtrar por Tótems, Raids de Evento o Jefes de Mundo para ver sus mecánicas y los Animon recomendados con ventaja de tipo.",
                },
                {
                    q: "¿Cómo comparo dos Animon con mis propios IVs y EVs?",
                    a: "En la pestaña Comparador puedes seleccionar dos Animon, subir una captura de sus estadísticas o ingresar tus IVs, EVs y naturaleza manualmente.",
                },
            ],
        },
        en: {
            howTitle: "How to use the Animon guide",
            howText:
                "Use the top tabs to browse the full Anidex, inspect abilities and roll rates, check the type chart, prepare teams for Raid Bosses, plan EVs, or compare two Animon side by side with their real IVs and natures.",
            mechTitle: "Key mechanics and tips",
            mechItems: [
                "Click any move inside an Animon's detail page to expand its full description, stat changes, and status effects.",
                "The Raid Bosses tab lists recommended types (×4 and ×2) and top Animon to break segmented Totem shields or clear Event Raids.",
                "The Tier List ranks Animon using their base stats, movepool, and type coverage.",
            ],
            faqTitle: "Frequently asked questions",
            faqs: [
                {
                    q: "How do I view an Animon's stats and learnset?",
                    a: "Click any card in the Anidex, or click an Animon name in the Tier List or Raid Bosses tab, to open its full detail page.",
                },
                {
                    q: "How does the type chart work?",
                    a: "Each type lists its ×2 advantages and ×0.5 resistances. Dual-type Animon multiply both type modifiers together.",
                },
                {
                    q: "Which Animon should I bring to a Raid Boss?",
                    a: "Open the Raid Bosses tab to filter by Totems, Event Raids, or World Bosses and check their mechanics alongside recommended counter Animon.",
                },
                {
                    q: "How can I compare two Animon with my own IVs and EVs?",
                    a: "Go to the Compare builds tab to pick two Animon and either upload a stat-sheet screenshot or enter IVs, EVs, and nature manually.",
                },
            ],
        },
    },
};

export default function GameGuide({ game }) {
    const { lang } = useContext(LanguageContext);
    const data = GUIDE_CONTENT[game]?.[lang] ?? GUIDE_CONTENT[game]?.es;
    if (!data) return null;

    return (
        <section className="rw-guide rh-wrap" aria-label={data.howTitle}>
            <div className="rw-guide-grid">
                <article className="rw-guide-block">
                    <h2>{data.howTitle}</h2>
                    <p>{data.howText}</p>
                </article>
                <article className="rw-guide-block">
                    <h2>{data.mechTitle}</h2>
                    <ul>
                        {data.mechItems.map((item, i) => (
                            <li key={i}>{item}</li>
                        ))}
                    </ul>
                </article>
            </div>

            <div className="rw-faq">
                <h2>{data.faqTitle}</h2>
                <div className="rw-faq-list">
                    {data.faqs.map((item, i) => (
                        <details key={i} className="rw-faq-item">
                            <summary>
                                <h3>{item.q}</h3>
                            </summary>
                            <p>{item.a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
