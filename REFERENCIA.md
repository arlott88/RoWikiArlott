# RoWikiArlott: referencia para un juego nuevo

React + Vite. `(juego)` = id y carpeta en minúsculas. `(Juego)` = nombre del componente.

## Estructura
    src/(juego)/
      (Juego)App.jsx     entrada y secciones
      components/        un .jsx por sección
      data/gameData.js   información del juego
      utils/             cálculos y formato
      styles/(juego).css solo estilos propios
      i18n/es.json, en.json

## Diseño (App.css ya está cargado, no lo cambies)
- Colores: --fondo #0b0a0c, --panel #17151a, --panel2 #211e26, --oro #d6b45a, --blanco #f3eee2, --tenue #a8a29a
- Fuentes: var(--marca) Gochi Hand en títulos; var(--texto) Outfit en lo demás
- Bordes: paneles 18px, inputs y cajas 12px, pastillas 99px
- Espacios: 12px entre paneles, 18px 20px dentro
- Clases: rh-main, rh-panel, rh-head, rh-cols, rh-col, rh-row, rh-input, rh-label, rh-chip, rh-stats, rh-stats-row, rh-scroll, rh-table, rh-badge (color en --c), rh-gold-box, rh-gold-pill, rh-meta
- CSS nuevo: clases con prefijo (juego)-, sin variables nuevas en :root

## Componente modelo
```jsx
import { useT } from "../../i18n.jsx";
import "../styles/(juego).css";

export default function Seccion() {
    const t = useT("(juego)");
    return (
        <div className="rh-main">
            <section className="rh-panel">
                <div className="rh-head"><h2>{t("seccion.title")}</h2></div>
                <dl className="rh-stats rh-stats-row">
                    <div className="rh-gold-box">
                        <dt>{t("seccion.label")}</dt>
                        <dd>valor de gameData.js</dd>
                    </div>
                </dl>
            </section>
        </div>
    );
}
```

## Textos
- Mismas claves en es.json y en.json. Ningún texto visible fijo en los .jsx.
- Nombres de datos: t(`pet.${pet.id}`, { fallback: pet.name })
- src/i18n.jsx ya existe: no lo cambies.

## Mascota
Se adjunta Mascota.jsx. Cópialo en components/, usa useT("(juego)"), añade la clave mascot.toggle y llámalo así: `<Mascota texto={t("seccion.mascot")} />`.

## Integración
En data/gamesList.js (el Sidebar lo recorre solo):
```js
{ id: "(juego)", name: "(Nombre)", tag: "(Descripción)", accent: "#d6b45a" },
```
En App.jsx:
```jsx
import (Juego)App from "./(juego)/(Juego)App.jsx";
{activeGame === "(juego)" && <(Juego)App />}
```

## Reglas
No inventes datos: si falta algo, pregunta. Primero lista los archivos; luego entrega uno por mensaje, completo y con su ruta.