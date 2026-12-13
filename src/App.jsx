// App.jsx — marco de la app: barra con pestañas y las 5 secciones.
// Colores: THEME (gameData.js) -> variables CSS vía themeToCssVars (formatters.js).
import { useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { THEME } from "./data/gameData.js";
import { themeToCssVars } from "./utils/formatters.js";
import EggCalculator from "./components/EggCalculator.jsx";
import PetWiki from "./components/PetWiki.jsx";
import PetComparator from "./components/PetComparator.jsx";
import RebirthRequirements from "./components/RebirthRequirements.jsx";
import Mutations from "./components/Mutations.jsx";
import "./styles/EggCalculator.css";

const TABS = [
    { id: "wiki", label: "Wiki de pets", View: PetWiki },
    { id: "compare", label: "Comparador de pets", View: PetComparator },
    { id: "calc", label: "Calculadora de huevos", View: EggCalculator },
    { id: "rebirth", label: "Rebirths", View: RebirthRequirements },
    { id: "mutations", label: "Mutaciones", View: Mutations },
];

export default function App() {
    const [tab, setTab] = useState("wiki");
    const { View } = TABS.find((t) => t.id === tab);

    return (
        <div className="rh-app" style={themeToCssVars(THEME)}>
            <header className="rh-bar">
                <div className="rh-wrap rh-nav">
                    <div className="rh-logo">Ride and <b>Hatch</b></div>
                    <nav className="rh-tabs" role="tablist" aria-label="Secciones">
                        {TABS.map((t) => (
                            <button key={t.id} role="tab" aria-selected={tab === t.id}
                                    className={`rh-tab ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>
                                {t.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </header>

            <main className="rh-wrap">
                <View />
            </main>

            <footer className="rh-foot"></footer>
            <Analytics />
        </div>
    );
}