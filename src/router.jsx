// Router mínimo para la SPA: URLs reales con History API, <Link> que renderiza <a href>
// y contexto compartido entre cliente y servidor (SSR).
/* oxlint-disable react/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { matchRoute, normalizePath, pathForRoute } from "./routes.js";

const RouterContext = createContext(null);

const browserPath = () => (typeof window !== "undefined" ? normalizePath(window.location.pathname) : "/");

export function RouterProvider({ initialPath, children }) {
    const [path, setPath] = useState(() => normalizePath(initialPath ?? browserPath()));

    useEffect(() => {
        const onPopState = () => setPath(browserPath());
        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, []);

    const navigate = useCallback((to, options = {}) => {
        if (typeof window === "undefined") return;
        const target = normalizePath(to);
        if (target !== normalizePath(window.location.pathname) || options.replace) {
            if (options.replace) window.history.replaceState({}, "", target);
            else window.history.pushState({}, "", target);
        }
        setPath(target);
        if (options.scroll !== false) window.scrollTo(0, 0);
    }, []);

    const route = useMemo(() => matchRoute(path), [path]);

    const value = useMemo(
        () => ({
            path,
            route,
            lang: route.lang,
            navigate,
            href: (targetRoute, lang = targetRoute.lang) => pathForRoute(targetRoute, lang),
        }),
        [path, route, navigate],
    );

    return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
    const ctx = useContext(RouterContext);
    return ctx ?? { path: "/", route: matchRoute("/"), lang: "es", navigate: () => {}, href: pathForRoute };
}

export function useLang() {
    return useRouter().lang;
}

// Enlace interno real: <a href> navegable/rastreable, con mejora progresiva en clic normal.
export function Link({ to, onClick, target, replace, scroll, children, ...rest }) {
    const { navigate } = useRouter();

    const handleClick = (e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (target && target !== "_self") return;
        if (rest.download !== undefined) return;
        e.preventDefault();
        navigate(to, { replace, scroll });
    };

    return (
        <a href={to} target={target} onClick={handleClick} {...rest}>
            {children}
        </a>
    );
}
