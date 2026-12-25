// Imágenes locales de src/games/eleon/assets (Vite las incluye al compilar)
const files = import.meta.glob("../assets/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });

const clave = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const IMAGES = Object.fromEntries(
    Object.entries(files).map(([ruta, url]) => [clave(ruta.split("/").pop().replace(/\.\w+$/, "")), url]),
);

// Agranda todas las imágenes: 1 = como antes, 1.3 = 30% más grandes
const ESCALA = 1.3;

export default function EleonImage({ name, size }) {
    const src = IMAGES[clave(name)];
    if (!src) return null;
    return (
        <img
            key={name}
            src={src}
            alt={name}
            loading="lazy"
            style={{ width: size * ESCALA, height: size * ESCALA, maxWidth: "100%", objectFit: "contain", alignSelf: "center" }}
        />
    );
}