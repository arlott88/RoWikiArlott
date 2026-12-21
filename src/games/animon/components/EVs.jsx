import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { animonDetailPath } from "../../../routes.js";
import list, { EV_STATS } from "../data/evs.js";

export default function EVs({ t }) {
    const lang = useLang();
    const [q, setQ] = useState("");
    const [stat, setStat] = useState("");
    const nm = (a) => t("animon." + a.id, a.name);
    const has = (s) => s.toLowerCase().includes(q.trim().toLowerCase());
    const col = EV_STATS.indexOf(stat);
    const rows = list
        .filter((a) => (col < 0 || a.evs[col] > 0) && (!q.trim() || has(nm(a)) || has(a.name)))
        .sort((x, y) => (col < 0 ? 0 : y.evs[col] - x.evs[col]) || y.total - x.total || nm(x).localeCompare(nm(y)));

    return (
        <section className="rh-panel">
            <div className="rh-head">
                <h2>EVs</h2>
                <span className="rh-meta">{rows.length}</span>
            </div>
            <div className="rh-row rh-filters">
                <input className="rh-input" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
                <select className="rh-input an-select" value={stat} onChange={(e) => setStat(e.target.value)}>
                    <option value="">{t("evAllStats", "Todas las estadísticas")}</option>
                    {EV_STATS.map((s) => <option key={s} value={s}>{t(s)}</option>)}
                </select>
            </div>
            {!rows.length && <p className="rh-empty">{t("empty")}</p>}
            <div className="rh-scroll">
                <table className="rh-table">
                    <thead>
                    <tr>
                        <th>{t("name")}</th>
                        {EV_STATS.map((s) => <th key={s}>{t(s)}</th>)}
                        <th>{t("total")}</th>
                    </tr>
                    </thead>
                    <tbody>
                    {rows.map((a) => (
                        <tr key={a.id}>
                            <td><Link className="rh-chip" to={animonDetailPath(lang, a)}>{nm(a)}</Link> <span className="rh-meta">#{a.id}</span></td>
                            {a.evs.map((v, i) => <td key={i} className={v ? "up" : ""}>{v ? `+${v}` : "—"}</td>)}
                            <td>{a.total}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}