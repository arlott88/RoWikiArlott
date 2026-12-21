import React from "react";
import dex from "../games/animon/data/anidex.js";
import abilities from "../games/animon/data/abilities.js";
import { PETS, ALL_EGGS } from "../games/ride-and-hatch/data/petsData.js";
import { Link, useLang } from "../router.jsx";
import { animonPath, ridePath } from "../routes.js";

const COPY = {
    es: {
        kicker: "Wikis y calculadoras · Juegos de Roblox",
        h1: "RoWikiArlott: wikis y calculadoras para juegos de Roblox",
        intro: "Datos verificados, calculadoras y guías para progresar más rápido en Animon y Ride and Hatch. Elige un juego o entra directo a la herramienta que necesitas.",
        stats: [
            [dex.length, "fichas de Animon"],
            [Object.keys(abilities).length, "habilidades"],
            [Object.keys(PETS).length, "mascotas de Ride and Hatch"],
            [ALL_EGGS.length, "huevos documentados"],
        ],
        ride: {
            name: "Ride and Hatch",
            desc: "Calculadora de huevos con probabilidades ajustadas por Suerte y Rebirth, wiki completa de mascotas, mutaciones, comparador de ingresos y requisitos de cada Rebirth.",
            cta: "Abrir la wiki de pets →",
            links: [
                ["wiki", "Wiki de Pets"],
                ["eggs", "Calculadora de huevos"],
                ["mutations", "Mutaciones"],
                ["compare", "Comparador"],
                ["rebirths", "Rebirths"],
            ],
        },
        animon: {
            name: "Animon",
            desc: "Anidex completo con 185 fichas, habilidades, tabla de tipos, jefes de raid, crianza por IV, naturaleza, comparador de builds, EVs y tier list.",
            cta: "Explorar el Anidex →",
            links: [
                ["dex", "Anidex"],
                ["abilities", "Habilidades"],
                ["types", "Tipos"],
                ["raids", "Jefes de Raid"],
                ["breed", "Crianza"],
                ["nature", "Naturaleza"],
                ["versus", "Comparador"],
                ["EVs", "EVs"],
                ["tierlist", "Tier List"],
            ],
        },
    },
    en: {
        kicker: "Wikis and calculators · Roblox games",
        h1: "RoWikiArlott: wikis and calculators for Roblox games",
        intro: "Verified data, calculators and guides to progress faster in Animon and Ride and Hatch. Pick a game or jump straight into the tool you need.",
        stats: [
            [dex.length, "Animon entries"],
            [Object.keys(abilities).length, "abilities"],
            [Object.keys(PETS).length, "Ride and Hatch pets"],
            [ALL_EGGS.length, "documented eggs"],
        ],
        ride: {
            name: "Ride and Hatch",
            desc: "Egg calculator with odds adjusted by Luck and Rebirth, a complete pet wiki, mutations, income comparator and the requirements for every Rebirth.",
            cta: "Open the pet wiki →",
            links: [
                ["wiki", "Pet Wiki"],
                ["eggs", "Egg Calculator"],
                ["mutations", "Mutations"],
                ["compare", "Comparator"],
                ["rebirths", "Rebirths"],
            ],
        },
        animon: {
            name: "Animon",
            desc: "Complete 185-entry Anidex, abilities, type chart, raid bosses, IV breeding, nature calculator, build comparator, EVs and tier list.",
            cta: "Browse the Anidex →",
            links: [
                ["dex", "Anidex"],
                ["abilities", "Abilities"],
                ["types", "Types"],
                ["raids", "Raid Bosses"],
                ["breed", "Breeding"],
                ["nature", "Nature"],
                ["versus", "Compare builds"],
                ["EVs", "EVs"],
                ["tierlist", "Tier List"],
            ],
        },
    },
};

export default function HomePage() {
    const lang = useLang();
    const c = COPY[lang] ?? COPY.es;

    return (
        <section className="rh-wrap rw-home" aria-labelledby="rw-home-title">
            <header className="rw-home-hero">
                <p className="rw-home-kicker">{c.kicker}</p>
                <h1 id="rw-home-title">{c.h1}</h1>
                <p className="rw-home-intro">{c.intro}</p>
                <ul className="rw-home-stats">
                    {c.stats.map(([n, label]) => (
                        <li key={label}><b>{n}</b> {label}</li>
                    ))}
                </ul>
            </header>

            <div className="rw-home-grid">
                <article className="rw-home-game" data-game="ride">
                    <span className="rw-home-game-tag">Ride and Hatch</span>
                    <h2>{c.ride.name}</h2>
                    <p>{c.ride.desc}</p>
                    <div className="rh-chips">
                        {c.ride.links.map(([tab, label]) => (
                            <Link key={tab} className="rh-chip" to={ridePath(lang, tab)}>{label}</Link>
                        ))}
                    </div>
                    <Link className="rh-chip rw-home-cta" to={ridePath(lang, "wiki")}>{c.ride.cta}</Link>
                </article>

                <article className="rw-home-game" data-game="animon">
                    <span className="rw-home-game-tag">Animon</span>
                    <h2>{c.animon.name}</h2>
                    <p>{c.animon.desc}</p>
                    <div className="rh-chips">
                        {c.animon.links.map(([view, label]) => (
                            <Link key={view} className="rh-chip" to={animonPath(lang, view)}>{label}</Link>
                        ))}
                    </div>
                    <Link className="rh-chip rw-home-cta" to={animonPath(lang, "dex")}>{c.animon.cta}</Link>
                </article>
            </div>
        </section>
    );
}
