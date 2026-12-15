// Lee la ficha de estadísticas (BASE / TRAINED / OUTPUT) de una captura del juego con OCR en el navegador.
// Requiere: npm i tesseract.js@5
import { MAX_IV } from "../data/breeding.js";

const ROWS = 6;
// Proporciones de la ficha medidas en capturas reales; todas relativas al alto de fila (la distancia entre dos filas)
const BASE_DX = -3.75; // BASE está 3,75 filas a la izquierda de OUTPUT
const TRAINED_DX = -1.95; // TRAINED está casi a mitad de camino
const HALF_W = 0.55; // medio ancho de una celda
const HALF_H = 0.33; // medio alto de una celda
// Cada celda se lee con varias ampliaciones y umbrales: el OCR falla en combinaciones distintas y gana el valor más repetido
const THRESHOLDS = [110, 130, 150];

const newCanvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
};
const wordsOf = (data) => data.words ?? data.blocks?.flatMap((b) => b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words))) ?? [];
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

// Los números del juego son claros sobre fondo oscuro: se pasan a negro sobre blanco con un umbral y se amplían
function binarize(make, src, x, y, w, h, threshold, scale, pad = 30) {
    const small = make(w, h);
    const sctx = small.getContext("2d");
    sctx.drawImage(src, x, y, w, h, 0, 0, w, h);
    const px = sctx.getImageData(0, 0, w, h);
    const d = px.data;
    for (let i = 0; i < d.length; i += 4) {
        const v = Math.max(d[i], d[i + 1], d[i + 2]) > threshold ? 0 : 255;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
    }
    sctx.putImageData(px, 0, 0);
    const out = make(w * scale + 2 * pad, h * scale + 2 * pad);
    const octx = out.getContext("2d");
    octx.fillStyle = "#fff";
    octx.fillRect(0, 0, out.width, out.height);
    octx.imageSmoothingQuality = "high";
    octx.drawImage(small, 0, 0, w, h, pad, pad, w * scale, h * scale);
    return out;
}


// Separa los dígitos de una celda por columnas vacías, para leerlos de uno en uno: el OCR de la línea entera
// pierde a veces un "1" ("31" → "3"). Ignora restos más bajos que los dígitos (destellos, bordes de iconos).
function digitSpans(make, src, x, y, w, h, threshold) {
    const c = make(w, h);
    const ctx = c.getContext("2d");
    ctx.drawImage(src, x, y, w, h, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const top = new Array(w).fill(h);
    const bottom = new Array(w).fill(-1);
    for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
            const k = (j * w + i) * 4;
            if (Math.max(d[k], d[k + 1], d[k + 2]) > threshold) {
                top[i] = Math.min(top[i], j);
                bottom[i] = Math.max(bottom[i], j);
            }
        }
    }
    const runs = [];
    for (let i = 0; i < w; i++) {
        if (bottom[i] < 0) continue;
        const last = runs[runs.length - 1];
        if (last && last.x1 === i - 1) {
            last.x1 = i;
            last.top = Math.min(last.top, top[i]);
            last.bottom = Math.max(last.bottom, bottom[i]);
        } else runs.push({ x0: i, x1: i, top: top[i], bottom: bottom[i] });
    }
    const tallest = Math.max(0, ...runs.map((r) => r.bottom - r.top + 1));
    return runs.filter((r) => r.x1 - r.x0 >= 2 && r.bottom - r.top + 1 >= 0.7 * tallest);
}


// Un 0 tiene un hueco cerrado en el centro y un 1 no. El OCR confunde a veces los dos (sobre todo el 0 hueco de TRAINED)
function hasHole(make, src, x, y, w, h, threshold) {
    const c = make(w, h);
    const ctx = c.getContext("2d");
    ctx.drawImage(src, x, y, w, h, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const ink = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) ink[k] = Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) > threshold ? 1 : 0;
    const seen = new Uint8Array(w * h);
    const stack = [];
    const push = (i, j) => {
        if (i < 0 || j < 0 || i >= w || j >= h) return;
        const k = j * w + i;
        if (ink[k] || seen[k]) return;
        seen[k] = 1;
        stack.push(k);
    };
    for (let i = 0; i < w; i++) [push(i, 0), push(i, h - 1)];
    for (let j = 0; j < h; j++) [push(0, j), push(w - 1, j)];
    while (stack.length) {
        const k = stack.pop();
        const i = k % w;
        const j = (k - i) / w;
        push(i + 1, j);
        push(i - 1, j);
        push(i, j + 1);
        push(i, j - 1);
    }
    let holes = 0;
    for (let k = 0; k < w * h; k++) if (!ink[k] && !seen[k]) holes++;
    return holes >= 6;
}

// Los números de BASE son verdes y el resto blancos: sirve para saber qué columna se ha encontrado
function isGreen(make, src, x, y, w, h, W, H) {
    const [x0, y0] = [Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y))];
    const [cw, ch] = [Math.min(W - x0, Math.ceil(w)), Math.min(H - y0, Math.ceil(h))];
    if (cw < 1 || ch < 1) return false;
    const c = make(cw, ch);
    const ctx = c.getContext("2d");
    ctx.drawImage(src, x0, y0, cw, ch, 0, 0, cw, ch);
    const d = ctx.getImageData(0, 0, cw, ch).data;
    let [r, g, b, n] = [0, 0, 0, 0];
    for (let i = 0; i < d.length; i += 4) {
        if (Math.max(d[i], d[i + 1], d[i + 2]) > 150) {
            r += d[i];
            g += d[i + 1];
            b += d[i + 2];
            n++;
        }
    }
    return n > 0 && g > 1.25 * r && g > 1.25 * b;
}

// Localiza una columna de números alineados (BASE u OUTPUT): números del mismo tamaño, alineados en vertical y a intervalos regulares
function findTable(tokens, H) {
    const cols = [];
    for (const t of [...tokens].sort((a, b) => a.cx - b.cx)) {
        const c = cols.find((k) => Math.abs(k.x - t.cx) <= Math.max(8, 0.4 * t.h));
        if (c) {
            c.items.push(t);
            c.x = c.items.reduce((n, i) => n + i.cx, 0) / c.items.length;
        } else cols.push({ x: t.cx, items: [t] });
    }
    let best = null;
    for (const c of cols) {
        const h = median(c.items.map((i) => i.h));
        const items = c.items.filter((i) => Math.abs(i.h - h) <= 0.3 * h).sort((a, b) => a.cy - b.cy);
        if (items.length < 3) continue;
        const gaps = items.slice(1).map((t, i) => t.cy - items[i].cy).filter((g) => g > 1.4 * h).sort((a, b) => a - b);
        if (!gaps.length) continue;
        let p0 = gaps[0];
        for (let k = 2; p0 > 2.6 * h && k <= 3; k++) p0 = gaps[0] / k; // el hueco más corto puede ser de 2 o 3 filas
        if (p0 < 1.8 * h || p0 > 2.6 * h) continue;
        const pitch = median(gaps.map((g) => g / Math.max(1, Math.round(g / p0))));
        const y0 = items[0].cy;
        const fit = items.map((i) => ({ ...i, k: Math.round((i.cy - y0) / pitch) })).filter((i) => Math.abs(i.cy - y0 - i.k * pitch) <= 0.25 * pitch);
        if (fit.length < 3) continue;
        // BASE (verde, de dos cifras) es la columna que mejor se lee: si hay una, manda sobre las demás
        const green = fit.filter((i) => i.green).length > fit.length / 2;
        const better = !best || (green && !best.green) || (green === best.green && fit.length > best.fit.length);
        if (better) best = { x: c.x, h, pitch, y0, fit, green };
    }
    if (!best) return null;
    const ks = best.fit.map((i) => i.k);
    const [kmin, kmax] = [Math.min(...ks), Math.max(...ks)];
    const hh = HALF_H * best.pitch;
    const candidates = [];
    // La ficha tiene 6 filas: si falta alguna en los extremos, se prueban las posiciones posibles que caben en la imagen
    for (let s = kmax - (ROWS - 1); s <= kmin; s++) {
        const ys = Array.from({ length: ROWS }, (_, r) => best.y0 + (s + r) * best.pitch);
        if (ys[0] - hh >= 0 && ys[ROWS - 1] + hh <= H) candidates.push(ys);
    }
    return candidates.length ? { ...best, candidates, xOut: best.green ? best.x - BASE_DX * best.pitch : best.x } : null;
}

const vote = (list, empty = "") => {
    const count = new Map();
    list.map((v) => v || empty).filter(Boolean).forEach((v) => count.set(v, (count.get(v) ?? 0) + 1));
    return [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
};

/**
 * src: ImageBitmap, <img> o <canvas> con la captura.
 * Devuelve { iv, trained, out }: 6 textos cada uno, en el orden PS, Ataque, Defensa, At. esp., Def. esp., Velocidad.
 * El nivel no se lee (el cartel dorado de la cabecera no es fiable con OCR): se escribe a mano.
 * Lanza Error("table") si no encuentra la ficha de estadísticas.
 */
export async function scanStats(src, { onStep = () => {}, make = newCanvas, createWorker, workerOptions } = {}) {
    const W = src.naturalWidth ?? src.width;
    const H = src.naturalHeight ?? src.height;
    onStep("load");
    const create = createWorker ?? (await import("tesseract.js")).createWorker;
    const worker = await create("eng", 1, workerOptions);
    const ocr = async (canvas, mode, whitelist = "") => {
        await worker.setParameters({ tessedit_pageseg_mode: mode, tessedit_char_whitelist: whitelist });
        return (await worker.recognize(canvas, {}, { text: true, blocks: true })).data;
    };
    try {
        // 1) Imagen completa: sirve de ancla para encontrar una columna de la ficha y su separación entre filas
        onStep("find");
        const s1 = W > 1800 ? 1 : 2;
        // Varios umbrales: los números pequeños (OUTPUT de una cifra) y los verdes (BASE) se leen mejor con valores distintos
        const tokens = [];
        for (const th of [110, 130, 150]) {
            const data = await ocr(binarize(make, src, 0, 0, W, H, th, s1, 0), "11");
            for (const w of wordsOf(data)) {
                if (!/^\d{1,3}$/.test(w.text.trim()) || w.confidence <= 30) continue;
                const tok = { cx: (w.bbox.x0 + w.bbox.x1) / 2 / s1, cy: (w.bbox.y0 + w.bbox.y1) / 2 / s1, h: (w.bbox.y1 - w.bbox.y0) / s1, conf: w.confidence };
                tok.green = isGreen(make, src, w.bbox.x0 / s1, w.bbox.y0 / s1, (w.bbox.x1 - w.bbox.x0) / s1, tok.h, W, H);
                const twin = tokens.find((o) => Math.abs(o.cx - tok.cx) < 6 && Math.abs(o.cy - tok.cy) < 6);
                if (!twin) tokens.push(tok);
                else if (tok.conf > twin.conf) Object.assign(twin, tok);
            }
        }
        const table = findTable(tokens, H);
        if (!table) throw new Error("table");

        // 2) Celda a celda: BASE, TRAINED y OUTPUT con varios umbrales; gana el valor más repetido
        onStep("read");
        const { pitch, h } = table;
        const scales = [...new Set([40, 60].map((n) => Math.min(6, Math.max(1, Math.round(n / h)))))];
        const cell = async (cx, cy, { thresholds = THRESHOLDS, empty = "" } = {}) => {
            const w = Math.round(2 * HALF_W * pitch);
            const ch = Math.round(2 * HALF_H * pitch);
            const x = Math.min(W - w, Math.max(0, Math.round(cx - w / 2)));
            const y = Math.min(H - ch, Math.max(0, Math.round(cy - ch / 2)));
            const reads = [];
            for (const scale of scales) {
                for (const th of thresholds) reads.push((await ocr(binarize(make, src, x, y, w, ch, th, scale), "7", "0123456789")).text.trim());
            }
            const result = vote(reads, empty);
            // El OCR pierde a veces un "1" ("31" → "3"). Si la celda tiene dos dígitos y se leyó uno,
            // se busca cuál de los dos es el leído y el otro se da por "1".
            const spans = digitSpans(make, src, x, y, w, ch, 130);
            if (spans.length === 1 && result === "1") {
                const sx = Math.max(0, spans[0].x0 - 2);
                const sw = Math.min(w, spans[0].x1 + 3) - sx;
                if ([110, 130].some((th) => hasHole(make, src, x + sx, y, sw, ch, th))) return "0";
            }
            if (spans.length === 2 && result.length === 1) {
                const lone = async (sp) => {
                    const sx = Math.max(0, sp.x0 - 3);
                    const sw = Math.min(w, sp.x1 + 4) - sx;
                    const alone = [];
                    for (const sc of [3, 4]) for (const th of [110, 150]) alone.push((await ocr(binarize(make, src, x + sx, y, sw, ch, th, sc, 40), "10", "0123456789")).text.trim());
                    return vote(alone);
                };
                if ((await lone(spans[0])) === result) return result + "1";
                if ((await lone(spans[1])) === result) return "1" + result;
            }
            return result;

        };
        const colX = { base: table.xOut + BASE_DX * pitch, trained: table.xOut + TRAINED_DX * pitch, out: table.xOut };
        let rows = table.candidates[0];
        if (table.candidates.length > 1) {
            // Sin pistas suficientes: gana la posición en la que más filas tienen un IV legible
            let top = -1;
            for (const ys of table.candidates) {
                let n = 0;
                for (const y of ys) if (await cell(colX.base, y, { thresholds: [130] })) n++;
                if (n > top) [top, rows] = [n, ys];
            }
        }
        const result = { iv: [], trained: [], out: [] };
        for (const y of rows) {
            const iv = await cell(colX.base, y);
            result.iv.push(iv !== "" && Number(iv) <= MAX_IV ? iv : "");
            result.trained.push(await cell(colX.trained, y, { empty: "0" })); // un 0 hueco a veces se lee como vacío
            result.out.push(await cell(colX.out, y));
        }

        return result;
    } finally {
        await worker.terminate();
    }
}