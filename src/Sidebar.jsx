import React, { useState } from "react";
import { GAMES } from "./data/gamesList.js";
import { useT } from "./i18n.jsx";
import GameLogo, { hasLogo } from "./components/GameLogo.jsx";

export default function Sidebar({ activeGame, onSelectGame }) {
    const [open, setOpen] = useState(true);
    const t = useT();

    return (
        <aside className={`rw-sidebar ${open ? "is-open" : "is-closed"}`}>
            <div className="rw-sidebar-top">
                {open && (
                    <span className="rh-logo">
                        RoWiki<b>Arlott</b>
                    </span>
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
                {open && <p className="rw-section-label">{t("sidebar.games")}</p>}
                {GAMES.map((game) => {
                    const isActive = activeGame === game.id;
                    const name = t(`game.${game.id}.name`, { fallback: game.name });
                    const tag = t(`game.${game.id}.tag`, { fallback: game.tag });

                    return (
                        <button
                            key={game.id}
                            type="button"
                            className={`rw-game-btn ${isActive ? "on" : ""}`}
                            onClick={() => onSelectGame(game.id)}
                            title={name}
                        >
                            {(!open || !hasLogo(game.id)) && <span className="rw-game-dot" style={{ background: game.accent }} />}
                            {open && (
                                <span className="rw-game-info">
                                    {hasLogo(game.id) ? (
                                        <GameLogo id={game.id} name={name} />
                                    ) : (
                                        <strong>{name}</strong>
                                    )}
                                    <small>{tag}</small>
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>
        </aside>
    );
}