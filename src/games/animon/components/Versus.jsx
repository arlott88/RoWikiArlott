import { useCallback, useEffect, useRef, useState } from "react";
import dex from "../data/anidex.js";
import { NATURES, natureStat } from "../data/nature.js";
import { STATS } from "./Anidex.jsx";
import { AnimonPicker } from "./Reference.jsx";
import { scanStats } from "./statsScan.js";
import "../styles/animon.css";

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
    const calc = (n) => STATS.map((k, i) => (ready && c.iv[i] !== "" ? natureStat(a.baseStats[k], k, Number(c.iv[i]), level, n, Number(c.trained[i])) : null));
    const final = calc(nature);
    return { a, found, final, neutral: calc(undefined), total: final.includes(null) ? null : final.reduce((n, v) => n + v, 0) };
}

const nameOf = (t, result, i) => (result.a ? t("animon." + result.a.id, result.a.name) : `Animon ${i + 1}`);

function Card({ t, index, card, patch, result, active, onActive, details }) {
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

    const field = (key, label, i) => (
        <td><input className="rh-input vs-in" type="number" min="0" max={key === "iv" ? 32 : undefined} aria-label={`${t(STATS[i])} ${label}`} value={card[key][i]}
                   onChange={(e) => patch({ [key]: card[key].map((x, j) => (j === i ? e.target.value : x)) })} /></td>
    );
    const natureName = (n) => {
        const [name, plus, minus] = NATURES[n];
        return plus ? `${name} (▲ ${t(plus)}, ▼ ${t(minus)})` : name;
    };

    return (
        <article className={`vs-card vs-c${index}${active ? " on" : ""}`} onClick={onActive} onFocus={onActive}
                 onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onActive(); readImage(e.dataTransfer.files[0]); }}>
            <h3>{nameOf(t, result, index)}</h3>
            <div className="vs-form">
                <div className="vs-fields">
                    <div className="vs-pick"><AnimonPicker t={t} value={card.id} onChange={(id) => patch({ id })} /></div>
                    <input className="rh-input vs-level" type="number" min="1" max="100" placeholder={t("level")} aria-label={t("level")}
                           value={card.level} onChange={(e) => patch({ level: e.target.value })} />
                    <select className="rh-input vs-nature" aria-label={t("nature")} value={card.nature} onChange={(e) => patch({ nature: e.target.value })}>
                        <option value="">{t("nature")}: {result.found.length ? natureName(result.found[0]) : t("vsAuto")}</option>
                        {NATURES.map((n, i) => <option key={n[0]} value={i}>{natureName(i)}</option>)}
                    </select>
                </div>
                <label className="vs-drop">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5M4 17v3h16v-3" /></svg>
                    <b>{t("nScan", "Subir captura")}</b>
                    <input type="file" accept="image/*" className="vs-file" disabled={BUSY.includes(scan)} onChange={(e) => { readImage(e.target.files[0]); e.target.value = ""; }} />
                </label>
            </div>
            <p className="vs-status" role="status">{scan ? t("nScan_" + scan, scan) : t("vsPaste")}</p>
            {card.nature === "" && result.found.length > 1 && <p className="vs-status">{t("vsSeveral")}</p>}
            {details && (
                <div className="rh-scroll">
                    <table className="vs-edit">
                        <thead><tr><th>{t("stat")}</th><th>IV</th><th>EV</th><th>Output</th><th>{t("vsNeutral", "Sin naturaleza")}</th></tr></thead>
                        <tbody>
                        {STATS.map((k, i) => (
                            <tr key={k}>
                                <th scope="row">{t(k)}</th>
                                {field("iv", "IV", i)}{field("trained", "EV", i)}{field("out", "Output", i)}
                                <td>{result.neutral[i] ?? "—"}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </article>
    );
}

export default function Versus({ t }) {
    const [cards, setCards] = useState(() => [empty(), empty()]);
    const [active, setActive] = useState(0);
    const [details, setDetails] = useState(false);
    // Funciones estables, una por tarjeta
    const [patches] = useState(() => [0, 1].map((i) => (change) => setCards((all) => all.map((c, j) => (j === i ? { ...c, ...change } : c)))));
    const results = cards.map(solve);
    const [one, two] = results;

    // Solo cuentan las filas donde los dos tienen valor
    const wins = [0, 0];
    let ties = 0;
    one.final.forEach((v, i) => {
        const w = two.final[i];
        if (v === null || w === null) return;
        if (v > w) wins[0]++;
        else if (w > v) wins[1]++;
        else ties++;
    });
    const compared = wins[0] + wins[1] + ties;
    const leader = wins[0] > wins[1] ? 0 : 1;

    const value = (side, v, other) => {
        const win = v !== null && other !== null && v > other;
        return (
            <td className={`vs-v${side}${win ? " win" : ""}`}>
                {v ?? "—"}
                {win && <span className="vs-sr"> ({t("vsBetter", "mejor")})</span>}
            </td>
        );
    };

    return (
        <section className="vs">
            <div className="vs-head">
                <h2>{t("versus")}</h2>
                <button className="rh-chip" onClick={() => setCards([empty(), empty()])}>{t("clear")}</button>
            </div>

            <p className="vs-summary" aria-live="polite">
                {!compared ? t("vsEmpty", "Elige dos Animon, pon su nivel y sube sus capturas para compararlos.") : (
                    <>
                        {wins[0] === wins[1]
                            ? <b>{t("vsDraw", "Empate")} {wins[0]} – {wins[1]}</b>
                            : <><b>{nameOf(t, results[leader], leader)}</b> {t("vsWins", "gana")} <em>{wins[leader]} – {wins[1 - leader]}</em></>}
                        {ties > 0 && <span>{t("vsTies", "Empates")}: {ties}</span>}
                        <span>{t("total")}: {one.total ?? "—"} vs {two.total ?? "—"}</span>
                    </>
                )}
            </p>

            <div className="vs-cards">
                {cards.map((c, i) => (
                    <Card key={i} t={t} index={i} card={c} patch={patches[i]} result={results[i]} details={details}
                          active={active === i} onActive={() => setActive(i)} />
                ))}
            </div>

            <label className="vs-toggle">
                <input type="checkbox" checked={details} onChange={(e) => setDetails(e.target.checked)} />
                {t("vsDetails", "Editar IV, EV y Output")}
            </label>

            <table className="vs-table">
                <thead><tr><th className="vs-v0">{nameOf(t, one, 0)}</th><th>{t("stat")}</th><th className="vs-v1">{nameOf(t, two, 1)}</th></tr></thead>
                <tbody>
                {STATS.map((k, i) => (
                    <tr key={k}>
                        {value(0, one.final[i], two.final[i])}
                        <th scope="row">{t(k)}</th>
                        {value(1, two.final[i], one.final[i])}
                    </tr>
                ))}
                </tbody>
                <tfoot><tr><td className="vs-v0">{one.total ?? "—"}</td><th scope="row">{t("total")}</th><td className="vs-v1">{two.total ?? "—"}</td></tr></tfoot>
            </table>
        </section>
    );
}