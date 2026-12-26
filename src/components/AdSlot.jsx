// AdSlot.jsx — Hueco de publicidad nativa aislado en un iframe.
// - Carga diferida: el script del anuncio solo se pide cuando el hueco se acerca al viewport.
// - Sin saltos de layout: reserva altura y luego se ajusta al alto real que reporta el iframe.
// - A prueba de fallos: si el anuncio tarda demasiado, falla o el usuario ahorra datos, el hueco desaparece.
// - Control del usuario: etiqueta "Publicidad" y botón para ocultarlo durante la sesión.
import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { useLang } from "../router.jsx";
import "./ads.css";

const COPY = {
    es: {
        label: "Publicidad",
        hide: "Ocultar",
        hideAria: "Ocultar este anuncio",
        frameTitle: "Anuncio publicitario",
        notice:
            "Los anuncios ayudan a mantener gratis esta wiki. Si quieres apoyarnos, desactiva tu bloqueador en este sitio.",
        noticeAria: "Aviso sobre anuncios",
        noticeClose: "Cerrar",
        noticeCloseAria: "Cerrar aviso y no volver a mostrarlo durante 7 días",
    },
    en: {
        label: "Advertisement",
        hide: "Hide",
        hideAria: "Hide this ad",
        frameTitle: "Sponsored content",
        notice:
            "Ads help keep this wiki free. If you'd like to support us, please disable your ad blocker on this site.",
        noticeAria: "Notice about ads",
        noticeClose: "Close",
        noticeCloseAria: "Close notice and don't show it again for 7 days",
    },
};

const FRAME_SRC = "/content-frame.html";
const MESSAGE_SOURCE = "rowikiarlott-ad-frame";
const STORAGE_PREFIX = "rw-ad-hidden:";
const NOTICE_STORAGE_KEY = "rw-adblock-notice-dismissed-until";
const NOTICE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const LOAD_TIMEOUT_MS = 9000;

// Solo un hueco muestra el aviso por página para no repetirlo en cada anuncio.
let activeNoticeSlot = null;

const clampHeight = (value) => Math.min(1200, Math.max(80, Math.round(value)));

function wasHidden(slot) {
    try {
        return window.sessionStorage.getItem(STORAGE_PREFIX + slot) === "1";
    } catch {
        return false;
    }
}

function isNoticeDismissed() {
    try {
        const until = Number(window.localStorage.getItem(NOTICE_STORAGE_KEY));
        return Number.isFinite(until) && until > Date.now();
    } catch {
        return false;
    }
}

function dismissNoticeForAWeek() {
    try {
        window.localStorage.setItem(NOTICE_STORAGE_KEY, String(Date.now() + NOTICE_TTL_MS));
    } catch {
        // sin almacenamiento disponible: se oculta solo en esta vista
    }
}

export default function AdSlot({ slot = "default" }) {
    const lang = useLang();
    const copy = COPY[lang] ?? COPY.es;
    const [hidden, setHidden] = useState(false);
    const [shouldLoad, setShouldLoad] = useState(false);
    const [status, setStatus] = useState("idle"); // idle | loading | ready | blocked | empty
    const [height, setHeight] = useState(null);
    const instanceId = useId();
    const rootRef = useRef(null);
    const frameRef = useRef(null);

    // Libera el aviso si este hueco se desmonta (cambio de ruta, etc.).
    useEffect(
        () => () => {
            if (activeNoticeSlot === instanceId) activeNoticeSlot = null;
        },
        [instanceId],
    );

    // Respeta el botón "Ocultar" (por sesión) y el ahorro de datos del navegador.
    useEffect(() => {
        if (wasHidden(slot)) {
            // oxlint-disable-next-line react/set-state-in-effect
            setHidden(true);
            return;
        }
        const connection = typeof navigator !== "undefined" ? navigator.connection : null;
        if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || ""))) {
            // oxlint-disable-next-line react/set-state-in-effect
            setHidden(true);
        }
    }, [slot]);

    // Carga diferida con IntersectionObserver.
    useEffect(() => {
        if (hidden || shouldLoad) return;
        const node = rootRef.current;
        if (!node) return;

        if (typeof IntersectionObserver === "undefined") {
            // oxlint-disable-next-line react/set-state-in-effect
            setShouldLoad(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldLoad(true);
                    observer.disconnect();
                }
            },
            { rootMargin: "350px 0px" },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [hidden, shouldLoad]);

    // Al empezar a cargar, pone el estado en "loading" y arma el tiempo límite.
    useEffect(() => {
        if (!shouldLoad || hidden || status !== "idle") return;
        // oxlint-disable-next-line react/set-state-in-effect
        setStatus("loading");
        const timer = window.setTimeout(() => {
            setStatus((current) => (current === "loading" ? "empty" : current));
        }, LOAD_TIMEOUT_MS);
        return () => window.clearTimeout(timer);
    }, [shouldLoad, hidden, status]);

    // Altura y estado reales reportados por el iframe. Escuchamos desde el
    // montaje (antes de que exista el iframe) para no perder el aviso de
    // bloqueo si el script falla nada más cargar.
    useEffect(() => {
        const onMessage = (event) => {
            if (event.origin !== window.location.origin) return;
            if (event.source !== frameRef.current?.contentWindow) return;
            const data = event.data;
            if (!data || data.source !== MESSAGE_SOURCE) return;

            if (data.type === "resize" && Number.isFinite(data.height)) {
                setHeight(clampHeight(data.height));
                setStatus("ready");
            } else if (data.type === "blocked") {
                if (isNoticeDismissed()) {
                    setStatus("empty");
                    return;
                }
                if (activeNoticeSlot && activeNoticeSlot !== instanceId) {
                    setStatus("empty");
                    return;
                }
                activeNoticeSlot = instanceId;
                setStatus("blocked");
            } else if (data.type === "empty") {
                setStatus("empty");
            }
        };

        window.addEventListener("message", onMessage);
        return () => window.removeEventListener("message", onMessage);
    }, [instanceId]);

    const hide = useCallback(() => {
        setHidden(true);
        try {
            window.sessionStorage.setItem(STORAGE_PREFIX + slot, "1");
        } catch {
            // sin almacenamiento disponible
        }
    }, [slot]);

    const closeNotice = useCallback(() => {
        dismissNoticeForAWeek();
        if (activeNoticeSlot === instanceId) activeNoticeSlot = null;
        setStatus("empty");
    }, [instanceId]);

    if (hidden || status === "empty") return null;

    if (status === "blocked") {
        return (
            <aside className="rw-ad rw-ad--notice" data-slot={slot} aria-label={copy.noticeAria}>
                <div className="rw-ad-card rw-ad-notice">
                    <p className="rw-ad-notice-text" role="status">
                        {copy.notice}
                    </p>
                    <button
                        type="button"
                        className="rw-ad-notice-close"
                        onClick={closeNotice}
                        aria-label={copy.noticeCloseAria}
                        title={copy.noticeCloseAria}
                    >
                        {copy.noticeClose}
                    </button>
                </div>
            </aside>
        );
    }

    const ready = status === "ready" && height;
    const boxStyle = ready ? { height: `${height}px`, minHeight: `${height}px` } : undefined;

    return (
        <aside
            ref={rootRef}
            className={`rw-ad${ready ? " is-ready" : ""}`}
            data-slot={slot}
            aria-label={copy.label}
        >
            <div className="rw-ad-card">
                <div className="rw-ad-meta">
                    <span className="rw-ad-label">{copy.label}</span>
                    <button
                        type="button"
                        className="rw-ad-close"
                        onClick={hide}
                        aria-label={copy.hideAria}
                        title={copy.hideAria}
                    >
                        {copy.hide}
                    </button>
                </div>
                <div className="rw-ad-box" style={boxStyle} aria-busy={status === "loading"}>
                    {shouldLoad && (
                        <iframe
                            ref={frameRef}
                            className="rw-ad-frame"
                            src={FRAME_SRC}
                            title={copy.frameTitle}
                            loading="lazy"
                            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
                            referrerPolicy="strict-origin-when-cross-origin"
                        />
                    )}
                    {!ready && <div className="rw-ad-skeleton" aria-hidden="true" />}
                </div>
            </div>
        </aside>
    );
}
