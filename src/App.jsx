import { useState } from "react";
import EggCalculator from "./components/EggCalculator.jsx";
import PetWiki from "./components/PetWiki.jsx";
import { THEME } from "./data/gameData.js";
import { themeToCssVars } from "./utils/formatters.js";
import "./styles/EggCalculator.css";

const TABS = [
  { id: "calc", label: "Calculadora de huevos" },
  { id: "wiki", label: "Wiki de pets" },
];

export default function App() {
  const [tab, setTab] = useState("calc");
  return (
      <div className="rh-app" style={themeToCssVars(THEME)}>
        <header className="rh-bar">
          <div className="rh-wrap rh-nav">
            <span className="rh-logo">RIDE & HATCH<b>.</b></span>
            <nav className="rh-tabs" aria-label="Secciones">
              {TABS.map((t) => (
                  <button key={t.id} className={`rh-tab ${tab === t.id ? "on" : ""}`}
                          aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>
                    {t.label}
                  </button>
              ))}
            </nav>
          </div>
        </header>
        <main className="rh-wrap">
          {tab === "calc" ? <EggCalculator /> : <PetWiki />}
        </main>
        <footer className="rh-foot">Datos extraídos del archivo del juego · calculadora no oficial</footer>
      </div>
  );
}