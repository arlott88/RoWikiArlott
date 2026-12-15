import React, { useState, useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import Sidebar from "./Sidebar.jsx";
import RideApp from "./games/ride-and-hatch/RideApp.jsx";
import { LanguageSelector } from "./i18n.jsx";
import AnimonApp from "./games/animon/AnimonApp.jsx";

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
        <div className="rw-shell">
            <Sidebar activeGame={activeGame} onSelectGame={handleSelectGame} />

            <main className="rw-content">
                <div className="rw-language-container">
                    <LanguageSelector />
                </div>

                {activeGame === "ride" && <RideApp />}
                {activeGame === "animon" && <AnimonApp />}
            </main>

            <Analytics />
        </div>
    );
}