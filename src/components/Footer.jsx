import { useContext } from "react";
import { LanguageContext } from "../i18n.jsx";

export default function Footer({ onNavigate }) {
    const { lang } = useContext(LanguageContext);
    const isEn = lang === "en";

    const go = (e, route) => {
        e.preventDefault();
        onNavigate(route);
    };

    return (
        <footer className="rw-footer rh-wrap">
            <p className="rw-footer-note">
                {isEn
                    ? "RoWikiArlott is an unofficial fan-site and is not affiliated with Roblox or any game developer."
                    : "RoWikiArlott es un fan-site no oficial y no está afiliado con Roblox ni con los desarrolladores de los juegos."}
            </p>
            <nav className="rw-footer-links" aria-label={isEn ? "Legal and contact" : "Legal y contacto"}>
                <a href="/privacidad" onClick={(e) => go(e, "privacidad")}>
                    {isEn ? "Privacy" : "Privacidad"}
                </a>
                <a href="/terminos" onClick={(e) => go(e, "terminos")}>
                    {isEn ? "Terms & Conditions" : "Términos y Condiciones"}
                </a>
                <a href="/contacto" onClick={(e) => go(e, "contacto")}>
                    {isEn ? "About & Contact" : "Acerca de / Contacto"}
                </a>
            </nav>
        </footer>
    );
}
