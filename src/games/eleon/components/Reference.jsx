import { createContext, useContext } from "react";

export const TYPE_COLOR = {
  Air: "#a0d2ff", Basic: "#c4c4c4", Bug: "#a6c83c", Dark: "#8a6a5c", Earth: "#c99c46", Electric: "#ffdc32",
  Fairy: "#ff9fd6", Fire: "#ff5a2e", Flora: "#50c850", Frost: "#66dcff", Martial: "#e0554a", Metal: "#b8c2d1",
  Mystic: "#8a63f0", Psychic: "#ff64c8", Soul: "#9a78c8", Toxic: "#b35ad1", Water: "#2e9bff",
};

export const TCtx = createContext((k, fallback) => fallback ?? k);

export function Tag({ id }) {
  const t = useContext(TCtx);
  return <span className="el-tag" style={{ background: TYPE_COLOR[id] ?? "#a8a29a" }}>{t(`tag_${id}`, id)}</span>;
}

export function Panel({ t, title, children }) {
  return (
      <section className="rh-panel">
        <div className="rh-head"><h2>{t(title)}</h2></div>
        {children}
      </section>
  );
}

export function MoveTable({ t, rows }) {
  const cols = ["level", "name", "type", "category", "power", "accuracy", "pp", "description"];
  const cell = (m, c) => {
    if (c === "type" && m.type) return <Tag id={m.type} />;
    if (c === "category" && m.category) return t(`cat_${m.category}`, m.category);
    return m[c] ?? "—";
  };
  return (
      <div className="rh-scroll">
        <table className="rh-table">
          <thead><tr>{cols.map((c) => <th key={c}>{t(c)}</th>)}</tr></thead>
          <tbody>
          {rows.map((m, i) => (
              <tr key={i}>{cols.map((c) => <td key={c}>{cell(m, c)}</td>)}</tr>
          ))}
          </tbody>
        </table>
      </div>
  );
}