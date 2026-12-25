// Mapa de URLs limpias (es sin prefijo, en bajo /en) y resolución de rutas.
// Se comparte entre cliente, servidor (SSR) y el generador de sitemap.
import dex from "./games/animon/data/anidex.js";
import { PETS } from "./games/ride-and-hatch/data/petsData.js";
import eleons from "./games/eleon/data/eleons.js";
import animonEs from "./games/animon/i18n/es.json";
import animonEn from "./games/animon/i18n/en.json";
import eleonEs from "./games/eleon/i18n/es.json";
import eleonEn from "./games/eleon/i18n/en.json";

export const SITE_URL = "https://www.rowikiarlott.top";
export const SITE_NAME = "RoWikiArlott";
export const LANGS = ["es", "en"];
export const DEFAULT_LANG = "es";

export const RIDE_TABS = ["wiki", "mutations", "eggs", "compare", "rebirths"];
export const ANIMON_VIEWS = ["dex", "abilities", "types", "raids", "breed", "nature", "versus", "EVs", "tierlist"];
export const ELEON_VIEWS = ["pedia", "tierlist", "team", "types"];
export const LEGAL_PAGES = ["privacidad", "terminos", "contacto"];

const SEG = {
    es: {
        ride: "ride",
        mutations: "mutaciones",
        eggs: "huevos",
        compare: "comparador",
        rebirths: "renacimientos",
        pets: "mascotas",
        animon: "animon",
        dex: "anidex",
        abilities: "habilidades",
        types: "tipos",
        raids: "jefes-raid",
        breed: "crianza",
        nature: "naturaleza",
        versus: "comparador",
        EVs: "evs",
        tierlist: "tier-list",
        eleon: "eleon",
        team: "equipo",
        pedia: "pedia",
        privacidad: "privacidad",
        terminos: "terminos",
        contacto: "contacto",
    },
    en: {
        ride: "ride",
        mutations: "mutations",
        eggs: "eggs",
        compare: "comparator",
        rebirths: "rebirths",
        pets: "pets",
        animon: "animon",
        dex: "anidex",
        abilities: "abilities",
        types: "types",
        raids: "raid-bosses",
        breed: "breeding",
        nature: "nature",
        versus: "comparator",
        EVs: "evs",
        tierlist: "tier-list",
        eleon: "eleon",
        team: "team",
        pedia: "pedia",
        privacidad: "privacy",
        terminos: "terms",
        contacto: "contact",
    },
};

export const ANIMON_DICT = { es: animonEs, en: animonEn };
export const ELEON_DICT = { es: eleonEs, en: eleonEn };

export const animonName = (a, lang = DEFAULT_LANG) => ANIMON_DICT[lang]?.[`animon.${a.id}`] ?? a.name;
export const eleonName = (e, lang = DEFAULT_LANG) => ELEON_DICT[lang]?.[`eleon.${e.id}`] ?? e.name;

export const slugify = (value) =>
    String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

export const petSlug = (pet) => slugify(pet.name);
export const humanizeEgg = (id) =>
    `${String(id ?? "").replace(/Egg$/, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2")} Egg`;

const PET_BY_SLUG = new Map(Object.values(PETS).map((pet) => [petSlug(pet), pet]));

export const animonById = (id) => dex.find((a) => a.id === Number(id)) ?? null;
export const petBySlug = (slug) => PET_BY_SLUG.get(slug) ?? null;

const prefix = (lang) => (lang === "en" ? "/en" : "");

// ---------- Constructores de URL ----------

export const homePath = (lang = DEFAULT_LANG) => prefix(lang) || "/";

export const ridePath = (lang = DEFAULT_LANG, tab = "wiki") =>
    `${prefix(lang)}/${SEG[lang].ride}${tab && tab !== "wiki" ? `/${SEG[lang][tab]}` : ""}`;

export const petDetailPath = (lang = DEFAULT_LANG, petOrId) => {
    const pet = typeof petOrId === "string" ? PETS[petOrId] : petOrId;
    return `${prefix(lang)}/${SEG[lang].ride}/${SEG[lang].pets}/${petSlug(pet)}`;
};

export const animonPath = (lang = DEFAULT_LANG, view = "dex") =>
    `${prefix(lang)}/${SEG[lang].animon}${view && view !== "dex" ? `/${SEG[lang][view]}` : ""}`;

export const animonDetailPath = (lang = DEFAULT_LANG, animon) =>
    `${prefix(lang)}/${SEG[lang].animon}/${SEG[lang].dex}/${animon.id}-${slugify(animonName(animon, lang))}`;

export const eleonPath = (lang = DEFAULT_LANG, view = "pedia") =>
    `${prefix(lang)}/${SEG[lang].eleon}${view && view !== "pedia" ? `/${SEG[lang][view]}` : ""}`;

export const eleonDetailPath = (lang = DEFAULT_LANG, eleon) =>
    `${prefix(lang)}/${SEG[lang].eleon}/${SEG[lang].pedia}/${eleon.id}-${slugify(eleonName(eleon, lang))}`;

export const legalPath = (lang = DEFAULT_LANG, page = "privacidad") =>
    `${prefix(lang)}/${SEG[lang][page]}`;

// Ruta canónica (y en el otro idioma) de cualquier ruta ya resuelta.
export function pathForRoute(route, lang = route.lang) {
    switch (route.kind) {
        case "home":
            return homePath(lang);
        case "ride":
            return ridePath(lang, route.tab);
        case "ride-pet":
            return petDetailPath(lang, route.pet);
        case "animon":
            return animonPath(lang, route.view);
        case "animon-detail":
            return animonDetailPath(lang, route.animon);
        case "eleon":
            return eleonPath(lang, route.view);
        case "eleon-detail":
            return eleonDetailPath(lang, route.eleon);
        case "legal":
            return legalPath(lang, route.page);
        default:
            return homePath(lang);
    }
}

export function canonicalPath(route) {
    return route.kind === "not-found" ? null : pathForRoute(route, route.lang);
}

// ---------- Resolución de pathname -> ruta ----------

export function normalizePath(raw = "/") {
    let path = String(raw || "/").split(/[?#]/)[0];
    try {
        path = decodeURIComponent(path);
    } catch {
        // deja el path tal cual si no es decodificable
    }
    if (!path.startsWith("/")) path = `/${path}`;
    path = path.replace(/\/{2,}/g, "/");
    if (path.length > 1) path = path.replace(/\/+$/, "");
    return path || "/";
}

export function matchRoute(raw = "/") {
    const path = normalizePath(raw);
    const parts = path.split("/").filter(Boolean);
    let lang = DEFAULT_LANG;
    let segs = parts;
    if (parts[0] === "en") {
        lang = "en";
        segs = parts.slice(1);
    }
    const s = SEG[lang];
    const make = (kind, extra = {}) => ({ kind, lang, path, ...extra });

    if (!segs.length) return make("home");

    if (segs.length === 1) {
        if (segs[0] === s.ride) return make("ride", { tab: "wiki" });
        if (segs[0] === s.animon) return make("animon", { view: "dex" });
        if (segs[0] === s.eleon) return make("eleon", { view: "pedia" });
        const page = LEGAL_PAGES.find((p) => s[p] === segs[0]);
        if (page) return make("legal", { page });
    }

    if (segs.length === 2) {
        if (segs[0] === s.ride) {
            const tab = RIDE_TABS.find((t) => t !== "wiki" && s[t] === segs[1]);
            if (tab) return make("ride", { tab });
        }
        if (segs[0] === s.animon) {
            const view = ANIMON_VIEWS.find((v) => v !== "dex" && s[v] === segs[1]);
            if (view) return make("animon", { view });
        }
        if (segs[0] === s.eleon) {
            const view = ELEON_VIEWS.find((v) => s[v] === segs[1]);
            if (view) return make("eleon", { view });
        }
    }

    if (segs.length === 3) {
        if (segs[0] === s.ride && segs[1] === s.pets) {
            const pet = petBySlug(segs[2]);
            if (pet) return make("ride-pet", { pet });
        }
        if (segs[0] === s.animon && segs[1] === s.dex) {
            const m = /^(\d+)(?:-|$)/.exec(segs[2]);
            const animon = m ? animonById(m[1]) : null;
            // Solo el slug canónico (id-nombre en el idioma de la URL); variantes dan 404.
            const canonical = animon && `${animon.id}-${slugify(animonName(animon, lang))}`;
            if (animon && segs[2] === canonical) return make("animon-detail", { animon });
        }
        if (segs[0] === s.eleon && segs[1] === s.pedia) {
            const m = /^(\d+)(?:-|$)/.exec(segs[2]);
            const eleon = m ? eleons.find((x) => x.id === Number(m[1])) : null;
            const canonical = eleon && `${eleon.id}-${slugify(eleonName(eleon, lang))}`;
            if (eleon && segs[2] === canonical) return make("eleon-detail", { eleon });
        }
    }

    return make("not-found");
}

// ---------- Todas las rutas canónicas (para SSG y sitemap) ----------

export function allCanonicalRoutes() {
    const list = [];
    for (const lang of LANGS) {
        list.push({ kind: "home", lang, path: homePath(lang) });
        for (const tab of RIDE_TABS) list.push({ kind: "ride", lang, tab, path: ridePath(lang, tab) });
        for (const pet of Object.values(PETS)) list.push({ kind: "ride-pet", lang, pet, path: petDetailPath(lang, pet) });
        for (const view of ANIMON_VIEWS) list.push({ kind: "animon", lang, view, path: animonPath(lang, view) });
        for (const animon of dex) list.push({ kind: "animon-detail", lang, animon, path: animonDetailPath(lang, animon) });
        for (const view of ELEON_VIEWS) list.push({ kind: "eleon", lang, view, path: eleonPath(lang, view) });
        for (const eleon of eleons) list.push({ kind: "eleon-detail", lang, eleon, path: eleonDetailPath(lang, eleon) });
        for (const page of LEGAL_PAGES) list.push({ kind: "legal", lang, page, path: legalPath(lang, page) });
    }
    return list;
}