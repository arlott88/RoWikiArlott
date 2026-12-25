// GameLogo.jsx — logos de los juegos: Animon y Eleon usan una imagen; Ride and Hatch se dibuja con código (SVG).
// El texto del SVG sale del nombre ya traducido, así que cambia solo con el idioma.
// Para agregar otro logo: crea su componente y regístralo en LOGOS.
//
// Fuentes gratis (instalar una vez):
//   npm install @fontsource/lilita-one
import "@fontsource/lilita-one";
import animonImg from "../assets/animon.webp";
import eleonImg from "../assets/eleons.png";

// Ancho en px de cada logo dentro del sidebar. Cambia estos números para agrandar o achicar.
const WIDTH = { ride: 84 };

// Agranda las imágenes sin cambiar el tamaño del cuadro (1 = tamaño original)
const ZOOM = { animon: 1.4, eleon: 1.4 };

const FONT_RIDE = '"Lilita One", "Arial Black", Impact, system-ui, sans-serif';

// Palabra con efecto "sticker": sombra + contorno oscuro + borde claro + relleno
// con degradado brillante (mitad clara arriba, mitad saturada abajo, corte duro).
// layers: [{ stroke, width, dy? }] de atrás hacia adelante.
function Word({ x: x0, y: y0, size: size0, width: width0, font, fill, layers, rotate = 0, skew = -10, children }) {
    // Todo a número (con strings, "46" + 3 daría "463" y el texto saldría del logo).
    const x = Number(x0);
    const y = Number(y0);
    const size = Number(size0);
    const width = Number(width0);

    const common = {
        x,
        y,
        fontFamily: font,
        fontSize: size,
        textLength: width,
        lengthAdjust: "spacingAndGlyphs",
        strokeLinejoin: "round",
        strokeLinecap: "round",
    };

    return (
        <g transform={`rotate(${Number(rotate)} ${x + width / 2} ${y - size / 2})`}>
            <g transform={`translate(${x} ${y}) skewX(${skew}) translate(${-x} ${-y})`}>
                {layers.map((l, i) => (
                    <text key={i} {...common} y={y + (l.dy || 0)} fill={l.stroke} stroke={l.stroke} strokeWidth={l.width}>
                        {children}
                    </text>
                ))}
                <text {...common} fill={fill}>
                    {children}
                </text>
            </g>
        </g>
    );
}

// ANIMON: imagen sin fondo (src/assets/animon.webp)
function AnimonLogo({ name }) {
    return (
        <img
            src={animonImg}
            alt={name}
            className="rw-game-logo"
            style={{ width: "100%", height: "auto", maxHeight: 90, objectFit: "contain", objectPosition: "center", transform: `scale(${ZOOM.animon})` }}
        />
    );
}

// "Monta y Eclosiona" / "Ride and Hatch" -> primera palabra, conector pequeño, última palabra
function RideLogo({ name }) {
    const words = name.trim().split(/\s+/);
    const first = words[0];
    const last = words.length > 1 ? words[words.length - 1] : "";
    const middle = words.slice(1, -1).join(" ");
    const middleW = Math.max(30, middle.length * 15);
    // Palabras largas (ECLOSIONA) -> contornos más finos para que las letras no se llenen.
    const k = (word) => Math.min(1, 6 / word.length);
    const thick = (layers, factor) => layers.map((l) => ({ ...l, width: l.width * factor, dy: l.dy ? l.dy * factor : l.dy }));

    return (
        <svg
            viewBox="2 0 196 104"
            role="img"
            aria-label={name}
            className="rw-game-logo"
            style={{ width: WIDTH.ride, maxWidth: "100%", height: "auto", display: "block" }}
        >
            <defs>
                <linearGradient id="gl-ride-a" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#c4fbff" />
                    <stop offset="0.48" stopColor="#5fdcf5" />
                    <stop offset="0.5" stopColor="#1fb0ea" />
                    <stop offset="1" stopColor="#0e7fd0" />
                </linearGradient>
                <linearGradient id="gl-ride-b" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff36a" />
                    <stop offset="0.48" stopColor="#ffd21a" />
                    <stop offset="0.5" stopColor="#ffa400" />
                    <stop offset="1" stopColor="#ee6a00" />
                </linearGradient>
            </defs>

            <Word
                font={FONT_RIDE}
                x={10}
                y={46}
                size={46}
                width={180}
                fill="url(#gl-ride-a)"
                rotate={-3}
                layers={thick(
                    [
                        { stroke: "#052a5e", width: 13, dy: 3 },
                        { stroke: "#0a3d8f", width: 11 },
                        { stroke: "#eafcff", width: 5.5 },
                    ],
                    k(first)
                )}
            >
                {first.toUpperCase()}
            </Word>

            {last && (
                <Word
                    font={FONT_RIDE}
                    x={8}
                    y={96}
                    size={36}
                    width={184}
                    fill="url(#gl-ride-b)"
                    rotate={-2}
                    layers={thick(
                        [
                            { stroke: "#2a0e00", width: 13, dy: 3 },
                            { stroke: "#5c2200", width: 11 },
                            { stroke: "#ffffff", width: 4.5 }, // borde blanco: separa el amarillo del café
                        ],
                        k(last)
                    )}
                >
                    {last.toUpperCase()}
                </Word>
            )}
            {middle && (
                <Word
                    font={FONT_RIDE}
                    x={100 - middleW / 2}
                    y={68}
                    size={22}
                    width={middleW}
                    fill="#ffd23f"
                    layers={[
                        { stroke: "#2a0e00", width: 8, dy: 1.5 },
                        { stroke: "#5c2200", width: 7 },
                        { stroke: "#ffffff", width: 2.5 },
                    ]}
                >
                    {middle.toUpperCase()}
                </Word>
            )}
        </svg>
    );
}

// ELEON: imagen sin fondo (src/assets/eleons.png)
function EleonLogo({ name }) {
    return (
        <img
            src={eleonImg}
            alt={name}
            className="rw-game-logo"
            style={{ width: "100%", height: "auto", maxHeight: 90, objectFit: "contain", objectPosition: "center", transform: `scale(${ZOOM.eleon})` }}
        />
    );
}

const LOGOS = { ride: RideLogo, animon: AnimonLogo, eleon: EleonLogo };

export const hasLogo = (id) => id in LOGOS;

export default function GameLogo({ id, name }) {
    const Logo = LOGOS[id];
    return Logo ? <Logo name={name} /> : null;
}