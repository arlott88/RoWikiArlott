// Mascota.jsx — personaje fijo en la esquina inferior derecha con globo de diálogo.
// El globo aparece al pasar el mouse, al hacer clic (queda fijo) o al enfocar con teclado.
import { useState } from "react";
import { useT } from "../i18n.jsx";
import "../games/ride-and-hatch/styles/EggCalculator.css";

const estiloAroDorado = {
    border: "3px solid var(--oro, #d6b45a)",
    backgroundColor: "var(--panel, #17151a)",
    boxShadow:
        "0 0 0 2px rgba(214, 180, 90, 0.28), 0 0 16px rgba(214, 180, 90, 0.48), 0 6px 18px rgba(0, 0, 0, 0.65)",
};

export default function Mascota({ texto }) {
    const t = useT("ride-and-hatch");
    const [abierto, setAbierto] = useState(false);
    const [fijado, setFijado] = useState(false);

    const mostrarGlobo = abierto || fijado;

    return (
        <div
            className="rh-guia rh-guia--corner"
            onMouseEnter={() => setAbierto(true)}
            onMouseLeave={() => setAbierto(false)}
            onFocus={() => setAbierto(true)}
            onBlur={() => setAbierto(false)}
        >
            {mostrarGlobo && (
                <div className="rh-dice" role="status" aria-live="polite">
                    <p>{texto}</p>
                </div>
            )}

            <button
                type="button"
                className="rh-mascota-btn rh-mascota-btn--dorado"
                style={estiloAroDorado}
                data-fijado={fijado ? "true" : "false"}
                aria-expanded={mostrarGlobo}
                aria-label={t("mascot.toggle")}
                onClick={() => setFijado((prev) => !prev)}
            >
                <svg className="rh-mascota" aria-hidden="true" viewBox="70 0 260 262">
                    <g stroke="#0b0a0c" strokeWidth="7" strokeLinejoin="miter">
                        <path fill="#17151a" d="M92 286L56 504h288l-36-218z" />
                        <path fill="#2b2830" d="M136 420h60v92h-60zM204 420h60v92h-60z" />
                        <path fill="#17151a" d="M122 500h74v30h-82zM204 500h74l8 30h-82z" />
                        <path fill="#2b2830" d="M104 272L48 292l-8 156h52l22-118zM296 272l56 20 8 156h-52l-22-118z" />
                        <path fill="#cfccd2" d="M42 448h48v36H42zM310 448h48v36h-48z" />
                        <path fill="#17151a" d="M96 272l58-18h92l58 18-30 162H126z" />
                        <path fill="#d6b45a" d="M154 256l46 80 46-80-24-4h-44z" />
                        <path fill="#f3eee2" d="M180 252l20 40 20-40z" />
                        <path fill="#d6b45a" d="M124 392h152l-2 24H126z" />
                        <path fill="#d6b45a" d="M258 262l70 14 34 48-92-12z" />
                        <path fill="none" d="M296 320v36M316 322v40M336 326v34" />
                        {/* cuernos y cuello */}
                        <path fill="#17151a" d="M130 90Q74 74 76 12q28 42 90 44zM270 90q56-16 54-78-28 42-90 44z" />
                        <path fill="#b5b1ba" d="M170 218h60v42l-30 18-30-18z" />
                        {/* cara */}
                        <path fill="#cfccd2" d="M128 108h144v76l-20 46-34 24h-36l-34-24-20-46z" />
                        {/* pelo */}
                        <path fill="#17151a" d="M120 164l-8-66 28-38 60-14 62 14 28 40-10 64-14-44-22 18 2-28-38 30 6-30-44 34 6-28-40 22z" />
                        <path fill="#f3d45c" strokeWidth="4" d="M144 166h36l-8 14h-22zM256 166h-36l8 14h22z" />
                        <path fill="none" strokeWidth="10" d="M136 148l50 10M264 148l-50 10" />
                        <path fill="none" strokeWidth="5" d="M162 167v12M238 167v12M200 174l-7 28h12M181 224h38" />
                        {/* corona */}
                        <path fill="#d6b45a" d="M154 66l-6-38 28 18 24-34 24 34 28-18-6 38z" />
                        <circle fill="#f3eee2" cx="200" cy="48" r="8" />
                    </g>
                    <g fill="#d6b45a">
                        <circle cx="176" cy="356" r="6" /><circle cx="224" cy="356" r="6" />
                        <circle cx="176" cy="378" r="6" /><circle cx="224" cy="378" r="6" />
                    </g>
                </svg>
            </button>
        </div>
    );
}