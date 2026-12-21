// Prerender SSG: escribe un index.html por ruta canónica, 404.html, sitemap.xml y robots.txt.
// Uso: node scripts/prerender.mjs (después de `vite build` y `vite build --ssr`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const templatePath = path.join(dist, "index.html");
const template = fs.readFileSync(templatePath, "utf8");
const ssrEntry = path.join(root, "dist-ssr", "entry-server.js");

const { render, listRoutes, sitemap, robots } = await import(pathToFileURL(ssrEntry).href);

const escapeAttr = (value) => String(value ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function buildPage({ html, head, meta }) {
    let page = template.replace(/<html lang="[^"]*">/i, `<html lang="${escapeAttr(meta.lang)}">`);
    // La plantilla no trae título/description fijos, pero si los tuviera se sustituyen.
    page = page.replace(/<title>[\s\S]*?<\/title>\s*/i, "");
    page = page.replace(/<meta\s+name="description"[^>]*>\s*/i, "");

    if (page.includes("<!--seo-head-->")) {
        page = page.replace("<!--seo-head-->", () => head);
    } else {
        page = page.replace("</head>", () => `  ${head}\n</head>`);
    }

    if (page.includes("<!--app-html-->")) {
        page = page.replace("<!--app-html-->", () => html);
    } else if (/<div id="root">\s*<\/div>/.test(page)) {
        page = page.replace(/<div id="root">\s*<\/div>/, () => `<div id="root">${html}</div>`);
    } else {
        throw new Error("No se encontró el marcador de #root en dist/index.html");
    }

    return page;
}

const routes = listRoutes();
let homePage = null;

for (const route of routes) {
    const result = render(route.path);
    const page = buildPage(result);
    if (route.path === "/") {
        homePage = page;
        continue;
    }
    const rel = route.path.replace(/^\/+/, "");
    const out = path.join(dist, rel, "index.html");
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, page, "utf8");
}

if (!homePage) throw new Error("No se generó la ruta raíz /");
fs.writeFileSync(templatePath, homePage, "utf8");

fs.writeFileSync(path.join(dist, "404.html"), buildPage(render("/404")), "utf8");
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap(), "utf8");
fs.writeFileSync(path.join(dist, "robots.txt"), robots(), "utf8");

try {
    fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true });
} catch {
    // si Windows mantiene algún handle abierto, se limpia en el siguiente build
}

console.log(
    `Prerender OK: ${routes.length} rutas + 404.html + sitemap.xml (${routes.length} URLs) + robots.txt`,
);
