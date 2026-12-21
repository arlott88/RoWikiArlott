import React from "react";
import { useT } from "../../i18n.jsx";
import { Link, useLang } from "../../router.jsx";
import { RIDE_TABS, ridePath } from "../../routes.js";
import EggCalculator from "./components/EggCalculator.jsx";
import PetWiki from "./components/PetWiki.jsx";
import PetDetail from "./components/PetDetail.jsx";
import PetComparator from "./components/PetComparator.jsx";
import Mutations from "./components/Mutations.jsx";
import RebirthRequirements from "./components/RebirthRequirements.jsx";

export default function RideApp({ route }) {
    const t = useT("ride-and-hatch");
    const lang = useLang();
    const pet = route.kind === "ride-pet" ? route.pet : null;
    const tab = pet ? "wiki" : route.tab ?? "wiki";

    return (
        <div className="rh-wrap">
            {/* Barra de pestañas de Ride and Hatch */}
            <header className="rh-bar">
                <div className="rh-bar-in">
                    <nav className="rh-tabs" aria-label="Ride and Hatch">
                        {RIDE_TABS.map((id) => (
                            <Link
                                key={id}
                                className={`rh-tab ${tab === id ? "on" : ""}`}
                                to={ridePath(lang, id)}
                                aria-current={tab === id ? "page" : undefined}
                            >
                                {t(`tabs.${id}`)}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>

            {/* Contenido de la pestaña elegida (o ficha del pet) */}
            {pet && <PetDetail pet={pet} />}
            {!pet && tab === "eggs" && <EggCalculator />}
            {!pet && tab === "wiki" && <PetWiki />}
            {!pet && tab === "compare" && <PetComparator />}
            {!pet && tab === "mutations" && <Mutations />}
            {!pet && tab === "rebirths" && <RebirthRequirements />}
        </div>
    );
}
