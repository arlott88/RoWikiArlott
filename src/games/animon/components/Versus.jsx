import { useCallback, useEffect, useRef, useState } from "react";
import dex from "../data/anidex.js";
import { NATURES, natureStat } from "../data/nature.js";
import { STATS } from "./Anidex.jsx";
import { AnimonPicker } from "./Reference.jsx";
import { scanStats } from "./statsScan.js";

const blank = () => STATS.map(() => "");
const empty = () => ({ id: "", level: "", nature: "", iv: blank(), trained: blank(), out: blank() });
const BUSY = ["load", "find", "read"];

// Naturaleza más probable según OUTPUT (mismo método que la sección de naturaleza)
function detect(a, level, c) {
    const used = STATS.map((k, i) => i).filter((i) => STATS[i] !== "hp" && c.iv[i] !== "" && c.out[i] !== "");
    if (!used.length) return [];
    const calc = (i, n, trained) => natureStat(a.baseStats[STATS[i]], STATS[i], Number(c.iv[i]), level, n, trained);
    const match = (test) => NATURES.map((x, n) => n).filter((n) => used.every((i) => test(i, n)));
    const exact = match((i, n) => calc(i, n, Number(c.trained[i])) === Number(c.out[i]));
    return exact.length ? exact : match((i, n) => calc(i, n, 0) <= Number(c.out[i]) && Number(c.out[i]) <= calc(i, n, Number(c.trained[i])));
}

// Estadísticas finales de una tarjeta; null donde faltan datos
function solve(c) {
    const a = dex.find((x) => String(x.id) === c.id);
    const level = Number(c.level);
    const ready = a && level >= 1;
    const found = ready ? detect(a, level, c) : [];
    const nature = c.nature !== "" ? Number(c.nature) : found[0];
    const final = STATS.map((k, i) => (ready && c.iv[i] !== "" ? natureStat(a.baseStats[k], k, Number(c.iv[i]), level, nature, Number(c.trained[i])) : null));
    return { a, found, nature, final, total: final.includes(null) ? null : final.reduce((n, v) => n + v, 0) };
}

function Card({ t, title, card, patch, result, rival, active, onActive }) {
    const [scan, setScan] = useState("");
    const busy = useRef(false);
    const readImage = useCallback(async (file) => {
        if (busy.current || !file) return;
        if (!file.type.startsWith("image/")) return setScan("notImage");
        busy.current = true;
        try {
            const r = await scanStats(await createImageBitmap(file), { onStep: setScan });
            patch({ iv: r.iv, trained: r.trained, out: r.out, nature: "" });
            setScan("done");
        } catch (e) {
            console.error(e);
            setScan("fail");
        } finally {
            busy.current = false;
        }
    }, [patch]);

    // Ctrl+V rellena la tarjeta seleccionada
    useEffect(() => {
        if (!active) return undefined;
        const onPaste = (e) => {
            const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
            if (!file) return;
            e.preventDefault();
            readImage(file);
        };
        document.addEventListener("paste", onPaste);
        return () => document.removeEventListener("paste", onPaste);
    }, [active, readImage]);

    const better = (v, other) => (v !== null && other !== null && v > other ? "up" : "");
    const field = (key, i) => (
        <td><input className="rh-input an-vs-in" type="number" min="0" max={key === "iv" ? 32 : undefined} aria-label={`${t(STATS[i])} ${key}`} value={card[key][i]}
                   onChange={(e) => patch({ [key]: card[key].map((x, j) => (j === i ? e.target.value : x)) })} /></td>
    );
    const natureName = (n) => {
        const [name, plus, minus] = NATURES[n];
        return plus ? `${name} (▲ ${t(plus)}, ▼ ${t(minus)})` : name;
    };

    return (
        <article className={`an-abil-card${active ? " an-vs-on" : ""}`} onClick={onActive} onFocus={onActive}
                 onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onActive(); readImage(e.dataTransfer.files[0]); }}>
            <h3>{title}{result.a ? `: ${t("animon." + result.a.id, result.a.name)}` : ""}</h3>
            <div className="rh-row">
                <label className="rh-chip" style={{ cursor: "pointer" }}>
                    {t("nScan", "Subir captura")}
                    <input type="file" accept="image/*" hidden disabled={BUSY.includes(scan)} onChange={(e) => { readImage(e.target.files[0]); e.target.value = ""; }} />
                </label>
                <span className="rh-meta" role="status">{scan ? t("nScan_" + scan, scan) : t("vsPaste")}</span>
            </div>
            <AnimonPicker t={t} value={card.id} onChange={(id) => patch({ id })} />
            <label className="an-field">{t("level")}<input className="rh-input an-vs-in" type="number" min="1" max="100" value={card.level} onChange={(e) => patch({ level: e.target.value })} /></label>
            <select className="rh-input an-select" value={card.nature} onChange={(e) => patch({ nature: e.target.value })}>
                <option value="">{t("nature")}: {result.found.length ? natureName(result.found[0]) : t("vsAuto")}</option>
                {NATURES.map((n, i) => <option key={n[0]} value={i}>{natureName(i)}</option>)}
            </select>
            {card.nature === "" && result.found.length > 1 && <p className="rh-meta">{t("vsSeveral")}</p>}
            <div className="rh-scroll">
                <table className="rh-table an-vs-table">
                    <thead><tr><th>{t("stat")}</th><th>IV</th><th>EV</th><th>OUTPUT</th><th>{t("vsFinal")}</th></tr></thead>
                    <tbody>
                    {STATS.map((k, i) => (
                        <tr key={k}>
                            <td>{t(k)}</td>
                            {field("iv", i)}{field("trained", i)}{field("out", i)}
                            <td className={better(result.final[i], rival.final[i])}><b>{result.final[i] ?? "—"}</b></td>
                        </tr>
                    ))}
                    <tr>
                        <td colSpan="4">{t("total")}</td>
                        <td className={better(result.total, rival.total)}><b>{result.total ?? "—"}</b></td>
                    </tr>
                    </tbody>
                </table>
            </div>
        </article>
    );
}

export default function Versus({ t }) {
    const [cards, setCards] = useState(() => [empty(), empty()]);
    const [active, setActive] = useState(0);
    // Funciones estables, una por tarjeta
    const [patches] = useState(() => [0, 1].map((i) => (change) => setCards((all) => all.map((c, j) => (j === i ? { ...c, ...change } : c)))));
    const results = cards.map(solve);

    return (
        <>
            <section className="rh-panel">
                <div className="rh-head">
                    <h2>{t("versus")}</h2>
                    <button className="rh-chip" onClick={() => setCards([empty(), empty()])}>{t("clear")}</button>
                </div>
                <p>{t("vsIntro")}</p>
            </section>
            <div className="an-vs">
                {cards.map((c, i) => (
                    <Card key={i} t={t} title={`Animon ${i + 1}`} card={c} patch={patches[i]} result={results[i]} rival={results[1 - i]}
                          active={active === i} onActive={() => setActive(i)} />
                ))}
            </div>
        </>
    );
}