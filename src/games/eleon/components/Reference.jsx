import { createContext, useContext } from "react";

export const TYPE_COLOR = {
    Air: "#5fc2ae", Basic: "#a9adb2", Bug: "#94bd4e", Dark: "#5c4a72", Earth: "#a9715c", Electric: "#edcb1f",
    Fairy: "#eea796", Fire: "#ff6b14", Flora: "#35bd62", Frost: "#86c6cc", Martial: "#cf404b", Metal: "#7b7c9c",
    Mystic: "#17968f", Psychic: "#f74f9c", Soul: "#5b3f9e", Toxic: "#995a86", Water: "#6d83fb",
};

// Iconos blancos de cada tipo (lienzo de 24 x 24)
const TYPE_ICON = {
    Air: "M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7",
    Basic: "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z",
    Bug: "M12 8c3 0 4 2 4 5s-2 6-4 6-4-3-4-6 1-5 4-5zM9 4l2 4M15 4l-2 4M4 10l4 2M20 10l-4 2M4 18l4-2M20 18l-4-2",
    Dark: "M15 4a8 8 0 1 0 5 12 7 7 0 0 1-5-12z",
    Earth: "M3 19l6-12 4 7 2-3 6 8z",
    Electric: "M14 2L5 14h6l-1 8 9-12h-6z",
    Fairy: "M12 3l2.5 6.5L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z",
    Fire: "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 3 2 3s3-3 2-8z",
    Flora: "M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l9-9",
    Frost: "M12 3v18M4 7.500l16 9M20 7.500l-16 9",
    Martial: "M6 9V6h3v3-4h3v4-4h3v4-3h3v9l-3 5H9l-3-5z",
    Metal: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    Mystic: "M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 1 11",
    Psychic: "M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    Soul: "M5 21V11a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2zM9 10v2M15 10v2",
    Toxic: "M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12zM9.500 15a2.500 2.500 0 0 0 2.500 2.500",
    Water: "M3 9c3-4 6 4 9 0s6 4 9 0M3 16c3-4 6 4 9 0s6 4 9 0",
};

export const TCtx = createContext((k, fallback) => fallback ?? k);

// Etiqueta de tipo: hexágono con icono sobre una píldora del color del tipo
export function Tag({ id }) {
    const t = useContext(TCtx);
    return (
        <span className="el-tag" style={{ "--c": TYPE_COLOR[id] ?? "#a8a29a" }}>
        <i aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d={TYPE_ICON[id] ?? TYPE_ICON.Basic} /></svg>
        </i>
        <span>{t(`tag_${id}`, id)}</span>
      </span>
    );
}

export function Panel({ t, title, children }) {
    return (
        <section className="rh-panel">
            <div className="rh-head"><h2>{t(title)}</h2></div>
            {children}
        </section>
    );
}

// Lista compacta: al tocar un movimiento se despliegan sus detalles y su efecto
// marked: ids de los movimientos del set recomendado, se destacan en la lista completa
export function MoveTable({ t, rows, marked }) {
    return (
        <div className="el-moves">
            <div className="el-move-head" aria-hidden="true">
                <span>{t("level")}</span><span>{t("name")}</span><span>{t("type")}</span><span>{t("power")}</span>
            </div>
            {rows.map((m, i) => (
                <details key={`${m.id}-${m.level}-${i}`} className={marked?.has(m.id) ? "rec" : undefined}>
                    <summary>
                        <span>{m.level}</span>
                        <b>{marked?.has(m.id) && <i className="el-star" title={t("inSet")} aria-label={t("inSet")}>★ </i>}{m.name}</b>
                        <span>{m.type && <Tag id={m.type} />}</span>
                        <span>{m.power ?? "—"}</span>
                    </summary>
                    <div className="el-move-more">
                        <dl>
                            <div><dt>{t("category")}</dt><dd>{m.category ? t(`cat_${m.category}`, m.category) : "—"}</dd></div>
                            <div><dt>{t("accuracy")}</dt><dd>{m.accuracy ?? "—"}</dd></div>
                            <div><dt>{t("pp")}</dt><dd>{m.pp ?? "—"}</dd></div>
                        </dl>
                        <p>{m.description}</p>
                    </div>
                </details>
            ))}
        </div>
    );
}