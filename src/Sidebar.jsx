import React, { useState } from "react";
import { GAMES } from "./data/gamesList.js";
import { useT } from "./i18n.jsx";
import { Link, useLang } from "./router.jsx";
import { animonPath, eleonPath, homePath, ridePath } from "./routes.js";
import GameLogo, { hasLogo } from "./components/GameLogo.jsx";
import "./sidebar.css";

const ICONS = {
    pad: "M7 8h10a5 5 0 0 1 4.9 6l-.6 3a2 2 0 0 1-3.4 1L15.5 15.5h-7L6.1 18a2 2 0 0 1-3.4-1l-.6-3A5 5 0 0 1 7 8zM8 10.5v3M6.5 12h3M16 11h.01M18 13h.01",
    next: "M9 6l6 6-6 6",
};

const Icon = ({ name, className }) => (
    <svg className={className} viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICONS[name]} />
    </svg>
);

export default function Sidebar({ activeGame }) {
    const [open, setOpen] = useState(true);
    const t = useT();
    const lang = useLang();

    return (
        <aside className={`rw-sidebar ${open ? "is-open" : "is-closed"}`}>
            <div className="rw-sidebar-top">
                {open && (
                    <Link className="rh-logo" to={homePath(lang)} title={t("sidebar.home", { fallback: "RoWikiArlott" })}>
                        RoWiki<b>Arlott</b>
                    </Link>
                )}
                <button
                    type="button"
                    className="rw-toggle"
                    onClick={() => setOpen(!open)}
                    aria-label={open ? t("sidebar.collapse") : t("sidebar.expand")}
                    title={open ? t("sidebar.hide") : t("sidebar.show")}
                >
                    {open ? "‹" : "›"}
                </button>
            </div>

            <nav className="rw-nav-list">
                {open && <p className="rw-section-label"><Icon name="pad" />{t("sidebar.games")}</p>}
                {GAMES.map((game) => {
                    const isActive = activeGame === game.id;
                    const name = t(`game.${game.id}.name`, { fallback: game.name });
                    const to = game.id === "animon" ? animonPath(lang) : game.id === "eleon" ? eleonPath(lang) : ridePath(lang);

                    return (
                        <Link
                            key={game.id}
                            to={to}
                            className={`rw-game-btn ${isActive ? "on" : ""}`}
                            title={name}
                            aria-current={isActive ? "page" : undefined}
                        >
                            {(!open || !hasLogo(game.id)) && <span className="rw-game-dot" style={{ background: game.accent }} />}
                            {open && (
                                <span className="rw-game-info">
                                    {hasLogo(game.id) ? (
                                        <GameLogo id={game.id} name={name} />
                                    ) : (
                                        <strong>{name}</strong>
                                    )}
                                </span>
                            )}
                            {open && <Icon name="next" className="rw-next" />}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}