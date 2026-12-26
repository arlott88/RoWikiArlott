import { useContext } from "react";
import { LanguageContext } from "../i18n.jsx";

export const GUIDE_CONTENT = {
    eleon: {
        es: {
            howTitle: "Cómo usar la guía de Eleon",
            howText:
                "Usa las pestañas superiores para recorrer la Eleonpedia, consultar la Tier List, armar tu equipo de 6 Eleon y revisar la tabla de tipos. Dentro de cada ficha encontrarás estadísticas base, evolución, movimientos, pasiva, naturaleza recomendada y dónde conseguirlo.",
            mechTitle: "Mecánicas y consejos clave",
            mechItems: [
                "En la Eleonpedia puedes buscar por nombre y filtrar por tipo o rareza; ordena por cualquier estadística o por la suma total para detectar tus mejores opciones.",
                "Cada ficha muestra el set de 4 movimientos recomendado según el nivel de tu Eleon, sus estadísticas, evoluciones, pasiva oculta y la ruta donde aparece.",
                "La Tier List combina estadísticas base, pasiva, movimientos y cobertura de tipos para clasificar a todos los Eleon de SS a D.",
                "En Armar equipo puedes elegir hasta 6 Eleon, cambiar sus movimientos y ver qué tipos cubre tu equipo y contra cuáles deberías protegerte.",
            ],
            faqTitle: "Preguntas frecuentes",
            faqs: [
                {
                    q: "¿Qué es Eleon y de qué trata la Eleonpedia?",
                    a: "Eleon es un juego de Roblox con criaturas coleccionables. La Eleonpedia reúne todas las fichas con estadísticas base, tipos, evoluciones, movimientos por nivel, pasivas y descripción de cada Eleon.",
                },
                {
                    q: "¿Cómo evoluciona cada Eleon?",
                    a: "Cada ficha muestra su cadena de evolución y el requisito exacto: el nivel necesario o la piedra especial que debe usarse, como la Piedra Primordial o las piedras elementales.",
                },
                {
                    q: "¿Cómo se calcula la Tier List de Eleon?",
                    a: "La clasificación es una guía no oficial que pondera un 50% las estadísticas (con más peso en velocidad y ataque principal), un 20% la pasiva, un 20% los movimientos y un 10% los tipos.",
                },
                {
                    q: "¿Cómo armo el mejor equipo de Eleon?",
                    a: "En la pestaña Equipo elige hasta 6 Eleon y sus movimientos. La herramienta revisa la cobertura de tipos, los tipos sin ventaja, los puntos débiles y te sugiere cambios para completar el equipo.",
                },
                {
                    q: "¿Los datos de Eleon son oficiales?",
                    a: "RoWikiArlott es una wiki independiente creada por fans. Los datos se recopilan del juego y pueden cambiar con las actualizaciones.",
                },
            ],
        },
        en: {
            howTitle: "How to use the Eleon guide",
            howText:
                "Use the top tabs to browse the Eleonpedia, check the Tier List, build your team of 6 Eleon and review the type chart. Each detail page shows base stats, evolution, moves, passive ability, recommended nature and where to find it.",
            mechTitle: "Key mechanics and tips",
            mechItems: [
                "In the Eleonpedia you can search by name and filter by type or rarity; sort by any stat or total to spot your best picks.",
                "Every entry shows a recommended 4-move set for your Eleon's level, along with stats, evolutions, hidden passive and the route where it appears.",
                "The Tier List combines base stats, passive, moves and type coverage to rank every Eleon from SS to D.",
                "In the Team Builder you can pick up to 6 Eleon, change their moves and see which types your team covers and which ones you should watch out for.",
            ],
            faqTitle: "Frequently asked questions",
            faqs: [
                {
                    q: "What is Eleon and what does the Eleonpedia include?",
                    a: "Eleon is a Roblox game with collectible creatures. The Eleonpedia gathers every entry with base stats, types, evolutions, moves by level, passives and a short description.",
                },
                {
                    q: "How does each Eleon evolve?",
                    a: "Each entry shows its evolution chain and exact requirement: the level needed or the special stone to use, such as the Primordial Stone or elemental stones.",
                },
                {
                    q: "How is the Eleon Tier List calculated?",
                    a: "It is an unofficial guide weighted 50% stats (speed and main attack matter more), 20% passive, 20% moves and 10% types.",
                },
                {
                    q: "How do I build the best Eleon team?",
                    a: "In the Team Builder, pick up to 6 Eleon and their moves. The tool checks type coverage, missing advantages, weak spots and suggests swaps to complete your team.",
                },
                {
                    q: "Is the Eleon data official?",
                    a: "RoWikiArlott is an independent fan-made wiki. Data is collected from the game and may change after updates.",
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
