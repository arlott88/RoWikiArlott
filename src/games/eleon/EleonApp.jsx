import es from "./i18n/es.json";
import en from "./i18n/en.json";
import TierList from "./components/TierList.jsx";
import TeamBuilder from "./components/TeamBuilder.jsx";
import Types from "./components/Types.jsx";
import EleonPedia from "./components/EleonPedia.jsx";
import { Detail } from "./components/EleonDetail.jsx";
import { Link, useLang } from "../../router.jsx";
import { ELEON_VIEWS, eleonPath } from "../../routes.js";
import "./styles/eleon.css";

const DICT = { es, en };

export default function EleonApp({ route }) {
    const lang = useLang();
    const dict = DICT[lang] ?? DICT.es;
    const t = (k, fb) => dict[k] ?? fb ?? k;
    const eleon = route.kind === "eleon-detail" ? route.eleon : null;
    const view = eleon ? "pedia" : route.view ?? "pedia";

    return (
        <div className="rh-wrap">
            <header className="rh-bar">
                <nav className="rh-tabs" aria-label="Eleon">
                    {ELEON_VIEWS.map((v) => (
                        <Link
                            key={v}
                            className={`rh-tab${view === v ? " on" : ""}`}
                            to={eleonPath(lang, v)}
                            aria-current={view === v ? "page" : undefined}
                        >
                            {t(v)}
                        </Link>
                    ))}
                </nav>
            </header>
            <main className="rh-main">
                {view === "tierlist" && <TierList t={t} />}
                {view === "team" && <TeamBuilder t={t} />}
                {view === "types" && <Types t={t} />}
                {view === "pedia" && (eleon ? <Detail t={t} id={eleon.id} /> : <EleonPedia t={t} />)}
            </main>
        </div>
    );
}