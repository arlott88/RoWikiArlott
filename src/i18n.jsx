import { createContext, useContext, useState } from "react";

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
        "lastUpdate": "Last update",
    },
};

// Lee automáticamente los es.json y en.json de cada juego (a cualquier profundidad)
const files = import.meta.glob("./**/i18n/*.json", { eager: true, import: "default" });

// Busca el JSON de un juego sin importar en qué subcarpeta esté
const findFile = (game, lang) =>
    files[Object.keys(files).find((path) => path.endsWith(`/${game}/i18n/${lang}.json`))];

export const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(() => localStorage.getItem("lang") || "es");

    const change = (value) => {
        localStorage.setItem("lang", value);
        setLang(value);
    };

    return <LanguageContext.Provider value={{ lang, setLang: change }}>{children}</LanguageContext.Provider>;
}

export function useT(game) {
    const { lang } = useContext(LanguageContext);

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
    const { lang, setLang } = useContext(LanguageContext);

    return (
        <div className="rw-lang" role="group" aria-label="Idioma / Language">
            {[["es", "Español"], ["en", "English"]].map(([id, label]) => (
                <button
                    key={id}
                    type="button"
                    className={`rw-lang-btn ${lang === id ? "on" : ""}`}
                    aria-pressed={lang === id}
                    onClick={() => setLang(id)}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}