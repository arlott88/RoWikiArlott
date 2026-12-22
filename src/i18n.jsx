/* oxlint-disable react/only-export-components */
import React, { createContext, useContext, useEffect } from "react";
import { Link, useRouter } from "./router.jsx";
import { DEFAULT_LANG, homePath, pathForRoute } from "./routes.js";

// Textos comunes a toda la web
const SHARED = {
    es: {
        "sidebar.collapse": "Colapsar menú",
        "sidebar.expand": "Desplegar menú",
        "sidebar.hide": "Ocultar menú",
        "sidebar.show": "Mostrar juegos",
        "sidebar.games": "Juegos de Roblox",
        "game.ride.name": "Monta y Eclosiona",
        "game.ride.tag": "Calculadora + Wiki",
        "game.animon.name": "Animon",
        "game.animon.tag": "Wiki",
        "game.eleon.name": "Eleon",
        "game.eleon.tag": "Wiki",
        "lastUpdate": "Última actualización",
    },
    en: {
        "sidebar.collapse": "Collapse menu",
        "sidebar.expand": "Expand menu",
        "sidebar.hide": "Hide menu",
        "sidebar.show": "Show games",
        "sidebar.games": "Roblox games",
        "game.ride.name": "Ride and Hatch",
        "game.ride.tag": "Calculator + Wiki",
        "game.animon.name": "Animon",
        "game.animon.tag": "Wiki",
        "game.eleon.name": "Eleon",
        "game.eleon.tag": "Wiki",
        "lastUpdate": "Last update",
    },
};

// Lee automáticamente los es.json y en.json de cada juego (a cualquier profundidad)
const files = import.meta.glob("./**/i18n/*.json", { eager: true, import: "default" });

// Busca el JSON de un juego sin importar en qué subcarpeta esté
const findFile = (game, lang) => {
    if (!game) return undefined;
    const key = Object.keys(files).find((path) => path.endsWith(`/${game}/i18n/${lang}.json`));
    return key ? files[key] : undefined;
};

export const LanguageContext = createContext(null);

export function LanguageProvider({ children, initialLang = DEFAULT_LANG }) {
    const router = useRouter();
    const lang = router?.lang ?? initialLang;

    const setLang = (value) => {
        if (!router?.route || router.route.kind === "not-found") {
            router?.navigate?.(homePath(value));
            return;
        }
        router.navigate(pathForRoute(router.route, value));
    };

    // Guarda la preferencia local (la URL sigue mandando sobre el idioma).
    useEffect(() => {
        try {
            localStorage.setItem("lang", lang);
        } catch {
            // sin almacenamiento disponible
        }
    }, [lang]);

    return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
    const ctx = useContext(LanguageContext);
    const router = useRouter();
    return ctx?.lang ?? router.lang ?? DEFAULT_LANG;
}

export function useT(game) {
    const { lang } = useContext(LanguageContext) ?? { lang: DEFAULT_LANG };

    return (key, vars = {}) => {
        const text = findFile(game, lang)?.[key]
            ?? SHARED[lang]?.[key]
            ?? vars.fallback
            ?? findFile(game, "es")?.[key]
            ?? key;
        return String(text).replace(/\{(\w+)\}/g, (m, name) => vars[name] ?? m);
    };
}

export function LanguageSelector() {
    const router = useRouter();
    const { lang } = router;
    const swap = (target) =>
        router.route && router.route.kind !== "not-found"
            ? pathForRoute(router.route, target)
            : homePath(target);

    return (
        <div className="rw-lang" role="group" aria-label="Idioma / Language">
            {[["es", "Español"], ["en", "English"]].map(([id, label]) => (
                <Link
                    key={id}
                    to={swap(id)}
                    className={`rw-lang-btn ${lang === id ? "on" : ""}`}
                    lang={id}
                    hrefLang={id}
                    aria-current={lang === id ? "page" : undefined}
                >
                    {label}
                </Link>
            ))}
        </div>
    );
}
