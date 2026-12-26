import { useContext } from "react";
import { LanguageContext } from "../i18n.jsx";
import { Link } from "../router.jsx";
import { homePath } from "../routes.js";

const PAGES = {
    privacidad: {
        es: {
            title: "Política de Privacidad",
            updated: "Última actualización: 20 de diciembre de 2026",
            sections: [
                {
                    h: "1. Información que recopilamos",
                    p: "RoWikiArlott no requiere registro ni solicita datos personales identificables. Tu preferencia de idioma se guarda únicamente de forma local en tu navegador mediante localStorage.",
                },
                {
                    h: "2. Analítica y cookies de terceros",
                    p: "Este sitio utiliza Vercel Analytics para medir visitas agregadas y Google AdSense para mostrar publicidad. Google y sus socios pueden usar cookies para mostrar anuncios relevantes según tus visitas anteriores.",
                },
                {
                    h: "3. Control de cookies",
                    p: "Puedes desactivar el uso de cookies personalizadas desde la configuración de tu navegador o visitando la página de configuración de anuncios de Google.",
                },
            ],
        },
        en: {
            title: "Privacy Policy",
            updated: "Last updated: December 20, 2026",
            sections: [
                {
                    h: "1. Information we collect",
                    p: "RoWikiArlott does not require registration or collect personally identifiable information. Your language preference is stored locally in your browser via localStorage.",
                },
                {
                    h: "2. Analytics and third-party cookies",
                    p: "This site uses Vercel Analytics for aggregated traffic metrics and Google AdSense to serve advertisements. Google and its partners may use cookies to serve ads based on prior visits.",
                },
                {
                    h: "3. Managing cookies",
                    p: "You can disable personalized advertising cookies in your browser settings or through Google's Ad Settings.",
                },
            ],
        },
    },
    terminos: {
        es: {
            title: "Términos y Condiciones",
            updated: "Última actualización: 20 de diciembre de 2026",
            sections: [
                {
                    h: "1. Sitio no oficial de fans",
                    p: "RoWikiArlott es un fan-site independiente de carácter informativo y educativo. No está afiliado, patrocinado ni respaldado por Roblox Corporation ni por los desarrolladores oficiales de los juegos cubiertos en este sitio.",
                },
                {
                    h: "2. Propiedad intelectual",
                    p: "Todos los nombres de juegos, personajes, criaturas y marcas mencionadas pertenecen a sus respectivos propietarios. Las calculadoras, tablas y guías editoriales se ofrecen gratuitamente para la comunidad.",
                },
                {
                    h: "3. Exactitud de los datos",
                    p: "Aunque actualizamos las estadísticas y probabilidades con cada parche del juego, los desarrolladores pueden modificar valores en cualquier momento sin previo aviso.",
                },
            ],
        },
        en: {
            title: "Terms & Conditions",
            updated: "Last updated: December 20, 2026",
            sections: [
                {
                    h: "1. Unofficial fan-site",
                    p: "RoWikiArlott is an independent, informational fan-site. It is not affiliated with, sponsored by, or endorsed by Roblox Corporation or the official developers of the games covered on this site.",
                },
                {
                    h: "2. Intellectual property",
                    p: "All game names, characters, creatures, and trademarks belong to their respective owners. Calculators, tables, and guides are provided free of charge for the community.",
                },
                {
                    h: "3. Data accuracy",
                    p: "While we keep stats and odds updated with each game patch, developers may change in-game values at any time without prior notice.",
                },
            ],
        },
    },
    contacto: {
        es: {
            title: "Acerca de y Contacto",
            updated: "RoWikiArlott · Wiki y calculadoras para juegos de Roblox",
            sections: [
                {
                    h: "¿Qué es RoWikiArlott?",
                    p: "RoWikiArlott reúne wikis completas de Eleon y Animon: Eleonpedia con stats, evoluciones, movimientos, tier list y equipos; Anidex con 185 fichas, crianza, raids, tipos, EVs y comparadores para progresar más rápido en tus juegos favoritos de Roblox.",
                },
                {
                    h: "Contacto y reportes",
                    p: "Si detectas un error en una fórmula, un dato desactualizado tras una actualización o quieres sugerir una mejora, puedes escribirnos a contacto@rowikiarlott.top.",
                },
            ],
        },
        en: {
            title: "About & Contact",
            updated: "RoWikiArlott · Wiki and calculators for Roblox games",
            sections: [
                {
                    h: "What is RoWikiArlott?",
                    p: "RoWikiArlott brings together complete Eleon and Animon wikis: the Eleonpedia with stats, evolutions, moves, tier list and team builder; and the Anidex with 185 entries, breeding, raids, types, EVs and comparators to help players progress faster in Roblox games.",
                },
                {
                    h: "Contact and feedback",
                    p: "If you spot a formula issue, outdated data after a game update, or want to suggest an improvement, reach out at contacto@rowikiarlott.top.",
                },
            ],
        },
    },
};

export default function LegalPage({ page }) {
    const { lang } = useContext(LanguageContext);
    const data = PAGES[page]?.[lang] ?? PAGES[page]?.es;
    if (!data) return null;

    return (
        <section className="rh-wrap rw-legal">
            <div>
                <Link className="rh-chip" to={homePath(lang)}>
                    ← {lang === "en" ? "Back to home" : "Volver al inicio"}
                </Link>
            </div>
            <article className="rw-legal-body">
                <h1>{data.title}</h1>
                <p className="rh-meta">{data.updated}</p>
                {data.sections.map((s, i) => (
                    <div key={i} className="rw-legal-sec">
                        <h2>{s.h}</h2>
                        <p>{s.p}</p>
                    </div>
                ))}
            </article>
        </section>
    );
}
