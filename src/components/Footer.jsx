import { useContext } from "react";
import { LanguageContext } from "../i18n.jsx";
import { Link } from "../router.jsx";
import { legalPath } from "../routes.js";

const LINKS = [
    ["privacidad", "Privacy", "Privacidad"],
    ["terminos", "Terms & Conditions", "Términos y Condiciones"],
    ["contacto", "About & Contact", "Acerca de / Contacto"],
];

export default function Footer() {
    const { lang } = useContext(LanguageContext);
    const isEn = lang === "en";

    return (
        <footer className="rw-footer rh-wrap">
            <p className="rw-footer-note">
                {isEn
                    ? "RoWikiArlott is an unofficial fan-site and is not affiliated with Roblox or any game developer."
                    : "RoWikiArlott es un fan-site no oficial y no está afiliado con Roblox ni con los desarrolladores de los juegos."}
            </p>
            <nav className="rw-footer-links" aria-label={isEn ? "Legal and contact" : "Legal y contacto"}>
                {LINKS.map(([page, en, es]) => (
                    <Link key={page} to={legalPath(lang, page)}>
                        {isEn ? en : es}
                    </Link>
                ))}
            </nav>
        </footer>
    );
}
