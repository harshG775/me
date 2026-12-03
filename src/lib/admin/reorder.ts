import { z } from "zod";

export const reorderSchema = z.object({ ids: z.array(z.string().min(1)).min(1) });

/** True when both lists hold exactly the same ids, ignoring order. */
export function sameIds(existing: string[], given: string[]) {
    return (
        existing.length === given.length &&
        new Set(given).size === given.length &&
        given.every((id) => existing.includes(id))
    );
}
