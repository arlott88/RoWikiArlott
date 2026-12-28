/* global __LAST_UPDATE_ANIMON__, __LAST_UPDATE_ELEON__, __LAST_UPDATE_HOME__, __LAST_UPDATE_LEGAL__ */
// Metadatos únicos por ruta (title, description, canonical, hreflang, Open Graph,
// Twitter y JSON-LD) + sitemap.xml y robots.txt. Se usa en SSR/prerender y en cliente.
import dex from "./games/animon/data/anidex.js";
import abilities from "./games/animon/data/abilities.js";
import eleons from "./games/eleon/data/eleons.js";
import { GUIDE_CONTENT } from "./components/GameGuide.jsx";
import {
    ANIMON_DICT,
    ELEON_DICT,
    SITE_NAME,
    SITE_URL,
    allCanonicalRoutes,
    animonName,
    animonPath,
    eleonName,
    eleonPath,
    homePath,
    pathForRoute,
} from "./routes.js";

const STAT_KEYS = ["hp", "attack", "defense", "spAttack", "spDefense", "speed"];
const ELEON_COUNT = eleons.length;
const ELEON_TYPE_COUNT = new Set(eleons.flatMap((e) => e.types)).size;

const eleonFiles = import.meta.glob("./games/eleon/assets/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });
const imgKey = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
const ELEON_IMAGES = Object.fromEntries(
    Object.entries(eleonFiles).map(([ruta, url]) => [imgKey(ruta.split("/").pop().replace(/\.\w+$/, "")), url]),
);

const isValidIsoDate = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const d = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
};

const pickValidDate = (value, fallback = null) =>
    isValidIsoDate(value) ? value : (isValidIsoDate(fallback) ? fallback : null);

const latestDate = (...dates) => {
    const valid = dates.filter(isValidIsoDate).sort();
    return valid.length ? valid[valid.length - 1] : null;
};

const LAST_UPDATE = {
    animon: pickValidDate(typeof __LAST_UPDATE_ANIMON__ !== "undefined" ? __LAST_UPDATE_ANIMON__ : null, "2026-12-20"),
    eleon: pickValidDate(typeof __LAST_UPDATE_ELEON__ !== "undefined" ? __LAST_UPDATE_ELEON__ : null, "2026-12-20"),
    home: pickValidDate(typeof __LAST_UPDATE_HOME__ !== "undefined" ? __LAST_UPDATE_HOME__ : null),
    legal: pickValidDate(typeof __LAST_UPDATE_LEGAL__ !== "undefined" ? __LAST_UPDATE_LEGAL__ : null),
};

// Etiquetas y descripciones únicas de cada sección estática.
const META = {
    es: {
        home: {
            title: "RoWikiArlott — Eleons Wiki y Animon Wiki (Roblox)",
            description: `Eleons Wiki y guía de Animon en Roblox: ${ELEON_COUNT} Eleons con estadísticas, ataques, pasivas, evoluciones, tier list y constructor de equipos, más ${dex.length} Animon.`,
            h1: "RoWikiArlott: Eleons Wiki y guías de Roblox",
        },
        animon: {
            dex: {
                title: "Anidex de Animon — 185 Animon con stats, tipos y evoluciones",
                description: "Explora el Anidex completo de Animon (Roblox): 185 fichas con estadísticas base, tipos, habilidades, evoluciones, learnset y formas de conseguirlos.",
                h1: "Anidex de Animon",
            },
            abilities: {
                title: "Habilidades de Animon — Lista por rareza y probabilidad",
                description: "Todas las habilidades de Animon (Roblox) ordenadas por rareza (común, rara, épica, legendaria, signature y secreta), con su efecto y probabilidad al girar.",
                h1: "Habilidades de Animon",
            },
            types: {
                title: "Tipos de Animon — Fortalezas, debilidades y resistencias",
                description: "Tabla de tipos de Animon (Roblox) con las fortalezas ×2, debilidades ×0.5 y resistencias de cada tipo para preparar equipos y counters en raids.",
                h1: "Tipos de Animon",
            },
            raids: {
                title: "Jefes de Raid de Animon — Mecánicas, tipos y counters",
                description: "Guía de Jefes de Raid de Animon (Roblox): tótems, raids de evento y jefes de mundo con mecánicas, tipos recomendados ×4 y ×2 y los mejores Animon.",
                h1: "Jefes de Raid de Animon",
            },
            breed: {
                title: "Crianza de Animon — Calculadora de IVs y árbol de cría",
                description: "Calculadora de crianza de Animon (Roblox): compara los IV de dos padres y la cría, descubre a cuál reemplazar y guarda tus mejores parejas en el árbol de cría.",
                h1: "Crianza de Animon",
            },
            nature: {
                title: "Calculadora de Naturaleza de Animon — Dedúcela por sus stats",
                description: "Calculadora de naturaleza de Animon (Roblox): introduce nivel, IV y estadísticas de tu Animon para deducir su naturaleza y ver los resultados posibles.",
                h1: "Calculadora de naturaleza de Animon",
            },
            versus: {
                title: "Comparador de Animon — Stats reales con IV, EV y naturaleza",
                description: "Compara dos Animon (Roblox) con sus IV, EV, nivel y naturaleza reales para ver cuál tiene mejores estadísticas en combate antes de criarlos o entrenarlos.",
                h1: "Comparador de Animon",
            },
            EVs: {
                title: "EVs de Animon — Cuántos EV da cada Animon al derrotarlo",
                description: "Consulta cuántos EVs otorga cada Animon de Animon (Roblox) al ser derrotado, filtrable por PS, Ataque, Defensa, At. especial, Def. especial y Velocidad.",
                h1: "EVs de Animon",
            },
            tierlist: {
                title: "Tier List de Animon — Ranking por rendimiento y stats",
                description: "Tier list de Animon (Roblox) con los 185 Animon clasificados de SSS a F según estadísticas base, habilidad, movimientos, sinergia y cobertura de tipos.",
                h1: "Tier List de Animon",
            },
        },
        eleon: {
            pedia: {
                title: "Eleons Wiki (Eleonpedia) — Criaturas, stats y ataques",
                description: `Eleons Wiki completa (Roblox): ${ELEON_COUNT} Eleons y criaturas con estadísticas base, tipos, evoluciones, ataques por nivel, pasiva oculta y rutas.`,
                h1: "Eleons Wiki — Eleonpedia de criaturas y stats",
            },
            tierlist: {
                title: "Tier List de Eleons — Mejores criaturas y estrategias",
                description: `Tier list de Eleons (Roblox) de SS a D: los ${ELEON_COUNT} Eleons clasificados por estadísticas, pasiva, ataques y tipos. Descubre los mejores y sus counters.`,
                h1: "Tier List de Eleons",
            },
            team: {
                title: "Armar equipo de Eleons — Estrategias y cobertura de tipos",
                description: "Arma tu equipo de 6 Eleons en Roblox: elige las mejores criaturas y ataques y revisa la cobertura de tipos, puntos débiles y estrategias.",
                h1: "Armar equipo de Eleons",
            },
            types: {
                title: "Tipos de Eleons — Tabla de fortalezas y debilidades",
                description: `Tabla de tipos de Eleons (Roblox): consulta las ventajas y debilidades de los ${ELEON_TYPE_COUNT} tipos para preparar tu equipo y cubrir cada combate.`,
                h1: "Tabla de tipos de Eleons",
            },
        },
        legal: {
            privacidad: {
                title: "Política de Privacidad — RoWikiArlott",
                description: "Política de privacidad de RoWikiArlott: datos que guarda la web (solo preferencia de idioma local), Vercel Analytics, Google AdSense y cookies.",
                h1: "Política de Privacidad",
            },
            terminos: {
                title: "Términos y Condiciones — RoWikiArlott",
                description: "Términos y condiciones de RoWikiArlott: fan-site independiente no oficial, propiedad intelectual de los juegos y exactitud de calculadoras y datos.",
                h1: "Términos y Condiciones",
            },
            contacto: {
                title: "Acerca de y Contacto — RoWikiArlott",
                description: "Conoce qué es RoWikiArlott, la wiki y calculadoras para juegos de Roblox, y escribe a contacto@rowikiarlott.top para reportar errores o sugerencias.",
                h1: "Acerca de y Contacto",
            },
        },
        notFound: {
            title: "Página no encontrada (404) — RoWikiArlott",
            description: "La página que buscas no existe o ha cambiado de dirección. Explora la wiki de Eleon y el Anidex de Animon en RoWikiArlott.",
            h1: "Página no encontrada",
        },
    },
    en: {
        home: {
            title: "RoWikiArlott — Eleons Wiki & Animon Wiki (Roblox)",
            description: `Eleons Wiki and Animon guide for Roblox: ${ELEON_COUNT} Eleons with stats, moves, passives, evolutions, tier list and team builder, plus ${dex.length} Animon entries.`,
            h1: "RoWikiArlott: Eleons Wiki and Roblox guides",
        },
        animon: {
            dex: {
                title: "Animon Anidex — 185 Animon with stats, types, evolutions",
                description: "Browse the complete Animon Anidex on Roblox: 185 entries with base stats, types, abilities, evolutions, learnset and where to find each Animon.",
                h1: "Animon Anidex",
            },
            abilities: {
                title: "Animon Abilities — Full list by rarity and roll chance",
                description: "Every Animon ability on Roblox sorted by rarity (common, uncommon, rare, epic, legendary, signature and secret) with its effect and roll chance.",
                h1: "Animon Abilities",
            },
            types: {
                title: "Animon Types — Strengths, weaknesses and resistances",
                description: "Animon type chart for Roblox with ×2 strengths, ×0.5 weaknesses and resistances for every type to build better teams and raid counters.",
                h1: "Animon Types",
            },
            raids: {
                title: "Animon Raid Bosses — Mechanics, best types and counters",
                description: "Animon Raid Boss guide for Roblox: totems, event raids and world bosses with their mechanics, recommended ×4 and ×2 types and the best Animon to use.",
                h1: "Animon Raid Bosses",
            },
            breed: {
                title: "Animon Breeding — IV calculator and breeding tree",
                description: "Animon breeding calculator for Roblox: compare the IVs of two parents and their baby, see which parent to replace and save your best pairs in the breeding tree.",
                h1: "Animon Breeding",
            },
            nature: {
                title: "Animon Nature Calculator — Find your Animon's nature",
                description: "Animon nature calculator for Roblox: enter your Animon's level, IVs and stats to work out its nature and see every possible result.",
                h1: "Animon Nature Calculator",
            },
            versus: {
                title: "Animon Compare Builds — Real stats with IVs, EVs and nature",
                description: "Compare two Animon on Roblox with real IVs, EVs, level and nature to see which one has the better battle stats before you breed or train them.",
                h1: "Animon Compare Builds",
            },
            EVs: {
                title: "Animon EVs — EV yield for every Animon",
                description: "See how many EVs each Animon grants on Roblox when defeated, filterable by stat: HP, Attack, Defense, Sp. Attack, Sp. Defense and Speed.",
                h1: "Animon EVs",
            },
            tierlist: {
                title: "Animon Tier List — Rankings by performance and stats",
                description: "Animon tier list for Roblox ranking all 185 Animon from SSS to F by base stats, ability, movepool, synergy and type coverage.",
                h1: "Animon Tier List",
            },
        },
        eleon: {
            pedia: {
                title: "Eleons Wiki (Eleonpedia) — Creatures, stats and moves",
                description: `Complete Eleons Wiki for Roblox: ${ELEON_COUNT} Eleons with base stats, types, evolutions, level-up moves, hidden passives and spawn routes.`,
                h1: "Eleons Wiki — Eleonpedia of creatures and stats",
            },
            tierlist: {
                title: "Eleons Tier List — Best creatures & strategies (Roblox)",
                description: `Eleons tier list for Roblox from SS to D: all ${ELEON_COUNT} Eleons ranked by base stats, passive ability, moves and types. Find the best Eleons and counters.`,
                h1: "Eleons Tier List",
            },
            team: {
                title: "Eleons Team Builder — Strategies and type coverage",
                description: "Build a team of 6 Eleons in Roblox: pick your creatures and moves, then check type coverage, weak spots and swap strategies for your team.",
                h1: "Eleons Team Builder",
            },
            types: {
                title: "Eleons Type Chart — Strengths and weaknesses (Roblox)",
                description: `Eleons type chart for Roblox: check the strengths and weaknesses of all ${ELEON_TYPE_COUNT} types to build a better team and cover every matchup.`,
                h1: "Eleons Type Chart",
            },
        },
        legal: {
            privacidad: {
                title: "Privacy Policy — RoWikiArlott",
                description: "RoWikiArlott privacy policy: what the site stores (only a local language preference), Vercel Analytics, Google AdSense and cookies.",
                h1: "Privacy Policy",
            },
            terminos: {
                title: "Terms & Conditions — RoWikiArlott",
                description: "RoWikiArlott terms and conditions: independent unofficial fan-site, game intellectual property, and accuracy of calculators and data.",
                h1: "Terms & Conditions",
            },
            contacto: {
                title: "About & Contact — RoWikiArlott",
                description: "Learn what RoWikiArlott is, a wiki and calculator hub for Roblox games, and email contacto@rowikiarlott.top to report issues or suggest improvements.",
                h1: "About & Contact",
            },
        },
        notFound: {
            title: "Page not found (404) — RoWikiArlott",
            description: "The page you are looking for does not exist or has moved. Explore the Eleon wiki and the Animon Anidex on RoWikiArlott.",
            h1: "Page not found",
        },
    },
};

const clip = (text, max = 160) => {
    if (text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    const space = cut.lastIndexOf(" ");
    return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[,.;:\s]+$/, "")}…`;
};

const absUrl = (path) => `${SITE_URL}${path === "/" ? "/" : path}`;

const jsonLdWebPage = ({ lang, url, name, description, about }) => ({
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: lang === "en" ? "en" : "es",
    isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/` },
    ...(about ? { about } : {}),
});

const jsonLdBreadcrumb = (lang, items) => ({
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: absUrl(item.path),
    })),
});

const jsonLdFaq = (game, lang) => {
    const faqs = (GUIDE_CONTENT[game]?.[lang] ?? GUIDE_CONTENT[game]?.es)?.faqs;
    if (!faqs?.length) return null;
    return {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
    };
};

const GAME_ABOUT = {
    es: {
        animon: { "@type": "VideoGame", name: "Animon", gamePlatform: "Roblox" },
        eleon: { "@type": "VideoGame", name: "Eleon", alternateName: "Eleons", gamePlatform: "Roblox" },
    },
    en: {
        animon: { "@type": "VideoGame", name: "Animon", gamePlatform: "Roblox" },
        eleon: { "@type": "VideoGame", name: "Eleon", alternateName: "Eleons", gamePlatform: "Roblox" },
    },
};

function animonDetailMeta(route) {
    const { animon: a, lang } = route;
    const dict = ANIMON_DICT[lang] ?? ANIMON_DICT.es;
    const name = animonName(a, lang);
    const typeText = a.types.map((tp) => dict[`tag_${tp}`] ?? tp).join(" / ");
    const abilityName = dict[`ability.${a.ability}`] ?? abilities[a.ability]?.name ?? a.ability;
    const totalStats = STAT_KEYS.reduce((sum, key) => sum + (a.baseStats[key] ?? 0), 0);
    const evolutions = a.evolvesTo.map((e) => dex.find((x) => x.id === e.into)).filter(Boolean);
    const evoNames = evolutions.map((x) => animonName(x, lang));
    const firstLevel = a.evolvesTo[0]?.level;

    let evoText;
    if (lang === "es") {
        if (evoNames.length) {
            evoText = a.evolvesTo.length === 1 && firstLevel
                ? `evoluciona a ${evoNames[0]} en el nivel ${firstLevel}`
                : `evoluciona a ${evoNames.join(" o ")}`;
        } else {
            evoText = "sin evolución";
        }
    } else if (evoNames.length) {
        evoText = a.evolvesTo.length === 1 && firstLevel
            ? `evolves into ${evoNames[0]} at level ${firstLevel}`
            : `evolves into ${evoNames.join(" or ")}`;
    } else {
        evoText = "does not evolve";
    }

    const num = a.number ?? a.id;
    const baseTitle = `${name} (#${num})`;
    const suffixes = lang === "es"
        ? [" — Stats, tipos y movimientos | Animon", " — Stats y movimientos | Animon", " — Stats y tipos | Animon", " — Stats y tipos"]
        : [" — Stats, types and moves | Animon", " — Stats and moves | Animon", " — Stats and types | Animon", " — Stats and types"];
    const title = baseTitle + (suffixes.find((s) => baseTitle.length + s.length <= 60) ?? "");
    const description = clip(lang === "es"
        ? `Ficha de ${name} (#${num}) en Animon: tipo ${typeText}, habilidad ${abilityName}, ${totalStats} de stats base y ${evoText}. Consulta sus movimientos, EVs y cómo conseguirlo.`
        : `${name} (#${num}) in Animon: ${typeText} type, ${abilityName} ability, ${totalStats} base stats and ${evoText}. View moves, EVs and how to obtain it.`);
    const h1 = `${name} (#${num})`;
    const path = pathForRoute(route, lang);
    const url = absUrl(path);
    const items = [
        { name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) },
        { name: "Animon", path: animonPath(lang) },
        { name: "Anidex", path: animonPath(lang, "dex") },
        { name, path },
    ];
    return {
        lang,
        title,
        description,
        h1,
        robots: "index, follow, max-image-preview:large",
        canonical: url,
        alternates: alternatesFor(route),
        ogType: "article",
        ogImage: `${SITE_URL}/Arlott.png`,
        jsonLd: {
            "@context": "https://schema.org",
            "@graph": [
                jsonLdWebPage({ lang, url, name: title, description, about: GAME_ABOUT[lang].animon }),
                jsonLdBreadcrumb(lang, items),
            ],
        },
    };
}

function eleonDetailMeta(route) {
    const { eleon: e, lang } = route;
    const dict = ELEON_DICT[lang] ?? ELEON_DICT.es;
    const name = eleonName(e, lang);
    const typeText = e.types.map((tp) => dict[`tag_${tp}`] ?? tp).join(" / ");
    const abilityName = dict[`ability.${e.ability}`] ?? e.ability;
    const totalStats = STAT_KEYS.reduce((sum, key) => sum + (e.baseStats[key] ?? 0), 0);
    const evolutions = e.evolvesTo.map((ev) => eleons.find((x) => x.id === ev.into)).filter(Boolean);
    const evoNames = evolutions.map((x) => eleonName(x, lang));
    const firstLevel = e.evolvesTo[0]?.level;

    let evoText;
    if (lang === "es") {
        if (evoNames.length) {
            evoText = e.evolvesTo.length === 1 && firstLevel
                ? `evoluciona a ${evoNames[0]} en el nivel ${firstLevel}`
                : `evoluciona a ${evoNames.join(" o ")}`;
        } else {
            evoText = "sin evolución";
        }
    } else if (evoNames.length) {
        evoText = e.evolvesTo.length === 1 && firstLevel
            ? `evolves into ${evoNames[0]} at level ${firstLevel}`
            : `evolves into ${evoNames.join(" or ")}`;
    } else {
        evoText = "does not evolve";
    }

    const num = e.number ?? e.id;
    const baseTitle = `${name} (#${num})`;
    const suffixes = lang === "es"
        ? [" — Stats y ataques | Eleons Wiki", " — Stats y tipos | Eleons Wiki", " — Stats y tipos | Eleons", " — Stats y tipos"]
        : [" — Stats & moves | Eleons Wiki", " — Stats & types | Eleons Wiki", " — Stats & types | Eleons", " — Stats & types"];
    const title = baseTitle + (suffixes.find((s) => baseTitle.length + s.length <= 60) ?? "");
    const description = clip(lang === "es"
        ? `${name} (#${num}) en Eleons Wiki: tipo ${typeText}, pasiva ${abilityName}, ${totalStats} de estadísticas base y ${evoText}. Consulta sus ataques, evolución y ubicación.`
        : `${name} (#${num}) in Eleons Wiki: ${typeText} type, ${abilityName} passive, ${totalStats} base stats and ${evoText}. View moves, evolution and spawn location.`);
    const h1 = `${name} (#${num})`;
    const path = pathForRoute(route, lang);
    const url = absUrl(path);
    const imgAsset = ELEON_IMAGES[imgKey(e.name)];
    const ogImage = imgAsset ? (imgAsset.startsWith("http") ? imgAsset : `${SITE_URL}${imgAsset.startsWith("/") ? "" : "/"}${imgAsset}`) : `${SITE_URL}/Arlott.png`;
    const items = [
        { name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) },
        { name: "Eleons Wiki", path: eleonPath(lang) },
        { name: "Eleonpedia", path: eleonPath(lang, "pedia") },
        { name, path },
    ];
    return {
        lang,
        title,
        description,
        h1,
        robots: "index, follow, max-image-preview:large",
        canonical: url,
        alternates: alternatesFor(route),
        ogType: "article",
        ogImage,
        jsonLd: {
            "@context": "https://schema.org",
            "@graph": [
                {
                    ...jsonLdWebPage({ lang, url, name: title, description, about: GAME_ABOUT[lang].eleon }),
                    ...(imgAsset ? { primaryImageOfPage: { "@type": "ImageObject", url: ogImage } } : {}),
                },
                jsonLdBreadcrumb(lang, items),
            ],
        },
    };
}

function alternatesFor(route) {
    return {
        es: absUrl(pathForRoute(route, "es")),
        en: absUrl(pathForRoute(route, "en")),
        "x-default": absUrl(pathForRoute(route, "es")),
    };
}

export function buildMeta(route) {
    const lang = route.lang === "en" ? "en" : "es";
    const base = META[lang];

    if (route.kind === "animon-detail") return animonDetailMeta(route);
    if (route.kind === "eleon-detail") return eleonDetailMeta(route);

    if (route.kind === "not-found") {
        return {
            lang,
            title: base.notFound.title,
            description: base.notFound.description,
            h1: base.notFound.h1,
            robots: "noindex, follow",
            canonical: null,
            alternates: null,
            ogType: "website",
            ogImage: `${SITE_URL}/Arlott.png`,
            jsonLd: null,
        };
    }

    let data;
    let about = null;
    let items = null;
    let faqGame = null;

    if (route.kind === "home") {
        data = base.home;
    } else if (route.kind === "animon") {
        data = base.animon[route.view];
        about = GAME_ABOUT[lang].animon;
        items = [{ name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) }];
        if (route.view !== "dex") items.push({ name: "Animon", path: animonPath(lang) });
        items.push({ name: data.h1, path: animonPath(lang, route.view) });
        if (route.view === "dex") faqGame = "animon";
    } else if (route.kind === "eleon") {
        data = base.eleon[route.view];
        about = GAME_ABOUT[lang].eleon;
        items = [{ name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) }];
        if (route.view !== "pedia") items.push({ name: "Eleon", path: eleonPath(lang) });
        items.push({ name: data.h1, path: eleonPath(lang, route.view) });
        if (route.view === "pedia") faqGame = "eleon";
    } else {
        data = base.legal[route.page];
        items = [
            { name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) },
            { name: data.h1, path: pathForRoute(route, lang) },
        ];
    }

    const path = pathForRoute(route, lang);
    const url = absUrl(path);
    const graph = [];

    if (route.kind === "home") {
        graph.push({
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            logo: { "@type": "ImageObject", url: `${SITE_URL}/Arlott.png` },
        });
        graph.push({
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: SITE_NAME,
            alternateName: "Eleons Wiki",
            url: `${SITE_URL}/`,
            description: data.description,
            inLanguage: lang === "en" ? "en" : "es",
            publisher: { "@id": `${SITE_URL}/#organization` },
        });
        graph.push(jsonLdWebPage({ lang, url, name: data.title, description: data.description, about: GAME_ABOUT[lang].eleon }));
    } else {
        graph.push(jsonLdWebPage({ lang, url, name: data.title, description: data.description, about }));
        graph.push(jsonLdBreadcrumb(lang, items));
    }

    if (faqGame) {
        const faq = jsonLdFaq(faqGame, lang);
        if (faq) graph.push(faq);
    }

    return {
        lang,
        title: data.title,
        description: data.description,
        h1: data.h1,
        robots: "index, follow, max-image-preview:large",
        canonical: url,
        alternates: alternatesFor(route),
        ogType: "website",
        ogImage: `${SITE_URL}/Arlott.png`,
        jsonLd: { "@context": "https://schema.org", "@graph": graph },
    };
}

// ---------- Render de etiquetas <head> para SSR/prerender ----------

const escHtml = (value) =>
    String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

const escJson = (value) => JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export function renderHeadHtml(meta) {
    const tags = [
        `<title>${escHtml(meta.title)}</title>`,
        `<meta name="description" content="${escHtml(meta.description)}" />`,
        `<meta name="robots" content="${escHtml(meta.robots)}" />`,
    ];
    if (meta.canonical) tags.push(`<link rel="canonical" href="${escHtml(meta.canonical)}" />`);
    if (meta.alternates) {
        for (const [hreflang, href] of Object.entries(meta.alternates)) {
            tags.push(`<link rel="alternate" hreflang="${escHtml(hreflang)}" href="${escHtml(href)}" data-seo-alt="true" />`);
        }
    }
    const locale = meta.lang === "en" ? "en_US" : "es_ES";
    const localeAlt = meta.lang === "en" ? "es_ES" : "en_US";
    const image = meta.ogImage ?? `${SITE_URL}/Arlott.png`;
    tags.push(
        `<meta property="og:type" content="${escHtml(meta.ogType)}" />`,
        `<meta property="og:site_name" content="${SITE_NAME}" />`,
        `<meta property="og:locale" content="${locale}" />`,
        `<meta property="og:locale:alternate" content="${localeAlt}" />`,
        `<meta property="og:title" content="${escHtml(meta.title)}" />`,
        `<meta property="og:description" content="${escHtml(meta.description)}" />`,
    );
    if (meta.canonical) tags.push(`<meta property="og:url" content="${escHtml(meta.canonical)}" />`);
    tags.push(
        `<meta property="og:image" content="${escHtml(image)}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${escHtml(meta.title)}" />`,
        `<meta name="twitter:description" content="${escHtml(meta.description)}" />`,
        `<meta name="twitter:image" content="${escHtml(image)}" />`,
    );
    if (meta.jsonLd) {
        tags.push(`<script type="application/ld+json" id="seo-jsonld">${escJson(meta.jsonLd)}</script>`);
    }
    return tags.join("\n  ");
}

// ---------- Actualización de metadatos en cliente ----------

export function applyMetaClient(meta) {
    if (typeof document === "undefined" || !meta) return;
    document.title = meta.title;
    document.documentElement.lang = meta.lang;

    const setMetaTag = (selector, attrs, content) => {
        let el = document.head.querySelector(selector);
        if (content == null) {
            if (el) el.remove();
            return;
        }
        if (!el) {
            el = document.createElement("meta");
            for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
            document.head.appendChild(el);
        }
        el.setAttribute("content", content);
    };

    setMetaTag('meta[name="description"]', { name: "description" }, meta.description);
    setMetaTag('meta[name="robots"]', { name: "robots" }, meta.robots);
    setMetaTag('meta[property="og:type"]', { property: "og:type" }, meta.ogType);
    setMetaTag('meta[property="og:site_name"]', { property: "og:site_name" }, SITE_NAME);
    setMetaTag('meta[property="og:locale"]', { property: "og:locale" }, meta.lang === "en" ? "en_US" : "es_ES");
    setMetaTag('meta[property="og:locale:alternate"]', { property: "og:locale:alternate" }, meta.lang === "en" ? "es_ES" : "en_US");
    setMetaTag('meta[property="og:title"]', { property: "og:title" }, meta.title);
    setMetaTag('meta[property="og:description"]', { property: "og:description" }, meta.description);
    setMetaTag('meta[property="og:url"]', { property: "og:url" }, meta.canonical);
    setMetaTag('meta[property="og:image"]', { property: "og:image" }, meta.ogImage);
    setMetaTag('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', { name: "twitter:title" }, meta.title);
    setMetaTag('meta[name="twitter:description"]', { name: "twitter:description" }, meta.description);
    setMetaTag('meta[name="twitter:image"]', { name: "twitter:image" }, meta.ogImage);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (meta.canonical) {
        if (!canonical) {
            canonical = document.createElement("link");
            canonical.setAttribute("rel", "canonical");
            document.head.appendChild(canonical);
        }
        canonical.setAttribute("href", meta.canonical);
    } else if (canonical) {
        canonical.remove();
    }

    document.head.querySelectorAll('link[rel="alternate"][data-seo-alt]').forEach((el) => el.remove());
    if (meta.alternates) {
        for (const [hreflang, href] of Object.entries(meta.alternates)) {
            const link = document.createElement("link");
            link.setAttribute("rel", "alternate");
            link.setAttribute("hreflang", hreflang);
            link.setAttribute("href", href);
            link.setAttribute("data-seo-alt", "true");
            document.head.appendChild(link);
        }
    }

    let script = document.getElementById("seo-jsonld");
    if (meta.jsonLd) {
        if (!script) {
            script = document.createElement("script");
            script.type = "application/ld+json";
            script.id = "seo-jsonld";
            document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(meta.jsonLd);
    } else if (script) {
        script.remove();
    }
}

// ---------- sitemap.xml y robots.txt ----------

const escXml = (value) =>
    String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function lastmodFor(route) {
    if (route.kind === "animon" || route.kind === "animon-detail") return LAST_UPDATE.animon;
    if (route.kind === "eleon" || route.kind === "eleon-detail") return LAST_UPDATE.eleon;
    if (route.kind === "home") return latestDate(LAST_UPDATE.home, LAST_UPDATE.animon, LAST_UPDATE.eleon);
    if (route.kind === "legal") return LAST_UPDATE.legal;
    return null;
}

function sitemapPolicy(route) {
    if (route.kind === "home") return { changefreq: "weekly", priority: "1.0" };
    if (route.kind === "animon" && route.view === "dex") return { changefreq: "weekly", priority: "0.9" };
    if (route.kind === "eleon" && route.view === "pedia") return { changefreq: "weekly", priority: "0.9" };
    if (route.kind === "animon" || route.kind === "eleon") return { changefreq: "monthly", priority: "0.7" };
    if (route.kind === "animon-detail") return { changefreq: "monthly", priority: "0.6" };
    if (route.kind === "eleon-detail") return { changefreq: "monthly", priority: "0.6" };
    return { changefreq: "yearly", priority: "0.2" };
}

export function renderSitemapXml(routes = allCanonicalRoutes()) {
    const seen = new Set();
    const urls = [];
    for (const route of routes) {
        const loc = absUrl(pathForRoute(route, route.lang));
        if (seen.has(loc)) continue;
        seen.add(loc);
        const es = absUrl(pathForRoute(route, "es"));
        const en = absUrl(pathForRoute(route, "en"));
        const lastmod = lastmodFor(route);
        const { changefreq, priority } = sitemapPolicy(route);
        const lines = [
            "  <url>",
            `    <loc>${escXml(loc)}</loc>`,
            ...(isValidIsoDate(lastmod) ? [`    <lastmod>${escXml(lastmod)}</lastmod>`] : []),
            `    <changefreq>${changefreq}</changefreq>`,
            `    <priority>${priority}</priority>`,
            `    <xhtml:link rel="alternate" hreflang="es" href="${escXml(es)}" />`,
            `    <xhtml:link rel="alternate" hreflang="en" href="${escXml(en)}" />`,
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${escXml(es)}" />`,
            "  </url>",
        ];
        urls.push(lines.join("\n"));
    }
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

export function renderRobotsTxt() {
    return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}