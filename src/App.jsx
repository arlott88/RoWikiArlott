/* global __LAST_UPDATE_ANIMON__, __LAST_UPDATE_RIDE__ */
import React, { useEffect, useMemo } from "react";
import { Analytics } from "@vercel/analytics/react";
import Sidebar from "./Sidebar.jsx";
import RideApp from "./games/ride-and-hatch/RideApp.jsx";
import { LanguageSelector } from "./i18n.jsx";
import AnimonApp from "./games/animon/AnimonApp.jsx";
import EleonApp from "./games/eleon/EleonApp.jsx";
import LastUpdate from "./components/LastUpdate.jsx";
import GameGuide from "./components/GameGuide.jsx";
import LegalPage from "./components/LegalPage.jsx";
import Footer from "./components/Footer.jsx";
import HomePage from "./components/HomePage.jsx";
import NotFound from "./components/NotFound.jsx";
import AdSlot from "./components/AdSlot.jsx";
import { useRouter } from "./router.jsx";
import { buildMeta, applyMetaClient } from "./seo.js";

// Fecha (AAAA-MM-DD) de la última actualización de cada juego.
// Sale automáticamente del último commit de su carpeta (ver vite.config.js);
// si no se puede leer (sin git / clon superficial) se usa la fecha de respaldo.
const LAST_UPDATES = {
    ride: __LAST_UPDATE_RIDE__ ?? "2026-12-20",
    animon: __LAST_UPDATE_ANIMON__ ?? "2026-12-20",
    eleon: __LAST_UPDATE_ELEON__ ?? "2026-12-20",
};

export default function App() {
    const { route } = useRouter();
    const meta = useMemo(() => buildMeta(route), [route]);
    const isRide = route.kind === "ride" || route.kind === "ride-pet";
    const isAnimon = route.kind === "animon" || route.kind === "animon-detail";
    const isEleon = route.kind === "eleon" || route.kind === "eleon-detail";
    const isGame = isRide || isAnimon || isEleon;
    const activeGame = isRide ? "ride" : isAnimon ? "animon" : isEleon ? "eleon" : "";
    const themeGame = isAnimon ? "animon" : isEleon ? "eleon" : "ride";

    useEffect(() => {
        applyMetaClient(meta);
    }, [meta]);

    return (
        <div className="rw-shell" data-game={themeGame}>
            <Sidebar activeGame={activeGame} />

            <main className="rw-content">
                <div className="rw-topbar">
                    <LastUpdate date={isGame ? LAST_UPDATES[activeGame] : null} />
                    <LanguageSelector />
                </div>

                {route.kind === "home" && <HomePage />}
                {route.kind === "home" && <AdSlot key={`ad-home-${route.path}`} slot="home-bottom" />}
                {route.kind === "legal" && <LegalPage page={route.page} />}
                {route.kind === "not-found" && <NotFound lang={route.lang} />}

                {isGame && (
                    <>
                        <h1 className="rw-sr-only">{meta.h1}</h1>
                        {isRide ? <RideApp route={route} /> : isAnimon ? <AnimonApp route={route} /> : <EleonApp route={route} />}
                        {/* Anuncios separados entre sí por la guía/FAQ, nunca dentro de la herramienta */}
                        <AdSlot key={`ad-content-${route.path}`} slot="game-content" />
                        <GameGuide game={activeGame} />
                        <AdSlot key={`ad-footer-${route.path}`} slot="game-footer" />
                    </>
                )}

                <Footer />
            </main>

            <Analytics />
        </div>
    );
}
