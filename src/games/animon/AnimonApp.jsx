import { useState } from "react";
import { useT } from "../../i18n.jsx";
import es from "./i18n/es.json";
import en from "./i18n/en.json";
import Anidex, { Detail } from "./components/Anidex.jsx";
import TierList from "./components/TierList.jsx";
import Craft from "./components/Craft.jsx";
import Breeding from "./components/Breeding.jsx";
import Nature from "./components/Nature.jsx";
import EVs from "./components/EVs.jsx";
import Versus from "./components/Versus.jsx";
import Types from "./components/Types.jsx";
import Abilities from "./components/Abilities.jsx";
import { TCtx } from "./components/Reference.jsx";
import Mascota from "../../components/Mascota.jsx";
import "./styles/animon.css";

const DICT = { es, en };
const VIEWS = ["dex", "abilities", "types", "craft", "breed", "nature", "versus", "EVs", "tierlist"];

export default function AnimonApp() {
    const shared = useT(DICT);
    const lang = shared("sidebar.games") === "Roblox games" ? "en" : "es";
    const t = (k, fallback) => DICT[lang][k] ?? fallback ?? k;
    const [view, setView] = useState("dex");
    const [id, setId] = useState(null);
    const open = (next) => { setId(next); setView("dex"); window.scrollTo(0, 0); };

    const mascot = t("mascot_" + (view === "dex" && id !== null ? "dexDetail" : view));

    return (
        <TCtx.Provider value={t}>
            <div className="rh-wrap">
                <main className="rh-main">
                    <nav className="rh-tabs">
                        {VIEWS.map((v) => (
                            <button key={v} className={`rh-tab${view === v ? " on" : ""}`} onClick={() => { setView(v); setId(null); }}>{t(v)}</button>
                        ))}
                    </nav>
                    {view === "dex" && (id === null ? <Anidex t={t} open={open} /> : <Detail t={t} id={id} open={open} />)}
                    {view === "abilities" && <Abilities t={t} open={open} />}
                    {view === "types" && <Types t={t} />}
                    {view === "craft" && <Craft t={t} />}
                    {view === "breed" && <Breeding t={t} />}
                    {view === "nature" && <Nature t={t} />}
                    {view === "versus" && <Versus t={t} />}
                    {view === "EVs" && <EVs t={t} open={open} />}
                    {view === "tierlist" && <TierList t={t} open={open} />}
                </main>
                <Mascota key={`${view}-${id === null}`} texto={mascot} />
            </div>
        </TCtx.Provider>
    );
}