// useState que recuerda el valor en localStorage (sobrevive a recargar o cerrar la pestaña)
import { useCallback, useState, useSyncExternalStore } from "react";

const PREFIX = "rw:";
const cache = new Map();
const listeners = new Set();

function read(key) {
    if (!cache.has(key)) {
        let value;
        try {
            const raw = localStorage.getItem(PREFIX + key);
            if (raw !== null) value = JSON.parse(raw);
        } catch {
            // sin almacenamiento o dato dañado: se usa el valor inicial
        }
        cache.set(key, value);
    }
    return cache.get(key);
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export default function useSaved(key, initial) {
    const [fallback] = useState(initial);
    // En el servidor y al hidratar se usa el valor inicial; justo después entra el guardado
    const stored = useSyncExternalStore(subscribe, () => read(key), () => undefined);

    const set = useCallback((next) => {
        const current = read(key);
        const prev = current === undefined ? fallback : current;
        const value = typeof next === "function" ? next(prev) : next;
        cache.set(key, value);
        try {
            localStorage.setItem(PREFIX + key, JSON.stringify(value));
        } catch {
            // almacenamiento lleno o bloqueado: se mantiene en memoria
        }
        listeners.forEach((l) => l());
    }, [key, fallback]);

    return [stored === undefined ? fallback : stored, set];
}