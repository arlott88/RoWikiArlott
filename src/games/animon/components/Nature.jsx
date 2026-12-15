import { useCallback, useEffect, useRef, useState } from "react";
import dex from "../data/anidex.js";
import { NATURES, natureStat } from "../data/nature.js";
import { STATS } from "./Anidex.jsx";
import { AnimonPicker } from "./Reference.jsx";
import { scanStats } from "./statsScan.js";

const blank = () => STATS.map(() => "");
// La naturaleza nunca cambia los PS
const AFFECTED = STATS.filter((k) => k !== "hp");
const BUSY = ["load", "find", "read"];

export default function Nature({ t }) {
    const [id, setId] = useState("");
    const [level, setLevel] = useState("");
    const [vals, setVals] = useState(() => ({ iv: blank(), trained: blank(), out: blank() }));
    const [scan, setScan] = useState(""); // "", load, find, read, done, fail, notImage
    const busy = useRef(false);

    // Lee la captura de la ficha y rellena IV (BASE), TRAINED y OUTPUT; el nivel se escribe a mano
    const readImage = useCallback(async (file) => {
        if (busy.current || !file) return;
        if (!file.type.startsWith("image/")) return setScan("notImage");
        busy.current = true;
        try {
            const img = await createImageBitmap(file);
            const r = await scanStats(img, { onStep: setScan });
            setVals({ iv: r.iv, trained: r.trained, out: r.out });
            setScan("done");
        } catch (e) {
            console.error(e);
            setScan("fail");
        } finally {
            busy.current = false;
        }
    }, []);

    // Ctrl+V con una imagen en el portapapeles
    useEffect(() => {
        const onPaste = (e) => {
            const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
            if (!file) return;
            e.preventDefault();
            readImage(file);
        };
        document.addEventListener("paste", onPaste);
        return () => document.removeEventListener("paste", onPaste);
    }, [readImage]);

    const a = dex.find((x) => String(x.id) === id);
    const set = (key, i, v) => setVals((all) => ({ ...all, [key]: all[key].map((x, j) => (j === i ? v : x)) }));
    const base = a && Number(level) >= 1;
    const calc = (k, nature, trained) => {
        const j = STATS.indexOf(k);
        return natureStat(a.baseStats[k], k, Number(vals.iv[j]), Number(level), nature, trained ?? Number(vals.trained[j]));
    };
    // Basta con las filas que tengan IV y OUTPUT: cuantas más, más precisa la respuesta
    const used = base ? AFFECTED.filter((k) => vals.iv[STATS.indexOf(k)] !== "" && vals.out[STATS.indexOf(k)] !== "") : [];
    const out = (k) => Number(vals.out[STATS.indexOf(k)]);
    const match = (test) => (used.length ? NATURES.map((n, i) => i).filter((i) => used.every((k) => test(k, i))) : []);
    const exact = match((k, i) => calc(k, i) === out(k));
    // El juego puede no haber sumado aún los últimos puntos de TRAINED: se acepta un OUTPUT entre 0 y todos ellos
    const found = exact.length ? exact : match((k, i) => calc(k, i, 0) <= out(k) && out(k) <= calc(k, i));
    const approx = !exact.length && found.length > 0;
    const names = [...new Set(found.map((i) => {
        const [name, plus, minus] = NATURES[i];
        return plus ? `${name} (▲ ${t(plus)}, ▼ ${t(minus)})` : t("nNeutral");
    }))];
    const field = (key, i) => (
        <td><input className="rh-input an-num-in" type="number" min="0" aria-label={`${t(STATS[i])} ${key}`} value={vals[key][i]} onChange={(e) => set(key, i, e.target.value)} /></td>
    );

    return (
        <section className="rh-panel" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); readImage(e.dataTransfer.files[0]); }}>
            <div className="rh-head"><h2>{t("nature")}</h2></div>
            <p>{t("nIntro")}</p>
            <div className="rh-row">
                <label className="rh-chip" style={{ cursor: "pointer" }}>
                    {t("nScan", "Subir captura")}
                    <input type="file" accept="image/*" hidden disabled={BUSY.includes(scan)} onChange={(e) => { readImage(e.target.files[0]); e.target.value = ""; }} />
                </label>
                <span className="rh-meta" role="status">{scan ? t("nScan_" + scan, scan) : t("nScanHint", "o pégala con Ctrl+V, o arrástrala aquí")}</span>
            </div>
            <AnimonPicker t={t} value={id} onChange={setId} />
            <label className="an-field">{t("level")}<input className="rh-input an-num-in" type="number" min="1" max="100" value={level} onChange={(e) => setLevel(e.target.value)} /></label>
            <div className="rh-scroll">
                <table className="rh-table">
                    <thead><tr><th>{t("stat")}</th><th>IV (BASE)</th><th>TRAINED</th><th>{t("nExpected")}</th><th>OUTPUT</th></tr></thead>
                    <tbody>
                    {STATS.map((k, i) => (
                        <tr key={k}>
                            <td>{t(k)}</td>
                            {field("iv", i)}{field("trained", i)}
                            <td>{base && vals.iv[i] !== "" ? calc(k) : "—"}</td>
                            {field("out", i)}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            {!used.length && <p className="rh-empty">{t("nFill")}</p>}
            {used.length > 0 && !names.length && <p className="rh-empty">{t("nNone")}</p>}
            {names.length > 0 && (
                <>
                    <h3>{t(names.length > 1 ? "nSeveral" : "nResult")}</h3>
                    <ul>{names.map((n) => <li key={n}><b>{n}</b></li>)}</ul>
                    {approx && <p className="rh-meta">{t("nApprox")}</p>}
                </>
            )}
        </section>
    );
}