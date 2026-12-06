// formatters.js — solo formato de texto/números. Sin lógica de juego.
import { RARITY_LABEL_ES } from "../data/gameData.js";

const SUFFIXES = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];

export function formatMoney(n) {
    if (!Number.isFinite(n)) return "—";
    const abs = Math.abs(n);
    for (const [v, s] of SUFFIXES) {
        if (abs >= v) {
            const x = n / v;
            return `$${x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)}${s}`;
        }
    }
    return `$${Math.round(n).toLocaleString("es-PE")}`;
}

export const formatMoneyPerSec = (n) => `${formatMoney(n)}/s`;

// Porcentaje con decimales adaptativos: 62.5% · 0.50% · 0.0123%
export function formatPercent(p) {
    if (!Number.isFinite(p)) return "—";
    const v = p * 100;
    if (v === 0) return "0%";
    if (v >= 10) return `${v.toFixed(2).replace(/\.?0+$/, "")}%`;
    if (v >= 1) return `${v.toFixed(2)}%`;
    if (v >= 0.01) return `${v.toFixed(3)}%`;
    return `${v.toFixed(5)}%`;
}

// "1 en 200"
export function formatOneIn(p) {
    if (!p || p <= 0) return "—";
    const n = 1 / p;
    if (n < 1.05) return "1 en 1";
    return `1 en ${n >= 100 ? Math.round(n).toLocaleString("es-PE") : n.toFixed(1)}`;
}

export function formatDelta(base, adjusted) {
    if (!base) return "—";
    const d = (adjusted / base - 1) * 100;
    const sign = d > 0 ? "+" : "";
    return `${sign}${Math.abs(d) >= 100 ? d.toFixed(0) : d.toFixed(1)}%`;
}

export function formatMultiplier(x) {
    return `×${Number.isInteger(x) ? x : x.toFixed(2).replace(/0$/, "")}`;
}

export function formatDuration(minutes) {
    if (minutes >= 60) {
        const h = Math.floor(minutes / 60);
        const m = Math.round(minutes % 60);
        return m ? `${h} h ${m} min` : `${h} h`;
    }
    return `${minutes} min`;
}

export const rarityLabel = (r) => RARITY_LABEL_ES[r] || r;

// Convierte THEME en variables CSS (--oro, --fondo, --rar-common ...)
export function themeToCssVars(theme) {
    const vars = {
        "--fondo": theme.fondo, "--panel": theme.panel, "--panel2": theme.panel2,
        "--oro": theme.oro, "--blanco": theme.blanco, "--tenue": theme.tenue,
        "--marca": theme.fuenteMarca, "--texto": theme.fuenteTexto,
    };
    for (const [k, v] of Object.entries(theme.rarezas)) vars[`--rar-${k.toLowerCase()}`] = v;
    return vars;
}