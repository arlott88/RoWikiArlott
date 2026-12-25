import { useState } from "react";
import { Link, useLang } from "../../../router.jsx";
import { eleonDetailPath } from "../../../routes.js";
import eleons from "../data/eleons.js";
import { TCtx, Tag, TYPE_COLOR } from "./Reference.jsx";
import EleonImage from "./EleonImage.jsx";

export const STATS = ["hp", "attack", "defense", "spAttack", "spDefense", "speed"];
export const total = (e) => STATS.reduce((n, s) => n + e.baseStats[s], 0);
const TYPES = [...new Set(eleons.flatMap((e) => e.types))].sort();
const RARITIES = [...new Set(eleons.map((e) => e.rarity))];

export default function EleonPedia({ t }) {
  const lang = useLang();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [rarity, setRarity] = useState("");
  const [sort, setSort] = useState("number");

  const value = (e) => (sort === "total" ? total(e) : e.baseStats[sort]);
  const list = eleons.filter((e) =>
      e.name.toLowerCase().includes(q.toLowerCase()) &&
      (!type || e.types.includes(type)) &&
      (!rarity || e.rarity === rarity));
  if (sort !== "number") list.sort((a, b) => value(b) - value(a));

  return (
      <TCtx.Provider value={t}>
        <section className="rh-panel">
          <div className="rh-head"><h2>{t("pedia")}</h2><span className="rh-meta">{list.length} / {eleons.length}</span></div>
          <div className="rh-row rh-filters">
            <input className="rh-input" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="rh-input" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">{t("allTypes")}</option>
              {TYPES.map((y) => <option key={y} value={y}>{t(`tag_${y}`, y)}</option>)}
            </select>
            <select className="rh-input" value={rarity} onChange={(e) => setRarity(e.target.value)}>
              <option value="">{t("allRarities")}</option>
              {RARITIES.map((r) => <option key={r} value={r}>{t(`rar_${r}`, r)}</option>)}
            </select>
            <select className="rh-input" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="number">{t("sortNumber")}</option>
              {["total", ...STATS].map((s) => <option key={s} value={s}>{t(s)}</option>)}
            </select>
          </div>
          {!list.length && <p className="rh-empty">{t("empty")}</p>}
          <div className="el-grid">
            {list.map((e) => (
                <article key={e.id} className="el-card" style={{ "--a": TYPE_COLOR[e.types[0]], "--b": TYPE_COLOR[e.types[1] === "Soul" ? "Soul" : e.types[0]] }}>
                  <Link className="el-open" to={eleonDetailPath(lang, e)}>
                    <span className="el-num">#{e.number} · {t(`rar_${e.rarity}`, e.rarity)}</span>
                    <EleonImage name={e.name} size={96} />
                    <strong className="el-name">{e.name}</strong>
                    <span className="el-types">{e.types.map((y) => <Tag key={y} id={y} />)}</span>
                    <span className="el-num">{t(sort === "number" ? "total" : sort)}: {sort === "number" ? total(e) : value(e)}</span>
                  </Link>
                </article>
            ))}
          </div>
        </section>
      </TCtx.Provider>
  );
}