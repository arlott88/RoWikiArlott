import React from "react";
import dex from "../games/animon/data/anidex.js";
import abilities from "../games/animon/data/abilities.js";
import eleons from "../games/eleon/data/eleons.js";
import { Link, useLang } from "../router.jsx";
import { animonPath, eleonPath } from "../routes.js";

const ELEON_TYPES = new Set(eleons.flatMap((e) => e.types)).size;

const COPY = {
    es: {
        kicker: "Eleons Wiki y herramientas · Juegos de Roblox",
        h1: "RoWikiArlott: Eleons Wiki y guías de Roblox",
        intro: "Wiki de Eleons y Animon con datos verificados, estadísticas, ataques, habilidades, objetos de evolución y estrategias. Elige un juego o entra directo a la herramienta que necesitas.",
        stats: [
            [eleons.length, "Eleons documentados"],
            [ELEON_TYPES, "tipos de Eleons"],
            [dex.length, "fichas de Animon"],
            [Object.keys(abilities).length, "habilidades"],
        ],
        eleon: {
            name: "Eleons Wiki (Eleon)",
            desc: "Eleonpedia completa con todas las criaturas y Eleons: estadísticas base, tipos, evoluciones por nivel u objeto, ataques, pasivas y naturaleza; tier list de SS a D, creador de equipos de 6 y tabla de tipos.",
            cta: "Abrir la Eleonpedia →",
            links: [
                ["pedia", "Eleonpedia"],
                ["tierlist", "Tier List"],
                ["team", "Armar equipo"],
                ["types", "Tipos"],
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
        kicker: "Eleons Wiki and tools · Roblox games",
        h1: "RoWikiArlott: Eleons Wiki and Roblox guides",
        intro: "Eleons Wiki and Animon guide with verified data, stats, moves, passives, evolution items and strategies. Pick a game or jump straight into the tool you need.",
        stats: [
            [eleons.length, "Eleons documented"],
            [ELEON_TYPES, "Eleons types"],
            [dex.length, "Animon entries"],
            [Object.keys(abilities).length, "abilities"],
        ],
        eleon: {
            name: "Eleons Wiki (Eleon)",
            desc: "Full Eleonpedia with every creature and Eleon: base stats, types, level and item evolutions, moves, passives and natures; a tier list from SS to D, a 6-slot team builder and the type chart.",
            cta: "Open the Eleonpedia →",
            links: [
                ["pedia", "Eleonpedia"],
                ["tierlist", "Tier List"],
                ["team", "Team Builder"],
                ["types", "Types"],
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
                <article className="rw-home-game" data-game="eleon">
                    <span className="rw-home-game-tag">Eleon</span>
                    <h2>{c.eleon.name}</h2>
                    <p>{c.eleon.desc}</p>
                    <div className="rh-chips">
                        {c.eleon.links.map(([view, label]) => (
                            <Link key={view} className="rh-chip" to={eleonPath(lang, view)}>{label}</Link>
                        ))}
                    </div>
                    <Link className="rh-chip rw-home-cta" to={eleonPath(lang, "pedia")}>{c.eleon.cta}</Link>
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
