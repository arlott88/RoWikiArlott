# CREACIÓN DE UNA WIKI COMPLETA PARA UN JUEGO DE ROBLOX

## 1. OBJETIVO PRINCIPAL

Analiza el archivo `.rbxl` proporcionado, identifica de qué trata realmente el juego y crea una wiki completa centrada en su contenido principal.

La wiki debe documentar los elementos más importantes del juego. Por ejemplo:

- Si el juego trata de criaturas, crea una enciclopedia de criaturas.
- Si trata de plantas, crea un catálogo de plantas.
- Si trata de mascotas, crea una wiki de mascotas.
- Si trata de frutas, crea un catálogo de frutas.
- Si trata de personajes, crea una enciclopedia de personajes.
- Si trata de armas, vehículos, objetos u otros elementos, organiza la wiki alrededor de ellos.

No asumas que todos los juegos necesitan las mismas secciones. Primero identifica el contenido real y después diseña la wiki según lo que encuentres.

El objetivo no es crear una web genérica del juego, sino una wiki útil que documente su contenido principal con información organizada, buscable y detallada.

## 2. ARCHIVOS DE REFERENCIA

Dispones de los siguientes archivos:

- `REFERENCIA.md`: documento con las instrucciones y la arquitectura que debes seguir.
- `App.css`: estilos globales existentes del proyecto.
- `.rbxl`: archivo del juego que contiene scripts y código.

### Reglas

**REFERENCIA.md**
- Léelo y sigue sus indicaciones.
- No lo crees, reemplaces ni modifiques.
- No inventes contenido que supuestamente aparece en él.
- Si no está disponible, continúa con el trabajo que puedas realizar y señala qué decisiones quedan pendientes de esa referencia.

**App.css**
- Inspecciona sus estilos antes de desarrollar.
- Reutiliza las variables, clases, colores, fuentes y componentes existentes.
- No lo modifiques.

**Archivo .rbxl**
- Analiza los scripts y módulos disponibles.
- Extrae los datos que permitan identificar los elementos del juego.
- No presupongas que contiene modelos, imágenes o texturas.
- No inventes información visual que no esté presente en los archivos.

## 3. ANÁLISIS OBLIGATORIO ANTES DE PROGRAMAR

Antes de crear archivos, analiza el contenido del juego y determina:

1. De qué trata el juego.
2. Cuál es su contenido principal.
3. Qué categorías de elementos existen.
4. Cuántos elementos se pueden identificar.
5. Qué información tiene cada elemento.
6. Qué estadísticas, características y propiedades utiliza.
7. Qué relaciones existen entre los elementos.
8. Cómo se consiguen o desbloquean.
9. Qué sistemas secundarios son relevantes para comprender el contenido principal.
10. Qué información no está disponible o no se puede verificar.

Después presenta un resumen del análisis y el plan de desarrollo.

No empieces a programar hasta haber identificado qué debe contener la wiki.

## 4. CONTENIDO DE LA WIKI

La wiki debe centrarse en el catálogo principal del juego.

Por ejemplo, si el juego tiene criaturas:

- Nombre.
- Imagen, si existe una fuente disponible.
- Rareza.
- Tipo.
- Estadísticas.
- Habilidades.
- Movimientos.
- Características especiales.
- Ubicación o método de obtención.
- Requisitos de fabricación o evolución, si existen.
- Otras propiedades relevantes.

Si el juego tiene plantas, utiliza información como:

- Nombre.
- Rareza.
- Tipo.
- Precio.
- Tiempo de crecimiento.
- Producción.
- Características.
- Requisitos de obtención.

Si tiene personajes, utiliza información como:

- Nombre.
- Rareza.
- Clase.
- Estadísticas.
- Habilidades.
- Capacidades.
- Métodos de desbloqueo.

Adapta los campos a la categoría real del juego. No utilices estructuras de datos de criaturas para documentar plantas, vehículos u otros elementos.

### Contenido secundario

Incluye información complementaria cuando ayude a comprender el catálogo principal.

Por ejemplo:

- Habilidades.
- Movimientos.
- Tipos.
- Objetos relacionados.
- Zonas.
- Huevos.
- Fabricación.
- Evoluciones.
- Requisitos de obtención.

Estos contenidos deben estar relacionados entre sí mediante enlaces o referencias cuando corresponda.

No conviertas sistemas secundarios en secciones principales si no aportan valor a la wiki.

## 5. FUNCIONALIDADES

Implementa las funciones que realmente tengan sentido para el contenido encontrado.

Cuando corresponda, incluye:

- Buscador por nombre.
- Filtros por categoría.
- Filtros por rareza o tipo.
- Ordenamiento por estadísticas.
- Tablas con información organizada.
- Tarjetas individuales.
- Fichas detalladas.
- Comparación de elementos.
- Enlaces entre elementos relacionados.
- Explicación de fórmulas y estadísticas.
- Información sobre métodos de obtención.

No añadas calculadoras independientes, herramientas innecesarias ni funciones que no estén justificadas por el contenido del juego.

## 6. PRECISIÓN DE LOS DATOS

La información debe proceder de los scripts y fuentes disponibles.

Reglas obligatorias:

- No inventes elementos.
- No inventes estadísticas.
- No inventes probabilidades.
- No inventes rarezas.
- No inventes métodos de obtención.
- No inventes relaciones entre elementos.
- No presentes estimaciones como datos oficiales.
- No rellenes campos desconocidos con valores ficticios.
- Conserva los nombres originales cuando corresponda.
- Identifica los datos que no se pudieron verificar.

Si encuentras información incompleta, conserva lo que sí está confirmado y señala lo que falta.

## 7. ESTRUCTURA DEL PROYECTO

Crea los archivos dentro de una carpeta independiente para cada juego.

Utiliza esta estructura como referencia:

```text
src/games/nombre-del-juego/
├── assets/
├── components/
├── data/
├── i18n/
│   ├── es.json
│   └── en.json
├── styles/
│   └── nombre-del-juego.css
├── utils/
└── NombreApp.jsx
```

### Responsabilidad de cada carpeta

**assets/**
- Imágenes y recursos propios del juego, únicamente cuando estén disponibles.

**components/**
- Componentes reutilizables de la wiki.
- Tarjetas.
- Tablas.
- Filtros.
- Buscadores.
- Fichas detalladas.
- Elementos visuales específicos.

**data/**
- Catálogos completos.
- Estadísticas.
- Categorías.
- Habilidades.
- Tipos.
- Movimientos.
- Información complementaria.

Utiliza JSON o JavaScript según convenga.

**i18n/**
- `es.json`: traducciones al español.
- `en.json`: traducciones al inglés.

**styles/**
- Estilos exclusivos del juego.
- Archivo CSS con un prefijo propio.

**utils/**
- Funciones auxiliares.
- Filtros.
- Ordenamiento.
- Cálculos.
- Transformación de datos.

**NombreApp.jsx**
- Componente principal del juego.
- Integra los componentes, datos, traducciones, estilos y vistas.
- No concentres toda la implementación en este archivo.

Adapta la estructura a las necesidades reales. No crees archivos vacíos ni archivos innecesarios.

## 8. DISEÑO VISUAL Y CSS

Sigue el diseño de `REFERENCIA.md` y reutiliza los estilos de `App.css`.

La interfaz debe mantener la identidad visual del proyecto.

Variables existentes de referencia:

```css
--fondo: #0b0a0c;
--panel: #17151a;
--panel2: #211e26;
--oro: #d6b45a;
--blanco: #f3eee2;
--tenue: #a8a29a;
```

Fuentes:

```css
var(--marca)
var(--texto)
```

Clases compartidas existentes:

```text
rh-main
rh-panel
rh-head
rh-cols
rh-col
rh-row
rh-input
rh-label
rh-chip
rh-stats
rh-stats-row
rh-scroll
rh-table
rh-badge
rh-gold-box
rh-gold-pill
rh-meta
```

### Reglas de CSS

- Reutiliza las clases existentes cuando corresponda.
- No modifiques `App.css`.
- No redefinas las variables globales.
- No alteres `html`, `body` ni `*`.
- No sobrescribas las clases `rh-*`.
- Utiliza un prefijo exclusivo para los estilos del juego.
- Evita conflictos con otros juegos.
- Mantén una interfaz coherente, ordenada y responsive.
- Conserva los colores y la identidad visual existentes.

## 9. INTEGRACIÓN CON EL PROYECTO

La wiki debe integrarse en la aplicación existente.

No crees una aplicación paralela, un Sidebar independiente ni un sistema de navegación alternativo.

### A. gamesList.js

Agrega el nuevo juego al array `GAMES`, conservando los juegos existentes.

Ejemplo:

```js
export const GAMES = [
    {
        id: "ride",
        name: "Ride and Hatch",
        tag: "Calculadora + Wiki",
        accent: "#d6b45a",
    },
    // Agregar el nuevo juego sin eliminar los anteriores.
];
```

Utiliza el identificador, nombre, etiqueta y color correspondientes al juego real.

### B. src/i18n.jsx

Agrega las traducciones del nuevo juego dentro de `SHARED`, tanto en español como en inglés.

Ejemplo:

```js
const SHARED = {
    es: {
        "game.nuevo-juego.name": "Nombre del Juego",
        "game.nuevo-juego.tag": "Wiki",
    },
    en: {
        "game.nuevo-juego.name": "Game Name",
        "game.nuevo-juego.tag": "Wiki",
    }
};
```

Este ejemplo es orientativo: conserva todas las claves y funcionalidades que ya existen.

No reemplaces `SHARED`.

No modifiques:

- `LanguageProvider`.
- `useT`.
- `LanguageSelector`.
- El funcionamiento general del sistema de idiomas.

### C. App.jsx

- Importa el nuevo componente principal.
- Registra el juego en el sistema de navegación existente.
- Sigue el mismo patrón que utilizan los demás juegos.
- Conserva las rutas y funcionalidades actuales.
- No dupliques la navegación.

## 10. SISTEMA DE IDIOMAS

La wiki debe estar disponible en español e inglés.

Utiliza:

```text
i18n/es.json
i18n/en.json
```

Reglas:

- Todas las etiquetas de interfaz deben traducirse.
- Los nombres originales de los elementos del juego deben conservarse cuando sean nombres propios.
- No dupliques traducciones innecesariamente.
- Utiliza el sistema `useT` existente.
- Mantén las claves organizadas.
- Ambos idiomas deben tener las mismas claves funcionales.

## 11. ENTREGA COMPLETA DE LOS ARCHIVOS

No trabajes archivo por archivo ni esperes a que escriba «siguiente».

Después de analizar el juego, desarrolla y entrega todos los archivos necesarios en una sola entrega, incluyendo:

- `.jsx`: componentes y vistas.
- `.js`: datos, funciones auxiliares y lógica.
- `.json`: únicamente si es necesario para organizar los datos o las traducciones.
- `.css`: únicamente si se necesitan estilos propios para la wiki.

Incluye también las modificaciones necesarias para integrar el juego en los archivos existentes:

- `gamesList.js`.
- `src/i18n.jsx`.
- `App.jsx`.

### Reglas de entrega

1. Proporciona la ruta exacta de cada archivo.
2. Entrega el código completo de cada archivo.
3. No omitas archivos necesarios para el funcionamiento.
4. No dividas la entrega esperando que solicite el siguiente archivo.
5. No crees archivos innecesarios.
6. No modifiques `REFERENCIA.md` ni `App.css`.
7. Conserva el código existente que no necesite modificaciones.
8. Si la respuesta supera el límite de un mensaje, continúa automáticamente en partes consecutivas.

## 12. RESULTADO FINAL OBLIGATORIO

El resultado final debe ser **el conjunto completo de archivos de código de la wiki**, listos para incorporarse al proyecto.

No quiero como resultado final:

- Informes del análisis.
- Resúmenes del juego.
- Documentación explicativa.
- Listas de funcionalidades.
- Planes de desarrollo.
- Anuncios de archivos pendientes.
- Instrucciones para solicitar el siguiente archivo.

La prioridad es entregar los archivos `.jsx`, `.js` y `.css` que sean necesarios, junto con los `.json` cuando correspondan.

Cada archivo debe tener su ruta y su contenido completo.

Si algún dato no se puede verificar, no lo inventes: simplemente utiliza la información disponible en el código.

**No consideres terminada la tarea hasta haber entregado todos los archivos necesarios y sus modificaciones de integración.**

### 13. UBICACIÓN FINAL DE LOS ARCHIVOS

Después de entregar todos los archivos y sus códigos completos, incluye obligatoriamente una sección final titulada **«UBICACIÓN DE LOS ARCHIVOS»**.

En esa sección debes indicar de forma clara y ordenada:

- La ruta exacta donde debe colocarse cada archivo.
- La carpeta a la que pertenece.
- Si el archivo es nuevo o si reemplaza uno existente.
- Qué archivos deben modificarse y cuáles deben conservarse sin cambios.

Organiza las ubicaciones siguiendo la estructura real del proyecto, respetando las carpetas existentes (`components`, `data`, `styles`, `i18n`, `utils` u otras que correspondan).

Esta sección debe aparecer **después del último bloque de código**, como cierre de toda la entrega.

No omitas esta indicación: necesito tanto el código completo de todos los archivos como saber exactamente dónde colocar cada uno.

### REGLA OBLIGATORIA: FORMATO Y ORGANIZACIÓN DE LOS DATOS

Todos los archivos que almacenen información del juego deben utilizar exclusivamente la extensión `.js`.

- Los datos del juego deben organizarse dentro de `data/` mediante archivos `.js`.
- Cada archivo debe representar una categoría de información relevante para el juego analizado.
- Los nombres y la cantidad de archivos deben adaptarse al contenido real del juego.
- Utiliza `export` o `export default` para exportar los datos y poder importarlos desde los componentes y funciones correspondientes.
- No crees archivos `.json` para almacenar datos del juego, independientemente de su categoría o estructura.

**Única excepción: internacionalización (`i18n/`).**

Los archivos `.json` únicamente están permitidos para organizar traducciones dentro de `i18n/`, cuando sean necesarios.

Esta regla se aplica a cualquier juego, independientemente de su género, mecánicas o tipo de información.

No crees estructuras de datos de ejemplo ni categorías que no correspondan al juego analizado.

### REGLA OBLIGATORIA: FORMATO, ORDEN Y LEGIBILIDAD DEL CÓDIGO

Todos los archivos deben entregarse con código correctamente formateado, organizado y fácil de leer.

1. **Nunca entregues código en una sola línea.** Utiliza saltos de línea y sangrías apropiadas.
2. Organiza el código por bloques lógicos, separando importaciones, constantes, datos, funciones, componentes y exportaciones.
3. Utiliza una indentación consistente en todos los archivos.
4. Separa las propiedades, objetos, arreglos y elementos JSX en varias líneas cuando mejore su legibilidad.
5. Evita líneas excesivamente largas y estructuras difíciles de mantener.
6. Agrupa los datos relacionados y utiliza nombres descriptivos para variables, funciones y componentes.
7. Evita tanto el código comprimido como la fragmentación excesiva en demasiadas líneas innecesarias.
8. Mantén un formato consistente entre todos los archivos del proyecto.
9. Entrega cada archivo con su código completo, respetando su estructura y formato original cuando corresponda.
10. Antes de entregar, revisa que el código esté ordenado, tenga una estructura coherente y pueda copiarse directamente al proyecto.

**Objetivo:** que todos los archivos sean legibles y mantenibles, sin código minificado, comprimido en una sola línea ni desordenado.