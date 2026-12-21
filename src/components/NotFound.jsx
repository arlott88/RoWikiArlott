import React from "react";
import { Link } from "../router.jsx";
import { animonPath, homePath, ridePath } from "../routes.js";

const COPY = {
    es: {
        title: "Página no encontrada",
        text: "La dirección no existe o ha cambiado. Puedes volver al inicio o entrar directamente a una de las wikis.",
        home: "Ir al inicio",
        ride: "Wiki de Ride and Hatch",
        animon: "Anidex de Animon",
    },
    en: {
        title: "Page not found",
        text: "This address does not exist or has moved. Go back home or jump straight into one of the wikis.",
        home: "Go home",
        ride: "Ride and Hatch Wiki",
        animon: "Animon Anidex",
    },
};

export default function NotFound({ lang = "es" }) {
    const c = COPY[lang] ?? COPY.es;
    return (
        <section className="rh-wrap rw-404" aria-labelledby="rw-404-title">
            <p className="rw-404-code" aria-hidden="true">404</p>
            <h1 id="rw-404-title">{c.title}</h1>
            <p>{c.text}</p>
            <div className="rh-chips">
                <Link className="rh-chip" to={homePath(lang)}>{c.home}</Link>
                <Link className="rh-chip" to={ridePath(lang)}>{c.ride}</Link>
                <Link className="rh-chip" to={animonPath(lang)}>{c.animon}</Link>
            </div>
        </section>
    );
}
