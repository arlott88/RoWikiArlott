import { useT } from "../i18n.jsx";

// Convierte AAAA-MM-DD en DD/MM/AAAA (sin pasar por Date, para evitar desfases de zona horaria).
export function formatDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ""));
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso ?? "");
}

export default function LastUpdate({ date }) {
    const t = useT("ride-and-hatch");
    if (!date) return null;

    return (
        <p className="rh-lastupdate">
            {t("lastUpdate")}: <time dateTime={date}>{formatDate(date)}</time>
        </p>
    );
}