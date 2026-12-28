// Imágenes locales de src/games/eleon/assets (Vite las incluye al compilar)
const files = import.meta.glob("../assets/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });

const clave = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const IMAGES = Object.fromEntries(
    Object.entries(files).map(([ruta, url]) => [clave(ruta.split("/").pop().replace(/\.\w+$/, "")), url]),
);

// Agranda todas las imágenes: 1 = como antes, 1.3 = 30% más grandes
const ESCALA = 1.3;

export default function EleonImage({ name, size, eager = false }) {
    const src = IMAGES[clave(name)];
    if (!src) return null;
    const dim = Math.round(size * ESCALA);
    return (
        <img
            key={name}
            src={src}
            alt={name}
            width={dim}
            height={dim}
            loading={eager ? "eager" : "lazy"}
            decoding={eager ? "sync" : "async"}
            fetchPriority={eager ? "high" : undefined}
            style={{ width: dim, height: dim, maxWidth: "100%", objectFit: "contain", alignSelf: "center" }}
        />
    );
}