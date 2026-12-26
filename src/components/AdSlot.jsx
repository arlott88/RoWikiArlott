// AdSlot.jsx — Hueco de publicidad nativa aislado en un iframe.
// - Carga diferida: el script del anuncio solo se pide cuando el hueco se acerca al viewport.
// - Sin saltos de layout: reserva altura y luego se ajusta al alto real que reporta el iframe.
// - A prueba de fallos: si el anuncio tarda demasiado o falla, el hueco desaparece.
// - Control del usuario: etiqueta "Publicidad" y botón para ocultarlo durante la sesión.
// - Bloqueo: si el anuncio o su script son bloqueados, aparece un overlay que impide
//   usar la página hasta desactivar el bloqueador y recargar.
import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLang } from "../router.jsx";
import "./ads.css";

const COPY = {
    es: {
        label: "Publicidad",
        hide: "Ocultar",
        hideAria: "Ocultar este anuncio",
        frameTitle: "Anuncio publicitario",
        overlayTitle: "Desactiva tu bloqueador para continuar",
        overlayBody:
            "Los anuncios ayudan a mantener gratis esta wiki. Para entrar, desactiva tu bloqueador en este sitio y vuelve a intentarlo.",
        overlayHint:
            "Si el aviso sigue apareciendo, comprueba que el bloqueador esté desactivado para este sitio o desactívalo por completo y recarga.",
        overlayRetry: "Ya lo he desactivado",
        overlayRetryAria: "Recargar la página tras desactivar el bloqueador",
    },
    en: {
        label: "Advertisement",
        hide: "Hide",
        hideAria: "Hide this ad",
        frameTitle: "Sponsored content",
        overlayTitle: "Disable your ad blocker to continue",
        overlayBody:
            "Ads help keep this wiki free. To enter, disable your ad blocker on this site and try again.",
        overlayHint:
            "If this message keeps appearing, make sure the blocker is disabled for this site or turn it off completely and reload.",
        overlayRetry: "I've disabled it",
        overlayRetryAria: "Reload the page after disabling the ad blocker",
    },
};

const FRAME_SRC = "/content-frame.html";
const MESSAGE_SOURCE = "rowikiarlott-ad-frame";
const STORAGE_PREFIX = "rw-ad-hidden:";
const LOAD_TIMEOUT_MS = 9000;

// Solo un hueco muestra el overlay por página para no duplicarlo.
let activeBlockSlot = null;

const clampHeight = (value) => Math.min(1200, Math.max(80, Math.round(value)));

function wasHidden(slot) {
    try {
        return window.sessionStorage.getItem(STORAGE_PREFIX + slot) === "1";
    } catch {
        return false;
    }
}

function BlockOverlay({ copy, titleId, descriptionId }) {
    const retryRef = useRef(null);

    useEffect(() => {
        const root = document.getElementById("root");
        const previousOverflow = document.body.style.overflow;

        // Bloquea el fondo: ni scroll ni foco fuera del overlay.
        root?.setAttribute("inert", "");
        document.body.style.overflow = "hidden";
        retryRef.current?.focus();

        const keepFocusInside = (event) => {
            if (event.key !== "Tab") return;
            event.preventDefault();
            retryRef.current?.focus();
        };
        document.addEventListener("keydown", keepFocusInside);

        return () => {
            root?.removeAttribute("inert");
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", keepFocusInside);
        };
    }, []);

    return createPortal(
        <div className="rw-ad-overlay">
            <section
                className="rw-ad-blocker"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
            >
                <span className="rw-ad-blocker-badge" aria-hidden="true">
                    !
                </span>
                <h2 id={titleId} className="rw-ad-blocker-title">
                    {copy.overlayTitle}
                </h2>
                <p id={descriptionId} className="rw-ad-blocker-text">
                    {copy.overlayBody}
                </p>
                <p className="rw-ad-blocker-hint">{copy.overlayHint}</p>
                <button
                    ref={retryRef}
                    type="button"
                    className="rw-ad-blocker-retry"
                    onClick={() => window.location.reload()}
                    aria-label={copy.overlayRetryAria}
                >
                    {copy.overlayRetry}
                </button>
            </section>
        </div>,
        document.body,
    );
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

    // Libera el overlay si este hueco se desmonta (cambio de ruta, etc.).
    useEffect(
        () => () => {
            if (activeBlockSlot === instanceId) activeBlockSlot = null;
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
                if (activeBlockSlot && activeBlockSlot !== instanceId) {
                    setStatus("empty");
                    return;
                }
                activeBlockSlot = instanceId;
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

    if (hidden || status === "empty") return null;

    if (status === "blocked") {
        return (
            <BlockOverlay
                copy={copy}
                titleId={`${instanceId}-title`}
                descriptionId={`${instanceId}-description`}
            />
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
