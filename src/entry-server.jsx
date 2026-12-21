// Entrada SSR: renderiza la app completa a HTML para cada ruta (SSG en build)
// y expone metadatos, sitemap y robots para scripts/prerender.mjs.
import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import { RouterProvider } from "./router.jsx";
import { LanguageProvider } from "./i18n.jsx";
import { allCanonicalRoutes, matchRoute, pathForRoute } from "./routes.js";
import { buildMeta, renderHeadHtml, renderSitemapXml, renderRobotsTxt } from "./seo.js";

export function render(url) {
    const route = matchRoute(url);
    const meta = buildMeta(route);
    const html = renderToString(
        <RouterProvider initialPath={route.path}>
            <LanguageProvider initialLang={route.lang}>
                <App />
            </LanguageProvider>
        </RouterProvider>,
    );
    return { html, meta, head: renderHeadHtml(meta), lang: meta.lang, route };
}

export function listRoutes() {
    return allCanonicalRoutes().map((route) => ({
        path: pathForRoute(route, route.lang),
        meta: buildMeta(route),
    }));
}

export function sitemap() {
    return renderSitemapXml();
}

export function robots() {
    return renderRobotsTxt();
}
