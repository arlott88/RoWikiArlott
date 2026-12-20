/* global __LAST_UPDATE_ANIMON__, __LAST_UPDATE_RIDE__ */
import React, { useState, useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import Sidebar from "./Sidebar.jsx";
import RideApp from "./games/ride-and-hatch/RideApp.jsx";
import { LanguageSelector } from "./i18n.jsx";
import AnimonApp from "./games/animon/AnimonApp.jsx";
import LastUpdate from "./components/LastUpdate.jsx";
import GameGuide from "./components/GameGuide.jsx";
import LegalPage from "./components/LegalPage.jsx";
import Footer from "./components/Footer.jsx";

const LEGAL_ROUTES = new Set(["privacidad", "terminos", "contacto"]);
const GAME_ROUTES = new Set(["ride", "animon"]);

function routeFromPath() {
    const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
    if (LEGAL_ROUTES.has(path) || GAME_ROUTES.has(path)) return path;
    return "ride";
}

// Fecha (AAAA-MM-DD) de la última actualización de cada juego.
// Sale automáticamente del último commit de su carpeta (ver vite.config.js);
// si no se puede leer (sin git / clon superficial) se usa la fecha de respaldo.
const LAST_UPDATES = {
    ride: __LAST_UPDATE_RIDE__ ?? "2026-12-20",
    animon: __LAST_UPDATE_ANIMON__ ?? "2026-12-20",
};

export default function App() {
    const [route, setRoute] = useState(routeFromPath);
    const isLegal = LEGAL_ROUTES.has(route);
    const activeGame = isLegal ? "ride" : route;

    function navigate(nextRoute) {
        setRoute(nextRoute);
        window.history.pushState({}, "", `/${nextRoute}`);
        window.scrollTo(0, 0);
    }

    useEffect(() => {
        const onPopState = () => setRoute(routeFromPath());

        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, []);

    return (
        <div className="rw-shell" data-game={activeGame}>
            <Sidebar activeGame={isLegal ? "" : activeGame} onSelectGame={navigate} />

            <main className="rw-content">
                <div className="rw-topbar">
                    <LastUpdate date={isLegal ? null : LAST_UPDATES[activeGame]} />
                    <LanguageSelector />
                </div>

                {isLegal ? (
                    <LegalPage page={route} onBack={() => navigate("ride")} />
                ) : (
                    <>
                        {activeGame === "ride" && <RideApp />}
                        {activeGame === "animon" && <AnimonApp />}
                        <GameGuide game={activeGame} />
                    </>
                )}

                <Footer onNavigate={navigate} />
            </main>

            <Analytics />
        </div>
    );
}