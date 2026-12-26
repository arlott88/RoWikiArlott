// GameLogo.jsx — logos de los juegos: Animon y Eleon usan una imagen sin fondo.
// Para agregar otro logo: crea su componente y regístralo en LOGOS.
import animonImg from "../assets/animon.webp";
import eleonImg from "../assets/eleons.png";

// Agranda las imágenes sin cambiar el tamaño del cuadro (1 = tamaño original)
const ZOOM = { animon: 1.4, eleon: 1.4 };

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

const LOGOS = { animon: AnimonLogo, eleon: EleonLogo };

export const hasLogo = (id) => id in LOGOS;

export default function GameLogo({ id, name }) {
    const Logo = LOGOS[id];
    return Logo ? <Logo name={name} /> : null;
}
