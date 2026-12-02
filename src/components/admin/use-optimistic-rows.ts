import { arrayMove } from "@dnd-kit/sortable";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

/**
 * Keeps a local copy of server rows so changes show instantly.
 *
 * `mutate` applies a change to the local copy, then runs `persist`. If `persist` resolves to false or throws, the
 * previous rows come back at once and the route data is reloaded so the screen matches the server again. When fresh
 * data arrives from the route loader it replaces the local copy, so the server stays the source of truth.
 * `isSaving` is true while any change is still being saved.
 */
export function useOptimisticRows<T extends { id: string }>(items: T[]) {
    const router = useRouter();
    const [rows, setRows] = useState(items);
    const [source, setSource] = useState(items);
    const [inFlight, setInFlight] = useState(0);

    if (items !== source) {
        setSource(items);
        setRows(items);
    }

    async function mutate(update: (current: T[]) => T[], persist: () => Promise<boolean>) {
        const previous = rows;
        setRows(update(rows));
        setInFlight((count) => count + 1);

        let saved = false;
        try {
            saved = await persist();
        } catch {
            saved = false;
        } finally {
            setInFlight((count) => count - 1);
        }

        if (!saved) {
            setRows(previous);
            void router.invalidate();
        }
    }

    /** Moves a row and passes the new id order to `persist`. */
    function reorder(from: number, to: number, persist: (ids: string[]) => Promise<boolean>) {
        const ids = arrayMove(rows, from, to).map((row) => row.id);
        return mutate(
            (current) => arrayMove(current, from, to),
            () => persist(ids),
        );
    }

    return { rows, mutate, reorder, isSaving: inFlight > 0 };
}
