import es from "./i18n/es.json";
import en from "./i18n/en.json";
import Anidex, { Detail } from "./components/Anidex.jsx";
import TierList from "./components/TierList.jsx";
import Nature from "./components/Nature.jsx";
import EVs from "./components/EVs.jsx";
import Versus from "./components/Versus.jsx";
import Types from "./components/Types.jsx";
import Abilities from "./components/Abilities.jsx";
import Raids from "./components/Raids.jsx";
import Breeding from "./components/Breeding.jsx";
import { TCtx } from "./components/Reference.jsx";
import Mascota from "../../components/Mascota.jsx";
import { Link, useLang } from "../../router.jsx";
import { ANIMON_VIEWS, animonPath } from "../../routes.js";
import "./styles/animon.css";

const DICT = { es, en };

export default function AnimonApp({ route }) {
    const lang = useLang();
    const dict = DICT[lang] ?? DICT.es;
    const t = (k, fallback) => dict[k] ?? fallback ?? k;
    const animon = route.kind === "animon-detail" ? route.animon : null;
    const view = animon ? "dex" : route.view ?? "dex";
    const mascot = t("mascot_" + (animon ? "dexDetail" : view));

    return (
        <TCtx.Provider value={t}>
            <div className="rh-wrap">
                <header className="rh-bar">
                    <nav className="rh-tabs" aria-label="Animon">
                        {ANIMON_VIEWS.map((v) => (
                            <Link
                                key={v}
                                className={`rh-tab${view === v ? " on" : ""}`}
                                to={animonPath(lang, v)}
                                aria-current={view === v ? "page" : undefined}
                            >
                                {t(v)}
                            </Link>
                        ))}
                    </nav>
                </header>
                <main className="rh-main">
                    {view === "dex" && (animon ? <Detail t={t} id={animon.id} /> : <Anidex t={t} />)}
                    {view === "abilities" && <Abilities t={t} />}
                    {view === "types" && <Types t={t} />}
                    {view === "raids" && <Raids t={t} />}
                    {view === "breed" && <Breeding t={t} />}
                    {view === "nature" && <Nature t={t} />}
                    {view === "versus" && <Versus t={t} />}
                    {view === "EVs" && <EVs t={t} />}
                    {view === "tierlist" && <TierList t={t} />}
                </main>
                <Mascota key={`${view}-${animon ? animon.id : "list"}`} texto={mascot} />
            </div>
        </TCtx.Provider>
    );
}
