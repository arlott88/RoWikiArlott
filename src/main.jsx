import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { matchRoute } from "./routes.js";
import { RouterProvider } from "./router.jsx";
import { LanguageProvider } from "./i18n.jsx";
import App from "./App.jsx";

import "./App.css";
import "./seo.css";

const container = document.getElementById("root");
const tree = (
    <RouterProvider>
        <LanguageProvider>
            <App />
        </LanguageProvider>
    </RouterProvider>
);

// 404.html se prerenderiza una sola vez (en español). Si la URL desconocida es
// de otra ruta (p. ej. /en/...), se renderiza desde cero para evitar mismatch.
const canHydrate = container.hasChildNodes() && matchRoute(window.location.pathname).kind !== "not-found";

if (canHydrate) {
    hydrateRoot(container, tree);
} else {
    createRoot(container).render(tree);
}
