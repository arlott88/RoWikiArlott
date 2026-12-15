/* global __LAST_UPDATE_RIDE__ */
import React, { useState } from "react";
import { useT } from "../../i18n.jsx";
import EggCalculator from "./components/EggCalculator.jsx";
import PetWiki from "./components/PetWiki.jsx";
import PetComparator from "./components/PetComparator.jsx";
import Mutations from "./components/Mutations.jsx";
import RebirthRequirements from "./components/RebirthRequirements.jsx";
import LastUpdate from "../../components/LastUpdate.jsx";

// Fecha de respaldo (AAAA-MM-DD): se usa solo si no se puede leer la fecha del último commit.
const LAST_UPDATE = "2026-12-13";

const TABS = [
    { id: "wiki", labelKey: "tabs.wiki" },
    { id: "mutations", labelKey: "tabs.mutations" },
    { id: "eggs", labelKey: "tabs.eggs" },
    { id: "compare", labelKey: "tabs.compare" },
    { id: "rebirth", labelKey: "tabs.rebirths" },
];

export default function RideApp() {
    const t = useT("ride-and-hatch");
    const [tab, setTab] = useState("wiki");

    return (
        <div className="rh-wrap">
            {/* Barra de pestañas de Ride and Hatch */}
            <header className="rh-bar">
                <div className="rh-bar-in">
                    <nav className="rh-tabs" aria-label="Ride and Hatch">
                        {TABS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`rh-tab ${tab === item.id ? "on" : ""}`}
                                onClick={() => setTab(item.id)}
                            >
                                {t(item.labelKey)}
                            </button>
                        ))}
                    </nav>
                </div>
            </header>

            {/* Contenido de la pestaña elegida */}
            {tab === "eggs" && <EggCalculator />}
            {tab === "wiki" && <PetWiki />}
            {tab === "compare" && <PetComparator />}
            {tab === "mutations" && <Mutations />}
            {tab === "rebirth" && <RebirthRequirements />}

            <LastUpdate date={__LAST_UPDATE_RIDE__ ?? LAST_UPDATE} />
        </div>
    );
}