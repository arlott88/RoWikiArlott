from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

ENTRADA = Path("src/games/eleon/entrada")
SALIDA = Path("src/games/eleon/assets")
SALIDA.mkdir(parents=True, exist_ok=True)

# Color de fondo magenta puro (#FF00FF)
BG_MAGENTA = np.array([255, 0, 255], dtype=np.int16)

# Tolerancias y control de huecos cerrados
TOL_EXTERIOR = 70          # Limpia el fondo magenta exterior
TOL_HUECO_BG = 60          # Detecta huecos cerrados magenta (ej. entre cola y cuerpo)
MAX_AREA_HUECO = -1        # -1 = sin limite de area; 0 = desactivado
FACTOR_HALO = 1.25         # Amplia el corte de halo magenta
DESCONTAMINAR_BORDE = True # Quita el filo morado/magenta del contorno sin borrar el sprite
DOMINANCIA_MAG = 35        # Que tan "morado/magenta" debe ser un pixel para limpiarse
GROSOR_BORDE_PX = 2        # Radio en pixeles pegados a transparencia para limpiar filo
MIN_BYTES = 1024
MAX_LADO = 1000
CALIDAD_WEBP = 90


def flood_exterior_magenta(rgb: np.ndarray, tol: int) -> np.ndarray:
    h, w, _ = rgb.shape
    diff = np.linalg.norm(rgb.astype(np.int16) - BG_MAGENTA, axis=2)
    mask_bg = diff <= tol

    visitado = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if mask_bg[0, x]:
            visitado[0, x] = True
            q.append((0, x))
        if mask_bg[h - 1, x]:
            visitado[h - 1, x] = True
            q.append((h - 1, x))

    for y in range(h):
        if mask_bg[y, 0]:
            visitado[y, 0] = True
            q.append((y, 0))
        if mask_bg[y, w - 1]:
            visitado[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        y, x = q.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visitado[ny, nx] and mask_bg[ny, nx]:
                visitado[ny, nx] = True
                q.append((ny, nx))

    return visitado


def dilatar_bool(mask: np.ndarray, radio: int) -> np.ndarray:
    if radio <= 0:
        return mask.copy()
    im = Image.fromarray(mask.astype(np.uint8) * 255, mode="L")
    k = radio * 2 + 1
    # MaxFilter aproxima dilatacion cuadrada sin dependencias extra
    from PIL import ImageFilter
    dil = im.filter(ImageFilter.MaxFilter(size=k))
    return np.array(dil) > 0


def limpiar_sprite_magenta(rgba: np.ndarray) -> np.ndarray:
    rgb = rgba[:, :, :3].astype(np.int16)
    alpha = rgba[:, :, 3].copy()
    h, w = alpha.shape

    exterior = flood_exterior_magenta(rgb.astype(np.uint8), TOL_EXTERIOR)
    alpha[exterior] = 0

    diff_bg = np.linalg.norm(rgb - BG_MAGENTA, axis=2)

    if MAX_AREA_HUECO != 0:
        candidato = (~exterior) & (diff_bg <= TOL_HUECO_BG) & (alpha > 0)
        visitado = np.zeros((h, w), dtype=bool)

        for y in range(1, h - 1):
            for x in range(1, w - 1):
                if not candidato[y, x] or visitado[y, x]:
                    continue

                comp = []
                q = deque([(y, x)])
                visitado[y, x] = True
                toca_borde = False

                while q:
                    cy, cx = q.popleft()
                    comp.append((cy, cx))
                    if cy == 0 or cy == h - 1 or cx == 0 or cx == w - 1:
                        toca_borde = True
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < h and 0 <= nx < w and not visitado[ny, nx] and candidato[ny, nx]:
                            visitado[ny, nx] = True
                            q.append((ny, nx))

                dentro_limite = (MAX_AREA_HUECO < 0) or (len(comp) <= MAX_AREA_HUECO)
                if (not toca_borde) and dentro_limite:
                    for cy, cx in comp:
                        alpha[cy, cx] = 0

    # Corte base de halo magenta
    halo_magenta = diff_bg <= (TOL_EXTERIOR * FACTOR_HALO)
    alpha[halo_magenta] = 0

    # Defringe: limpia solo pixeles magenta/morados pegados al borde transparente
    if DESCONTAMINAR_BORDE:
        r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
        es_magenta = ((r - g) >= DOMINANCIA_MAG) & ((b - g) >= DOMINANCIA_MAG)
        cerca_vacio = dilatar_bool(alpha == 0, GROSOR_BORDE_PX)
        fringe = es_magenta & cerca_vacio & (alpha > 0)
        alpha[fringe] = 0

        # Neutraliza el tinte morado residual en pixeles semitransparentes del borde
        semi = (alpha > 0) & (alpha < 245) & es_magenta
        if np.any(semi):
            verde_ref = np.minimum(r[semi], b[semi])
            rgb[semi, 0] = np.minimum(r[semi], verde_ref + 10)
            rgb[semi, 2] = np.minimum(b[semi], verde_ref + 10)

    out = np.empty_like(rgba)
    out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    out[:, :, 3] = alpha
    return out


def main() -> None:
    if not ENTRADA.exists():
        print(f"ERROR: No existe la carpeta {ENTRADA}")
        return

    extensiones = {".png", ".jpg", ".jpeg", ".webp"}
    archivos = sorted(
        p for p in ENTRADA.iterdir() if p.is_file() and p.suffix.lower() in extensiones
    )
    if not archivos:
        print(f"No hay archivos en {ENTRADA}")
        return

    print(f"Encontrados: {len(archivos)} archivos en {ENTRADA}")
    ok = 0
    fallidos = 0

    for img_path in archivos:
        nombre_base = img_path.stem.split("_", 1)[0].strip() or img_path.stem
        destino = SALIDA / f"{nombre_base}.webp"

        try:
            with Image.open(img_path) as im:
                rgba = np.array(im.convert("RGBA"))
                limpio = limpiar_sprite_magenta(rgba)
                out = Image.fromarray(limpio, "RGBA")
                out.thumbnail((MAX_LADO, MAX_LADO), Image.Resampling.LANCZOS)
                out.save(destino, format="WEBP", quality=CALIDAD_WEBP, method=6)

            if destino.exists() and destino.stat().st_size >= MIN_BYTES:
                ok += 1
                print(f"OK: {img_path.name} -> {destino.name}")
            else:
                destino.unlink(missing_ok=True)
                fallidos += 1
                print(f"FALLO (archivo vacio): {img_path.name}")
        except Exception as exc:
            destino.unlink(missing_ok=True)
            fallidos += 1
            print(f"FALLO ({exc}): {img_path.name}")

    print(f"Resumen -> Encontrados: {len(archivos)} | OK: {ok} | Fallidos: {fallidos}")


if __name__ == "__main__":
    main()


# python .\limpiar_sprites.py