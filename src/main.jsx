import React from "react";
import { createRoot } from "react-dom/client";
import { LanguageProvider } from "./i18n.jsx";

import "./App.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
    <LanguageProvider>
        <App />
    </LanguageProvider>
);