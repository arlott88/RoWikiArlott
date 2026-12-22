import CHART from "../data/typeChart.js";
import { TCtx, Tag } from "./Reference.jsx";

const NAMES = Object.keys(CHART).sort();

export default function Types({ t }) {
    const group = (label, mark, list) => (
        <div className={`el-match el-match-${mark}`}>
            <h4>{t(label)}</h4>
            <div>{list.length ? list.map((x) => <Tag key={x} id={x} />) : <span className="rh-meta">{t("none")}</span>}</div>
        </div>
    );

    return (
        <TCtx.Provider value={t}>
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("typesTitle")}</h2></div>
                <p className="el-desc">{t("typesNote")}</p>
                <div className="el-types-grid">
                    {NAMES.map((n) => (
                        <article key={n} className="el-type-card">
                            <h3><Tag id={n} /></h3>
                            {group("advantage", "up", NAMES.filter((d) => CHART[n][d] > 1))}
                            {group("disadvantage", "down", NAMES.filter((a) => CHART[a][n] > 1))}
                        </article>
                    ))}
                </div>
            </section>
        </TCtx.Provider>
    );
}