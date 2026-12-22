import { useCallback, useEffect, useRef, useState } from "react";
import dex from "../data/anidex.js";
import { NATURES, natureStat } from "../data/nature.js";
import { STATS } from "./Anidex.jsx";
import { AnimonPicker } from "./Reference.jsx";
import { scanStats } from "./statsScan.js";

const blank = () => STATS.map(() => "");
const emptyVals = () => ({ iv: blank(), trained: blank(), out: blank() });
// La naturaleza nunca cambia los PS
const AFFECTED = STATS.filter((k) => k !== "hp");
const BUSY = ["load", "find", "read"];

export default function Nature({ t }) {
    const [id, setId] = useState("");
    const [level, setLevel] = useState("");
    const [vals, setVals] = useState(emptyVals);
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
    const clear = () => { setId(""); setLevel(""); setVals(emptyVals()); setScan(""); };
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
    const field = (key, label, i) => (
        <td><input className="rh-input vs-in" type="number" min="0" max={key === "iv" ? 32 : undefined} aria-label={`${t(STATS[i])} ${label}`} value={vals[key][i]} onChange={(e) => set(key, i, e.target.value)} /></td>
    );

    return (
        <section className="vs" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); readImage(e.dataTransfer.files[0]); }}>
            <div className="vs-head">
                <h2>{t("nature")}</h2>
                <button className="rh-chip" onClick={clear}>{t("clear")}</button>
            </div>

            <div className="vs-summary" aria-live="polite">
                {!used.length && <span>{t("nFill")}</span>}
                {used.length > 0 && !names.length && <span>{t("nNone")}</span>}
                {names.length > 0 && (
                    <>
                        <span>{t(names.length > 1 ? "nSeveral" : "nResult")}</span>
                        {names.map((n) => <b key={n}>{n}</b>)}
                        {approx && <span>{t("nApprox")}</span>}
                    </>
                )}
            </div>

            <article className="vs-card" style={{ "--side": "var(--oro)" }}>
                <div className="vs-form">
                    <div className="vs-fields">
                        <div className="vs-pick"><AnimonPicker t={t} value={id} onChange={setId} /></div>
                        <input className="rh-input vs-level" type="number" min="1" max="100" placeholder={t("level")} aria-label={t("level")}
                               value={level} onChange={(e) => setLevel(e.target.value)} />
                    </div>
                    <label className="vs-drop">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5M4 17v3h16v-3" /></svg>
                        <b>{t("nScan", "Subir captura")}</b>
                        <input type="file" accept="image/*" className="vs-file" disabled={BUSY.includes(scan)} onChange={(e) => { readImage(e.target.files[0]); e.target.value = ""; }} />
                    </label>
                </div>
                <p className="vs-status" role="status">{scan ? t("nScan_" + scan, scan) : t("nScanHint", "o pégala con Ctrl+V, o arrástrala aquí")}</p>
                <p className="vs-status">{t("nIntro")}</p>
                <div className="rh-scroll">
                    <table className="vs-edit">
                        <thead><tr><th>{t("stat")}</th><th>IV</th><th>Trained</th><th>Output</th><th>{t("nExpected")}</th></tr></thead>
                        <tbody>
                        {STATS.map((k, i) => (
                            <tr key={k}>
                                <th scope="row">{t(k)}</th>
                                {field("iv", "IV", i)}{field("trained", "Trained", i)}{field("out", "Output", i)}
                                <td style={{ color: "var(--oro)" }}>{base && vals.iv[i] !== "" ? calc(k) : "—"}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </article>
        </section>
    );
}