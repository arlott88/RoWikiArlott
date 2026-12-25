import { useCallback, useState } from "react";

// Imágenes locales de src/games/eleon/assets (Vite las incluye al compilar)
const files = import.meta.glob("../assets/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });

const clave = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const IMAGES = Object.fromEntries(
    Object.entries(files).map(([ruta, url]) => [clave(ruta.split("/").pop().replace(/\.\w+$/, "")), url]),
);

// Qué tan claro debe ser un píxel para contar como fondo (0-255). Si queda borde blanco, bájalo a 225
const BLANCO = 238;
// Agranda todas las imágenes: 1 = como antes, 1.3 = 30% más grandes
const ESCALA = 1.3;
const listas = new Map(); // imagen original -> imagen sin fondo

// Borra solo el blanco conectado con los bordes: el blanco de ojos o dientes se conserva
function borrarFondo(px, w, h) {
    const vistos = new Uint8Array(w * h);
    const pila = [];
    const mirar = (i) => {
        if (vistos[i]) return;
        vistos[i] = 1;
        const p = i * 4;
        if (px[p] >= BLANCO && px[p + 1] >= BLANCO && px[p + 2] >= BLANCO) {
            px[p + 3] = 0;
            pila.push(i);
        }
    };
    for (let x = 0; x < w; x++) { mirar(x); mirar((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { mirar(y * w); mirar(y * w + w - 1); }
    while (pila.length) {
        const i = pila.pop();
        const x = i % w;
        if (x > 0) mirar(i - 1);
        if (x < w - 1) mirar(i + 1);
        if (i >= w) mirar(i - w);
        if (i < w * (h - 1)) mirar(i + w);
    }
}

// Caja que ocupa el Eleon, sin el espacio vacío alrededor
function recorte(px, w, h) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (px[(y * w + x) * 4 + 3] < 16) continue;
            x0 = Math.min(x0, x); x1 = Math.max(x1, x);
            y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
    }
    return x1 < 0 ? [0, 0, w, h] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
}

function sinFondo(img) {
    const canvas = document.createElement("canvas");
    const w = (canvas.width = img.naturalWidth);
    const h = (canvas.height = img.naturalHeight);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const datos = ctx.getImageData(0, 0, w, h);
    borrarFondo(datos.data, w, h);
    ctx.putImageData(datos, 0, 0);

    const [x, y, ancho, alto] = recorte(datos.data, w, h);
    const final = document.createElement("canvas");
    final.width = ancho;
    final.height = alto;
    final.getContext("2d").drawImage(canvas, x, y, ancho, alto, 0, 0, ancho, alto);
    return final.toDataURL("image/png");
}

export default function EleonImage({ name, size }) {
    const src = IMAGES[clave(name)];
    const [, redibujar] = useState(0);
    const limpia = listas.get(src);

    const procesar = useCallback((img) => {
        if (!img || !img.complete || !img.naturalWidth || listas.has(src)) return;
        try {
            listas.set(src, sinFondo(img));
        } catch {
            listas.set(src, src); // si falla, se muestra la original
        }
        redibujar((n) => n + 1);
    }, [src]);

    if (!src) return null;
    return (
        <img
            key={name}
            ref={procesar}
            onLoad={(ev) => procesar(ev.currentTarget)}
            src={limpia ?? src}
            alt={name}
            loading="lazy"
            // Invisible hasta quitar el fondo, para que no parpadee el blanco
            style={{ width: size * ESCALA, height: size * ESCALA, maxWidth: "100%", objectFit: "contain", alignSelf: "center", opacity: limpia ? 1 : 0 }}
        />
    );
}