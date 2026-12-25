/* global __LAST_UPDATE_ANIMON__, __LAST_UPDATE_RIDE__ */
// Metadatos únicos por ruta (title, description, canonical, hreflang, Open Graph,
// Twitter y JSON-LD) + sitemap.xml y robots.txt. Se usa en SSR/prerender y en cliente.
import dex from "./games/animon/data/anidex.js";
import abilities from "./games/animon/data/abilities.js";
import eleons from "./games/eleon/data/eleons.js";
import rideEs from "./games/ride-and-hatch/i18n/es.json";
import rideEn from "./games/ride-and-hatch/i18n/en.json";
import { ECONOMY } from "./games/ride-and-hatch/data/gameData.js";
import { petIncome } from "./games/ride-and-hatch/utils/statFormulas.js";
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
    humanizeEgg,
    pathForRoute,
    ridePath,
} from "./routes.js";

const STAT_KEYS = ["hp", "attack", "defense", "spAttack", "spDefense", "speed"];
const RIDE_DICT = { es: rideEs, en: rideEn };

const LAST_UPDATE = {
    animon: typeof __LAST_UPDATE_ANIMON__ !== "undefined" && __LAST_UPDATE_ANIMON__ ? __LAST_UPDATE_ANIMON__ : "2026-12-20",
    ride: typeof __LAST_UPDATE_RIDE__ !== "undefined" && __LAST_UPDATE_RIDE__ ? __LAST_UPDATE_RIDE__ : "2026-12-20",
    eleon: typeof __LAST_UPDATE_ELEON__ !== "undefined" && __LAST_UPDATE_ELEON__ ? __LAST_UPDATE_ELEON__ : "2026-12-20",
};

const latest = () =>
    Math.max(LAST_UPDATE.animon, LAST_UPDATE.ride, LAST_UPDATE.eleon);

// Etiquetas y descripciones únicas de cada sección estática.
const META = {
    es: {
        home: {
            title: "RoWikiArlott — Wikis y calculadoras: Animon y Ride and Hatch",
            description: "Wikis y calculadoras para juegos de Roblox: Anidex de Animon con 185 fichas, crianza, raids, tipos, EVs y calculadora de huevos de Ride and Hatch.",
            h1: "RoWikiArlott: wikis y calculadoras para juegos de Roblox",
        },
        ride: {
            wiki: {
                title: "Pets de Ride and Hatch — Ingresos, rareza y velocidad",
                description: "Lista completa de los 56 pets de Ride and Hatch (Roblox) con rareza, bioma, huevo, ingreso base por segundo, ingreso al año 100 y velocidad de montura.",
                h1: "Wiki de Pets de Ride and Hatch",
            },
            mutations: {
                title: "Mutaciones de Ride and Hatch — Primordial y su multiplicador",
                description: "Consulta la mutación Primordial de Ride and Hatch (Roblox): multiplicador de ingresos ×1.5, cómo se consigue con la Piedra Primordial, probabilidad y precio.",
                h1: "Mutaciones de Ride and Hatch",
            },
            eggs: {
                title: "Huevos de Ride and Hatch — Calculadora de probabilidades",
                description: "Calcula las probabilidades reales de eclosión de cada huevo de Ride and Hatch (Roblox) según tu nivel de Suerte, tu Rebirth y los boosts de evento activos.",
                h1: "Calculadora de huevos de Ride and Hatch",
            },
            compare: {
                title: "Comparador de Pets de Ride and Hatch — Dinero por segundo",
                description: "Compara dos mascotas de Ride and Hatch (Roblox) por dinero por segundo combinando tamaño, edad, mutación y multiplicador de Rebirth para ver cuál rinde más.",
                h1: "Comparador de pets de Ride and Hatch",
            },
            rebirths: {
                title: "Rebirths de Ride and Hatch — Requisitos y multiplicadores",
                description: "Guía de Rebirths de Ride and Hatch (Roblox): costo en dinero, pets requeridos de cada bioma, multiplicador de ingresos, capacidad y suerte máxima por Rebirth.",
                h1: "Rebirths de Ride and Hatch",
            },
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
                title: "Eleonpedia — Eleon con stats, evoluciones, movimientos y pasiva",
                description: "Consulta la Eleonpedia: fichas de Eleon con estadísticas base, evolución, movimientos por nivel, descripción y habilidad pasiva con lo que desbloquea.",
                h1: "Eleonpedia — Fichas de Eleon",
            },
            tierlist: {
                title: "Tier List de Eleon — Ranking por stats, pasiva y tipos",
                description: "Tier list de Eleon (Roblox) de SS a D según estadísticas base, pasiva, tipos y repertorio de ataques.",
                h1: "Tier List de Eleon",
            },
            team: {
                title: "Armar equipo de Eleon — Cobertura de tipos",
                description: "Arma un equipo de 6 Eleon (Roblox), elige sus movimientos y revisa qué tipos cubre, sus puntos débiles y a quién cambiar.",
                h1: "Armar equipo de Eleon",
            },
            types: {
                title: "Tabla de tipos de Eleon — Ventajas y desventajas",
                description: "Consulta las ventajas y desventajas de cada tipo de Eleon (Roblox).",
                h1: "Tabla de tipos de Eleon",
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
            description: "La página que buscas no existe o ha cambiado de dirección. Explora las wikis y calculadoras de Animon y Ride and Hatch en RoWikiArlott.",
            h1: "Página no encontrada",
        },
    },
    en: {
        home: {
            title: "RoWikiArlott — Animon & Ride and Hatch wikis and calculators",
            description: "Wikis and calculators for Roblox games: the 185-entry Animon Anidex, breeding, raids, types, EVs, and the Ride and Hatch egg calculator and pet wiki.",
            h1: "RoWikiArlott: wikis and calculators for Roblox games",
        },
        ride: {
            wiki: {
                title: "Ride and Hatch Pet Wiki — Income, rarity and speed",
                description: "Full list of all 56 Ride and Hatch pets in Roblox with rarity, biome, egg, base income per second, year 100 income and mount speed.",
                h1: "Ride and Hatch Pet Wiki",
            },
            mutations: {
                title: "Ride and Hatch Mutations — Primordial multiplier and price",
                description: "Check the Primordial mutation in Ride and Hatch on Roblox: ×1.5 income multiplier, how to get it with a Primordial Stone, success chance and price.",
                h1: "Ride and Hatch Mutations",
            },
            eggs: {
                title: "Ride and Hatch Egg Calculator — Hatch odds and Luck",
                description: "Calculate real hatch odds for every Ride and Hatch egg in Roblox based on your Luck level, Rebirth cap and active event boosts.",
                h1: "Ride and Hatch Egg Calculator",
            },
            compare: {
                title: "Ride and Hatch Pet Comparator — Money per second",
                description: "Compare two Ride and Hatch pets in Roblox by money per second using size, age, mutation and Rebirth multiplier to see which one earns more.",
                h1: "Ride and Hatch Pet Comparator",
            },
            rebirths: {
                title: "Ride and Hatch Rebirths — Costs and multipliers",
                description: "Ride and Hatch Rebirth guide for Roblox: money cost, required pets from each biome, income multiplier, pet capacity and max Luck per Rebirth.",
                h1: "Ride and Hatch Rebirths",
            },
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
                title: "Eleonpedia — Eleon stats, evolutions, moves and passive",
                description: "Browse the Eleonpedia: Eleon entries with base stats, evolution, moves learned by level, description and passive ability with what it unlocks.",
                h1: "Eleonpedia — Eleon entries",
            },
            tierlist: {
                title: "Eleon Tier List — Ranked by stats, passive and types",
                description: "Eleon (Roblox) tier list from SS to D based on base stats, passive ability, types and movepool.",
                h1: "Eleon Tier List",
            },
            team: {
                title: "Eleon Team Builder — Type coverage",
                description: "Build a team of 6 Eleon (Roblox), choose their moves and check type coverage, weak spots and who to swap.",
                h1: "Eleon Team Builder",
            },
            types: {
                title: "Eleon Type Chart — Strengths and weaknesses",
                description: "See the strengths and weaknesses of every Eleon (Roblox) type.",
                h1: "Eleon Type Chart",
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
            description: "The page you are looking for does not exist or has moved. Explore the Animon and Ride and Hatch wikis and calculators on RoWikiArlott.",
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
        ride: { "@type": "VideoGame", name: "Ride and Hatch", gamePlatform: "Roblox" },
        animon: { "@type": "VideoGame", name: "Animon", gamePlatform: "Roblox" },
        eleon: { "@type": "VideoGame", name: "Eleon", gamePlatform: "Roblox" },
    },
    en: {
        ride: { "@type": "VideoGame", name: "Ride and Hatch", gamePlatform: "Roblox" },
        animon: { "@type": "VideoGame", name: "Animon", gamePlatform: "Roblox" },
        eleon: { "@type": "VideoGame", name: "Eleon", gamePlatform: "Roblox" },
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
        ? [" — Stats, tipo y movimientos | Eleon", " — Stats y movimientos | Eleon", " — Stats y tipo | Eleon", " — Stats y tipo"]
        : [" — Stats, type and moves | Eleon", " — Stats and moves | Eleon", " — Stats and type | Eleon", " — Stats and type"];
    const title = baseTitle + (suffixes.find((s) => baseTitle.length + s.length <= 60) ?? "");
    const description = clip(lang === "es"
        ? `Ficha de ${name} (#${num}) en Eleonpedia: tipo ${typeText}, pasiva ${abilityName}, ${totalStats} de stats base y ${evoText}. Consulta sus movimientos, evolución y descripción.`
        : `${name} (#${num}) in Eleonpedia: ${typeText} type, ${abilityName} passive, ${totalStats} base stats and ${evoText}. View moves, evolution and description.`);
    const h1 = `${name} (#${num})`;
    const path = pathForRoute(route, lang);
    const url = absUrl(path);
    const items = [
        { name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) },
        { name: "Eleon", path: eleonPath(lang) },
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
        ogImage: `${SITE_URL}/Arlott.png`,
        jsonLd: {
            "@context": "https://schema.org",
            "@graph": [
                jsonLdWebPage({ lang, url, name: title, description, about: GAME_ABOUT[lang].eleon }),
                jsonLdBreadcrumb(lang, items),
            ],
        },
    };
}

function ridePetMeta(route) {
    const { pet, lang } = route;
    const dict = RIDE_DICT[lang] ?? RIDE_DICT.es;
    const name = dict[`pet.${pet.id}`] ?? pet.name;
    const rarityKey = pet.group === "exclusive" ? "EXCLUSIVE" : pet.rarity;
    const rarity = dict[`rarity.${rarityKey}`] ?? rarityKey;
    const biome = dict[`biome.${pet.biomeName}`] ?? pet.biomeName;
    const eggLabel = pet.egg
        ? dict[`egg.${pet.egg}`] ?? humanizeEgg(pet.egg)
        : dict[`biome.${pet.acquisition}`] ?? (pet.acquisition === "Lunar" ? dict["rarity.LUNAR"] : pet.acquisition);
    const base = Math.round(pet.base);
    const year100 = Math.round(petIncome(pet, 1, ECONOMY.maxPetYears));

    const baseTitle = lang === "es" ? `${name} en Ride and Hatch` : `${name} in Ride and Hatch`;
    const title = baseTitle + (lang === "es"
        ? (baseTitle.length + 31 <= 60 ? " — Ingresos, rareza y velocidad" : " — Ingresos")
        : (baseTitle.length + 29 <= 60 ? " — Income, rarity and speed" : " — Income"));
    const source = pet.egg
        ? (lang === "es" ? `huevo ${eggLabel}` : `from the ${eggLabel}`)
        : (lang === "es" ? `se obtiene en ${eggLabel}` : `obtained from ${eggLabel}`);
    const description = clip(lang === "es"
        ? `Ficha de ${name} en Ride and Hatch: rareza ${rarity}, origen ${biome}, ${source}, ingreso base $${base}/s, $${year100}/s al año 100 y velocidad ${pet.speed}.`
        : `${name} in Ride and Hatch: ${rarity} rarity, ${biome} origin, ${source}, $${base}/s base income, $${year100}/s at year 100 and ${pet.speed} mount speed.`);
    const h1 = name;
    const path = pathForRoute(route, lang);
    const url = absUrl(path);
    const items = [
        { name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) },
        { name: "Ride and Hatch", path: ridePath(lang) },
        { name: lang === "es" ? "Wiki de Pets" : "Pet Wiki", path: ridePath(lang, "wiki") },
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
                jsonLdWebPage({ lang, url, name: title, description, about: GAME_ABOUT[lang].ride }),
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
    if (route.kind === "ride-pet") return ridePetMeta(route);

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
    } else if (route.kind === "ride") {
        data = base.ride[route.tab];
        about = GAME_ABOUT[lang].ride;
        items = [{ name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) }];
        if (route.tab !== "wiki") items.push({ name: "Ride and Hatch", path: ridePath(lang) });
        items.push({ name: data.h1, path: ridePath(lang, route.tab) });
        if (route.tab === "wiki") faqGame = "ride";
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
        items = [{ name: lang === "es" ? "Inicio" : "Home", path: homePath(lang) }, { name: data.h1, path: eleonPath(lang, route.view) }];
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
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            description: data.description,
            inLanguage: lang === "en" ? "en" : "es",
            publisher: {
                "@type": "Organization",
                name: SITE_NAME,
                url: `${SITE_URL}/`,
                logo: { "@type": "ImageObject", url: `${SITE_URL}/Arlott.png` },
            },
        });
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
    if (route.kind === "ride" || route.kind === "ride-pet") return LAST_UPDATE.ride;
    if (route.kind === "animon" || route.kind === "animon-detail") return LAST_UPDATE.animon;
    if (route.kind === "eleon" || route.kind === "eleon-detail") return LAST_UPDATE.eleon;
    return latest();
}

function sitemapPolicy(route) {
    if (route.kind === "home") return { changefreq: "weekly", priority: "1.0" };
    if (route.kind === "ride" && route.tab === "wiki") return { changefreq: "weekly", priority: "0.9" };
    if (route.kind === "animon" && route.view === "dex") return { changefreq: "weekly", priority: "0.9" };
    if (route.kind === "eleon" && route.view === "pedia") return { changefreq: "weekly", priority: "0.9" };
    if (route.kind === "ride" || route.kind === "animon" || route.kind === "eleon") return { changefreq: "monthly", priority: "0.7" };
    if (route.kind === "animon-detail") return { changefreq: "monthly", priority: "0.6" };
    if (route.kind === "eleon-detail") return { changefreq: "monthly", priority: "0.6" };
    if (route.kind === "ride-pet") return { changefreq: "monthly", priority: "0.5" };
    return { changefreq: "yearly", priority: "0.2" };
}

export function renderSitemapXml(routes = allCanonicalRoutes()) {
    const urls = routes.map((route) => {
        const loc = absUrl(pathForRoute(route, route.lang));
        const es = absUrl(pathForRoute(route, "es"));
        const en = absUrl(pathForRoute(route, "en"));
        const { changefreq, priority } = sitemapPolicy(route);
        return [
            "  <url>",
            `    <loc>${escXml(loc)}</loc>`,
            `    <lastmod>${lastmodFor(route)}</lastmod>`,
            `    <changefreq>${changefreq}</changefreq>`,
            `    <priority>${priority}</priority>`,
            `    <xhtml:link rel="alternate" hreflang="es" href="${escXml(es)}" />`,
            `    <xhtml:link rel="alternate" hreflang="en" href="${escXml(en)}" />`,
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${escXml(es)}" />`,
            "  </url>",
        ].join("\n");
    });
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

export function renderRobotsTxt() {
    return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}