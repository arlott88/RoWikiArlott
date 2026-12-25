import useSaved from "../../../useSaved.js";
import CHART from "../data/typeChart.js";
import { TCtx, Tag, TYPE_COLOR } from "./Reference.jsx";

const NAMES = Object.keys(CHART).sort();

export default function Types({ t }) {
    const [saved, setType] = useSaved("el-types.type", NAMES[0]);
    const type = CHART[saved] ? saved : NAMES[0];

    const group = (label, mark, list) => (
        <div className={`el-match el-match-${mark}`}>
            <h3>{t(label)} <span>{list.length}</span></h3>
            <div>{list.length ? list.map((x) => <Tag key={x} id={x} />) : <span className="rh-meta">{t("none")}</span>}</div>
        </div>
    );

    return (
        <TCtx.Provider value={t}>
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("typesTitle")}</h2></div>

                <div className="el-type-pick">
                    {NAMES.map((n) => (
                        <button key={n} type="button" style={{ "--c": TYPE_COLOR[n] }} className={n === type ? "on" : ""} aria-pressed={n === type} onClick={() => setType(n)}>
                            <Tag id={n} />
                        </button>
                    ))}
                </div>

                <div className="el-type-detail" style={{ "--c": TYPE_COLOR[type] }} aria-live="polite">
                    <Tag id={type} />
                    <div>
                        {group("advantage", "up", NAMES.filter((d) => CHART[type][d] > 1))}
                        {group("disadvantage", "down", NAMES.filter((a) => CHART[a][type] > 1))}
                    </div>
                </div>

                <p className="el-desc">{t("typesNote")}</p>
            </section>
        </TCtx.Provider>
    );
}