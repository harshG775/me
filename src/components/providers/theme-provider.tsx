import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

export type ThemeMode = "light" | "dark" | "auto";
export type AppTheme = "light" | "dark";

const STORAGE_KEY = "theme";

function isThemeMode(value: string | null): value is ThemeMode {
    return value === "light" || value === "dark" || value === "auto";
}

export function resolveAppTheme(mode: ThemeMode): AppTheme {
    if (mode !== "auto") {
        return mode;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyThemeMode(mode: ThemeMode): AppTheme {
    const resolved = resolveAppTheme(mode);

    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolved);

    if (mode === "auto") {
        root.removeAttribute("data-theme");
    } else {
        root.setAttribute("data-theme", mode);
    }

    root.style.colorScheme = resolved;

    return resolved;
}

export function initTheme(fallback: ThemeMode): ThemeMode {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const mode = isThemeMode(stored) ? stored : fallback;
    applyThemeMode(mode);
    return mode;
}

export function getThemeInitScript(fallback: ThemeMode): string {
    return `(function () {
    try {
        var stored = window.localStorage.getItem(${JSON.stringify(STORAGE_KEY)});
        var mode = stored === "light" || stored === "dark" || stored === "auto" ? stored : ${JSON.stringify(fallback)};
        var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        var resolved = mode === "auto" ? (prefersDark ? "dark" : "light") : mode;
        var root = document.documentElement;
        root.classList.remove("light", "dark");
        root.classList.add(resolved);
        if (mode === "auto") {
            root.removeAttribute("data-theme");
        } else {
            root.setAttribute("data-theme", mode);
        }
        root.style.colorScheme = resolved;
    } catch (e) {}
})();`;
}

// --- React context -------------------------------------------------------

type ThemeContextValue = {
    mode: ThemeMode;
    appTheme: AppTheme;
    setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children, defaultMode = "auto" }: { children: ReactNode; defaultMode?: ThemeMode }) {
    // Start from the same values the server rendered, then read the visitor's saved choice once mounted. Reading
    // localStorage during the first render made the client disagree with the server HTML, and React doesn't repair
    // attributes after hydration, so the footer's theme selector kept showing "System". The page's own colours are
    // already correct before this runs, thanks to the init script in the document head.
    const [mode, setModeState] = useState<ThemeMode>(defaultMode);
    const [appTheme, setAppTheme] = useState<AppTheme>(defaultMode === "auto" ? "light" : defaultMode);

    useEffect(() => {
        const saved = initTheme(defaultMode);
        setModeState(saved);
        setAppTheme(resolveAppTheme(saved));
    }, [defaultMode]);

    // Re-resolve when the OS theme changes while mode === "auto".
    useEffect(() => {
        if (mode !== "auto") {
            return;
        }

        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => setAppTheme(applyThemeMode("auto"));

        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, [mode]);

    // Keep other open tabs in sync when the theme changes.
    useEffect(() => {
        function onStorage(e: StorageEvent) {
            if (e.key !== STORAGE_KEY || !isThemeMode(e.newValue)) {
                return;
            }
            setModeState(e.newValue);
            setAppTheme(applyThemeMode(e.newValue));
        }

        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    function setMode(nextMode: ThemeMode) {
        const commit = () => {
            // Flushed so the selector and the colours change inside the same view transition frame.
            flushSync(() => {
                setModeState(nextMode);
                setAppTheme(applyThemeMode(nextMode));
            });
            window.localStorage.setItem(STORAGE_KEY, nextMode);
        };

        const root = document.documentElement;
        const changesColours = resolveAppTheme(nextMode) !== (root.classList.contains("dark") ? "dark" : "light");
        const animate =
            changesColours &&
            "startViewTransition" in document &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (!animate) {
            commit();
            return;
        }

        // The wipe itself is CSS (see "Theme change" in base.css); this attribute switches it on for this change only.
        root.dataset.vtRoot = "";
        const clear = () => {
            delete root.dataset.vtRoot;
        };
        // `finished` rejects if the browser skips the transition; the change itself has still been applied.
        document.startViewTransition(commit).finished.then(clear, clear);
    }

    return <ThemeContext.Provider value={{ mode, appTheme, setMode }}>{children}</ThemeContext.Provider>;
}

export function useThemeMode() {
    const ctx = useContext(ThemeContext);
    if (!ctx) {
        throw new Error("useThemeMode must be used within a ThemeProvider");
    }
    return ctx;
}
