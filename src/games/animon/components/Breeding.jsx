import { useCallback, useEffect, useRef, useState } from "react";
import dex from "../data/anidex.js";
import { STATS } from "./Anidex.jsx";
import { AnimonPicker, Tag } from "./Reference.jsx";
import { MAX_IV, grade } from "../data/breeding.js";
import { scanStats } from "./statsScan.js";

const STORAGE_KEY = "animon_breed_slots_v1";
const SAVES_KEY = "animon_breed_saves_v1";
const LINEAGE_KEY = "animon_breed_lineage_v1";
const MAX_SAVES = 2;
const MAX_LINEAGE = 30;
const BUSY = ["load", "find", "read"];
const blankIvs = () => STATS.map(() => "");
const emptySlot = () => ({ ivs: blankIvs() });
const clamp = (v) => Math.min(MAX_IV, Math.max(0, Math.floor(Number(v) || 0)));
const fill = (str, vars) => String(str).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
const sanitizeIvs = (ivs) =>
    Array.isArray(ivs) && ivs.length === 6
        ? ivs.map((v) => (v === "" || v === null || v === undefined ? "" : String(clamp(v))))
        : blankIvs();
const countIvs = (ivs) => ivs.filter((v) => v !== "").length;
const sumIvs = (ivs) => ivs.reduce((sum, v) => sum + (v === "" ? 0 : clamp(v)), 0);
const countFilled = (slot) => countIvs(slot.ivs);
const isComplete = (slot) => countFilled(slot) === STATS.length;
const totalIv = (slot) => sumIvs(slot.ivs);
const maxCount = (slot) => slot.ivs.filter((v) => v !== "" && clamp(v) >= 31).length;
const sameIvs = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const defaultState = () => ({ animonId: "", slots: [emptySlot(), emptySlot(), emptySlot()] });

function loadState() {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return defaultState();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        const parsed = JSON.parse(raw);
        // Compatibilidad con el formato anterior (array de 3 slots con id propio)
        if (Array.isArray(parsed) && parsed.length === 3) {
            return {
                animonId: parsed.find((s) => typeof s?.id === "string" && s.id)?.id ?? "",
                slots: parsed.map((s) => ({ ivs: sanitizeIvs(s?.ivs) })),
            };
        }
        if (parsed && Array.isArray(parsed.slots) && parsed.slots.length === 3) {
            return {
                animonId: typeof parsed.animonId === "string" ? parsed.animonId : "",
                slots: parsed.slots.map((s) => ({ ivs: sanitizeIvs(s?.ivs) })),
            };
        }
        return defaultState();
    } catch {
        return defaultState();
    }
}

function loadSaves() {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return [];
    try {
        const raw = localStorage.getItem(SAVES_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.slice(0, MAX_SAVES).map((item, idx) => ({
            id: typeof item?.id === "string" ? item.id : String(idx),
            animonId: typeof item?.animonId === "string" ? item.animonId : "",
            parents: [
                sanitizeIvs(item?.parents?.[0]),
                sanitizeIvs(item?.parents?.[1]),
            ],
        }));
    } catch {
        return [];
    }
}

function loadLineage() {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return [];
    try {
        const raw = localStorage.getItem(LINEAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.slice(-MAX_LINEAGE).map((item, idx) => ({
            id: typeof item?.id === "string" ? item.id : `old-${idx}`,
            p1: Math.max(0, Math.round(Number(item?.p1) || 0)),
            p2: Math.max(0, Math.round(Number(item?.p2) || 0)),
            child: Math.max(0, Math.round(Number(item?.child) || 0)),
            replaced: item?.replaced === 1 ? 1 : 0,
        }));
    } catch {
        return [];
    }
}

const Grade = ({ iv }) => {
    if (iv === "") return <span className="rh-meta">—</span>;
    const g = grade(clamp(iv));
    return <Tag id={g[3]} label={g[0]} />;
};

function SlotCard({ t, title, slot, patch, onClear, active, onActive, badge }) {
    const [scan, setScan] = useState("");
    const busy = useRef(false);

    const readImage = useCallback(async (file) => {
        if (busy.current || !file) return;
        if (!file.type.startsWith("image/")) return setScan("notImage");
        busy.current = true;
        try {
            const r = await scanStats(await createImageBitmap(file), { onStep: setScan });
            patch({ ivs: r.iv });
            setScan("done");
        } catch (e) {
            console.error(e);
            setScan("fail");
        } finally {
            busy.current = false;
        }
    }, [patch]);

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

    const count = countFilled(slot);
    const sum = totalIv(slot);
    const filled = count > 0;
    const status = !scan
        ? t("nScanHint")
        : scan === "done"
            ? t("bScanDone")
            : t("nScan_" + scan, scan);

    return (
        <article
            className={`an-abil-card${active ? " an-vs-on" : ""}`}
            onClick={onActive}
            onFocus={onActive}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                onActive();
                readImage(e.dataTransfer.files[0]);
            }}
        >
            <div className="an-breed-head">
                <h3>{title}</h3>
                <div className="an-breed-head-actions">
                    {badge}
                    {filled && (
                        <button
                            type="button"
                            className="rh-chip"
                            aria-label={`${t("clear")} ${title}`}
                            onClick={(e) => { e.stopPropagation(); setScan(""); onClear(); }}
                        >
                            {t("clear")}
                        </button>
                    )}
                </div>
            </div>

            <div className="an-breed-scan">
                <label className="rh-chip" style={{ cursor: "pointer" }}>
                    {t("nScan", "Subir captura")}
                    <input
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={BUSY.includes(scan)}
                        onChange={(e) => {
                            readImage(e.target.files[0]);
                            e.target.value = "";
                        }}
                    />
                </label>
                <span className="rh-meta" role="status">{status}</span>
            </div>

            <div className="an-breed-ivs">
                {STATS.map((k, j) => (
                    <label key={k} className="an-iv">
                        <span>{t(k)}</span>
                        <input
                            className="rh-input"
                            type="number"
                            inputMode="numeric"
                            min="0"
                            max={MAX_IV}
                            placeholder="0"
                            value={slot.ivs[j]}
                            onChange={(e) => {
                                const raw = e.target.value;
                                const next = raw === "" ? "" : String(clamp(raw));
                                patch({ ivs: slot.ivs.map((v, x) => (x === j ? next : v)) });
                            }}
                        />
                        <Grade iv={slot.ivs[j]} />
                    </label>
                ))}
            </div>

            <div className="an-breed-total">
                <span>{t("bTotalIv")}</span>
                <strong>{filled ? `${sum} / ${MAX_IV * STATS.length}` : "—"}</strong>
            </div>
            {filled && count < STATS.length && (
                <p className="an-breed-missing">{fill(t("bStatusPartial"), { n: STATS.length - count })}</p>
            )}
        </article>
    );
}

function TreeNode({ t, title, slot, tone }) {
    const count = countFilled(slot);
    const complete = count === STATS.length;
    return (
        <div className={`an-tnode${tone ? " " + tone : ""}`}>
            <span className="an-tnode-role">{title}</span>
            <strong className="an-tnode-val">{complete ? totalIv(slot) : "—"}</strong>
            <span className="an-tnode-sub">{complete ? "IV" : `${count}/${STATS.length}`}</span>
            {tone === "weak" && <span className="an-breed-weak">{t("bWeaker")}</span>}
        </div>
    );
}

export default function Breeding({ t }) {
    const [hydrated, setHydrated] = useState(false);
    const [state, setState] = useState(defaultState);
    const [saves, setSaves] = useState([]);
    const [lineage, setLineage] = useState([]);
    const [active, setActive] = useState(0);
    const [saveNotice, setSaveNotice] = useState("");
    const [replaceNotice, setReplaceNotice] = useState("");
    const [topNotice, setTopNotice] = useState("");
    const gridRef = useRef(null);

    // Carga lo guardado después de montar (el HTML prerenderizado sale con el estado vacío).
    // El setState en efecto es intencional: evita mismatch de hidratación con localStorage.
    useEffect(() => {
        // oxlint-disable-next-line react/set-state-in-effect
        setState(loadState());
        setSaves(loadSaves());
        setLineage(loadLineage());
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // ignore storage errors
        }
    }, [state, hydrated]);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
        } catch {
            // ignore storage errors
        }
    }, [saves, hydrated]);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(LINEAGE_KEY, JSON.stringify(lineage));
        } catch {
            // ignore storage errors
        }
    }, [lineage, hydrated]);

    const { animonId, slots } = state;
    const setAnimonId = (id) => {
        setState((prev) => ({ ...prev, animonId: id }));
        setSaveNotice("");
    };
    const setSlots = (updater) =>
        setState((prev) => ({
            ...prev,
            slots: typeof updater === "function" ? updater(prev.slots) : updater,
        }));
    const patchSlot = (i, patch) => {
        setSlots((all) => all.map((s, j) => (j === i ? { ...s, ...patch } : s)));
        setSaveNotice("");
        setReplaceNotice("");
        setTopNotice("");
    };
    const clearSlot = (i) => patchSlot(i, emptySlot());
    const resetAll = () => {
        setState(defaultState());
        setLineage([]);
        setActive(0);
        setSaveNotice("");
        setReplaceNotice("");
        setTopNotice("");
    };

    const [p1, p2, child] = slots;
    const counts = slots.map(countFilled);
    const ready = counts.map((n) => n > 0);
    const complete = slots.map(isComplete);
    const [, , childComplete] = complete;
    const bothParents = complete[0] && complete[1];
    const allReady = bothParents && childComplete;

    const s1 = totalIv(p1);
    const s2 = totalIv(p2);
    const sc = totalIv(child);

    // Determina cuál padre tiene menor IV total (y desempata por cantidad de IVs 31+)
    let weakerIdx = null;
    let isTie = false;
    if (bothParents) {
        if (s1 < s2) weakerIdx = 0;
        else if (s2 < s1) weakerIdx = 1;
        else if (maxCount(p1) < maxCount(p2)) weakerIdx = 0;
        else if (maxCount(p2) < maxCount(p1)) weakerIdx = 1;
        else {
            weakerIdx = 0;
            isTie = true;
        }
    }

    const weakerName = weakerIdx === null ? "" : t(weakerIdx === 0 ? "bParent1" : "bParent2");
    const weakerSum = weakerIdx === 0 ? s1 : weakerIdx === 1 ? s2 : null;
    const diff = allReady ? sc - weakerSum : null;

    let rec = null;
    if (allReady) {
        if (diff > 0 && isTie) {
            rec = {
                tone: "good",
                recommend: "both",
                title: t("bRecReplaceTie"),
                delta: `+${diff} IV`,
            };
        } else if (diff > 0) {
            rec = {
                tone: "good",
                recommend: weakerIdx,
                title: fill(t("bRecReplace"), { parent: weakerName }),
                delta: `+${diff} IV`,
            };
        } else if (diff === 0) {
            rec = {
                tone: "",
                recommend: null,
                title: isTie ? t("bRecEqualTie") : fill(t("bRecEqual"), { parent: weakerName }),
                delta: fill(t("bIvTotal"), { iv: weakerSum }),
            };
        } else {
            rec = {
                tone: "warn",
                recommend: null,
                title: t("bRecKeep"),
                delta: fill(t("bDeltaLost"), { lost: Math.abs(diff) }),
            };
        }
    }

    const summarizeIvs = (ivs) => {
        const n = countIvs(ivs);
        if (n === 0) return t("bStatusEmpty");
        if (n < STATS.length) return fill(t("bPartialIvs"), { n });
        return fill(t("bIvTotal"), { iv: sumIvs(ivs) });
    };

    const replaceParent = (idx) => {
        setLineage((prev) => [
            ...prev,
            {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                p1: s1,
                p2: s2,
                child: sc,
                replaced: idx,
            },
        ].slice(-MAX_LINEAGE));
        setSlots((all) => {
            const next = [...all];
            next[idx] = { ivs: [...all[2].ivs] };
            next[2] = emptySlot();
            return next;
        });
        setActive(2);
        setSaveNotice("");
        setTopNotice("");
        setReplaceNotice(fill(t("bReplaced"), { parent: t(idx === 0 ? "bParent1" : "bParent2") }));
    };

    const saveParents = () => {
        if (!ready[0] && !ready[1]) {
            setSaveNotice(t("bSaveNeedData"));
            return;
        }
        if (saves.length >= MAX_SAVES) {
            setSaveNotice(fill(t("bSaveFullHint"), { max: MAX_SAVES }));
            return;
        }
        const duplicate = saves.some(
            (entry) =>
                entry.animonId === animonId &&
                sameIvs(entry.parents[0], p1.ivs) &&
                sameIvs(entry.parents[1], p2.ivs),
        );
        if (duplicate) {
            setSaveNotice(t("bPairDuplicate"));
            return;
        }
        setSaves((prev) => [
            ...prev,
            {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                animonId,
                parents: [[...p1.ivs], [...p2.ivs]],
            },
        ]);
        setSaveNotice(t("bPairSaved"));
    };

    const loadSaved = (entry) => {
        setState({
            animonId: entry.animonId,
            slots: [{ ivs: [...entry.parents[0]] }, { ivs: [...entry.parents[1]] }, emptySlot()],
        });
        setLineage([]);
        setActive(2);
        setSaveNotice("");
        setReplaceNotice("");
        setTopNotice(t("bPairLoaded"));
        gridRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    };

    const deleteSaved = (id) => {
        setSaves((prev) => prev.filter((item) => item.id !== id));
        setSaveNotice(t("bPairDeleted"));
    };

    const slotTitles = [t("bParent1"), t("bParent2"), t("bChild")];
    const saveBlocked = (!ready[0] && !ready[1])
        ? t("bSaveNeedData")
        : saves.length >= MAX_SAVES
            ? fill(t("bSaveFullHint"), { max: MAX_SAVES })
            : "";
    const saveHint = saveNotice || saveBlocked || t("bSaveHint");

    return (
        <div className="an-breed-page">
            <header className="an-breed-top">
                <div className="an-breed-top-text">
                    <h2>{t("breed")}</h2>
                    <p className="an-breed-lead">{t("bIntro")}</p>
                </div>
                {(animonId || ready.some(Boolean) || lineage.length > 0) && (
                    <button type="button" className="rh-chip" onClick={resetAll}>
                        {t("bReset")}
                    </button>
                )}
            </header>

            <div ref={gridRef} className="an-breed-scroll">
                {topNotice && <p className="an-breed-notice good" role="status">{topNotice}</p>}
                <div className="an-breed-tree">
                    <div className="an-breed-parents">
                        <SlotCard
                            t={t}
                            title={slotTitles[0]}
                            slot={p1}
                            patch={(p) => patchSlot(0, p)}
                            onClear={() => clearSlot(0)}
                            active={active === 0}
                            onActive={() => setActive(0)}
                            badge={
                                bothParents && weakerIdx === 0 && !isTie ? (
                                    <span className="an-breed-weak">{t("bWeaker")}</span>
                                ) : null
                            }
                        />
                        <span className="an-breed-plus" aria-hidden="true">+</span>
                        <SlotCard
                            t={t}
                            title={slotTitles[1]}
                            slot={p2}
                            patch={(p) => patchSlot(1, p)}
                            onClear={() => clearSlot(1)}
                            active={active === 1}
                            onActive={() => setActive(1)}
                            badge={
                                bothParents && weakerIdx === 1 && !isTie ? (
                                    <span className="an-breed-weak">{t("bWeaker")}</span>
                                ) : null
                            }
                        />
                    </div>
                    <div className="an-breed-stem" aria-hidden="true" />
                    <div className="an-breed-child">
                        <SlotCard
                            t={t}
                            title={slotTitles[2]}
                            slot={child}
                            patch={(p) => patchSlot(2, p)}
                            onClear={() => clearSlot(2)}
                            active={active === 2}
                            onActive={() => setActive(2)}
                        />
                    </div>
                </div>
            </div>

            <section className="rh-panel">
                <div className="rh-head"><h2>{t("bTree")}</h2></div>
                {replaceNotice && <p className="an-breed-notice good" role="status">{replaceNotice}</p>}

                <div className="an-tree-board">
                    <div className="an-tree-pair">
                        <TreeNode
                            t={t}
                            title={t("bParent1")}
                            slot={p1}
                            tone={bothParents && weakerIdx === 0 && !isTie ? "weak" : ""}
                        />
                        <span className="an-tree-plus" aria-hidden="true">+</span>
                        <TreeNode
                            t={t}
                            title={t("bParent2")}
                            slot={p2}
                            tone={bothParents && weakerIdx === 1 && !isTie ? "weak" : ""}
                        />
                    </div>
                    <div className="an-tree-connector" aria-hidden="true" />
                    <div className="an-tree-child">
                        <TreeNode
                            t={t}
                            title={t("bChild")}
                            slot={child}
                            tone={allReady ? "child" : ""}
                        />
                    </div>
                </div>

                <div className="an-tree-result">
                    {!allReady && <p className="an-tree-hint">{t("bFillShort")}</p>}
                    {allReady && rec && (
                        <>
                            <div className={`an-tree-verdict${rec.tone ? " " + rec.tone : ""}`}>
                                <strong>{rec.title}</strong>
                                <span className="an-tree-delta">{rec.delta}</span>
                            </div>
                            <div className="an-breed-actions">
                                {[0, 1].map((idx) => {
                                    const isRec = rec.recommend === idx || rec.recommend === "both";
                                    const parent = t(idx === 0 ? "bParent1" : "bParent2");
                                    const label = fill(t("bReplaceBtn"), { parent });
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            className={`rh-chip an-chip an-breed-rec-btn${isRec ? " on" : ""}`}
                                            aria-label={isRec ? `${label} (${t("bRecommended")})` : label}
                                            onClick={() => replaceParent(idx)}
                                        >
                                            {isRec ? `✓ ${label}` : label}
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>

                {allReady && (
                    <div className="rh-scroll an-breed-table">
                        <table className="rh-table">
                            <thead>
                                <tr>
                                    <th>{t("stat")}</th>
                                    <th>{t("bParent1")}</th>
                                    <th>{t("bParent2")}</th>
                                    <th>{t("bChild")}</th>
                                    <th>
                                        {isTie
                                            ? t("bVsParent1")
                                            : fill(t("bVsWeak"), { parent: weakerName })}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {STATS.map((k, i) => {
                                    const v1 = clamp(p1.ivs[i]);
                                    const v2 = clamp(p2.ivs[i]);
                                    const vc = clamp(child.ivs[i]);
                                    const vw = weakerIdx === 0 ? v1 : v2;
                                    const best = Math.max(v1, v2, vc);
                                    const statDiff = vc - vw;
                                    return (
                                        <tr key={k}>
                                            <td>{t(k)}</td>
                                            <td className={v1 === best ? "up" : ""}>{v1}</td>
                                            <td className={v2 === best ? "up" : ""}>{v2}</td>
                                            <td className={vc === best ? "up" : ""}>{vc}</td>
                                            <td className={statDiff > 0 ? "up" : statDiff < 0 ? "an-down" : ""}>
                                                {statDiff > 0 ? `+${statDiff}` : statDiff}
                                            </td>
                                        </tr>
                                    );
                                })}
                                <tr>
                                    <td><strong>{t("total")}</strong></td>
                                    <td className={s1 >= s2 && s1 >= sc ? "up" : ""}><strong>{s1}</strong></td>
                                    <td className={s2 >= s1 && s2 >= sc ? "up" : ""}><strong>{s2}</strong></td>
                                    <td className={sc >= s1 && sc >= s2 ? "up" : ""}><strong>{sc}</strong></td>
                                    <td className={diff > 0 ? "up" : diff < 0 ? "an-down" : ""}>
                                        <strong>{diff > 0 ? `+${diff}` : diff}</strong>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {lineage.length > 0 && (
                <section className="rh-panel">
                    <div className="rh-head"><h2>{t("bLineage")}</h2></div>
                    <div className="an-lineage">
                        {lineage.map((step, i) => (
                            <div key={step.id} className="an-lineage-row">
                                <span className="an-lineage-gen">{fill(t("bGen"), { n: i + 1 })}</span>
                                <span className="an-lineage-box">
                                    {t("bP1Short")} <b>{step.p1}</b><small>IV</small>
                                </span>
                                <span className="an-lineage-op" aria-hidden="true">+</span>
                                <span className="an-lineage-box">
                                    {t("bP2Short")} <b>{step.p2}</b><small>IV</small>
                                </span>
                                <span className="an-lineage-op" aria-hidden="true">→</span>
                                <span className="an-lineage-box good">
                                    {t("bChildShort")} <b>{step.child}</b><small>IV</small>
                                </span>
                                <span className="an-lineage-out">
                                    {fill(t("bRecReplace"), { parent: t(step.replaced === 0 ? "bParent1" : "bParent2") })}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="rh-panel">
                <div className="rh-head">
                    <h2>{t("bSavedTitle")}</h2>
                    <span className="rh-meta an-breed-count">
                        {fill(t("bSavedCount"), { n: saves.length, max: MAX_SAVES })}
                    </span>
                </div>

                <div className="an-breed-save-form">
                    <div className="an-breed-species">
                        <span>{t("bSpecies")}</span>
                        <AnimonPicker t={t} value={animonId} onChange={setAnimonId} />
                    </div>
                    <button
                        type="button"
                        className="rh-chip an-chip"
                        disabled={(!ready[0] && !ready[1]) || saves.length >= MAX_SAVES}
                        onClick={saveParents}
                    >
                        {t("bSavePair")}
                    </button>
                </div>
                <p className="an-breed-save-hint" role="status">{saveHint}</p>

                {saves.length === 0 ? (
                    <p className="rh-empty">{t("bNoSaves")}</p>
                ) : (
                    <div className="an-breed-saves" aria-label={t("bSavedTitle")}>
                        {saves.map((entry) => {
                            const savedAnimon = dex.find((x) => String(x.id) === entry.animonId);
                            const savedName = savedAnimon
                                ? t("animon." + savedAnimon.id, savedAnimon.name)
                                : t("bNoAnimon");
                            return (
                                <div key={entry.id} className="an-breed-save">
                                    <div className="an-breed-save-info">
                                        <strong className={savedAnimon ? "" : "muted"}>{savedName}</strong>
                                        <span className="rh-meta">
                                            {t("bParent1")}: {summarizeIvs(entry.parents[0])} · {t("bParent2")}: {summarizeIvs(entry.parents[1])}
                                        </span>
                                    </div>
                                    <div className="an-breed-save-actions">
                                        <button type="button" className="rh-chip" onClick={() => loadSaved(entry)}>
                                            {t("bLoad")}
                                        </button>
                                        <button
                                            type="button"
                                            className="rh-chip"
                                            aria-label={`${t("bDelete")} ${savedName}`}
                                            onClick={() => deleteSaved(entry.id)}
                                        >
                                            {t("bDelete")}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
