
import { useLingoContext } from "@lingo.dev/compiler/react";

export default function LanguageSwitcher() {
    const { locale, setLocale } = useLingoContext();

    return (
        <select
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            aria-label="Seleccionar idioma"
        >
            <option value="es">🇪🇸 Español</option>
            <option value="en">🇺🇸 English</option>
        </select>
    );
}
