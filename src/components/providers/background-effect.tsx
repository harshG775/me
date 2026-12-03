import { useSyncExternalStore } from "react";

const STORAGE_KEY = "background-effect";
const listeners = new Set<() => void>();

/** On unless the visitor switched it off; kept in localStorage like the theme. */
function read() {
    try {
        return window.localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
        return true;
    }
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/** Whether the floating-leaves background is on, and a setter. The server always renders it on. */
export function useBackgroundEffect() {
    const enabled = useSyncExternalStore(subscribe, read, () => true);

    function setEnabled(next: boolean) {
        try {
            window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
        } catch {
            // Storage can be blocked; the change still applies until the next reload.
        }
        listeners.forEach((listener) => listener());
    }

    return { enabled, setEnabled };
}
