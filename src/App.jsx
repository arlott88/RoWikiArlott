/* global __LAST_UPDATE_ANIMON__, __LAST_UPDATE_RIDE__ */
import React, { useState, useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import Sidebar from "./Sidebar.jsx";
import RideApp from "./games/ride-and-hatch/RideApp.jsx";
import { LanguageSelector } from "./i18n.jsx";
import AnimonApp from "./games/animon/AnimonApp.jsx";
import LastUpdate from "./components/LastUpdate.jsx";

// Fecha (AAAA-MM-DD) de la última actualización de cada juego.
// Sale automáticamente del último commit de su carpeta (ver vite.config.js);
// si no se puede leer (sin git / clon superficial) se usa la fecha de respaldo.
const LAST_UPDATES = {
    ride: __LAST_UPDATE_RIDE__ ?? "2026-12-13",
    animon: __LAST_UPDATE_ANIMON__ ?? "2026-12-15",
};

export default function App() {
    const [activeGame, setActiveGame] = useState(() => {
        const path = window.location.pathname.replace("/", "");
        return path || "ride";
    });

    function handleSelectGame(gameId) {
        setActiveGame(gameId);
        window.history.pushState({}, "", `/${gameId}`);
    }

    useEffect(() => {
        const onPopState = () => {
            const path = window.location.pathname.replace("/", "");
            setActiveGame(path || "ride");
        };

        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, []);

    return (
        <div className="rw-shell" data-game={activeGame}>
            <Sidebar activeGame={activeGame} onSelectGame={handleSelectGame} />

            <main className="rw-content">
                <div className="rw-topbar">
                    <LastUpdate date={LAST_UPDATES[activeGame]} />
                    <LanguageSelector />
                </div>

                {activeGame === "ride" && <RideApp />}
                {activeGame === "animon" && <AnimonApp />}
            </main>

            <Analytics />
        </div>
    );
}