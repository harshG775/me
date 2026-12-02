import { createServerFn } from "@tanstack/react-start";
import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { experienceInputSchema, monthToMs, type ExperienceInput } from "#/lib/admin/experience.schema";
import { reorderSchema, sameIds } from "#/lib/admin/reorder";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { experience } from "#/lib/db/schema";

const idSchema = z.object({ id: z.string().min(1) });

function toRow(data: ExperienceInput) {
    return {
        title: data.title,
        company: data.company,
        location: data.location || null,
        kind: data.kind || null,
        startDate: new Date(monthToMs(data.startDate)),
        endDate: data.isCurrent ? null : new Date(monthToMs(data.endDate)),
        bullets: data.bullets,
    };
}

export const listExperience = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();
    return db.select().from(experience).orderBy(asc(experience.sortOrder));
});

export const getExperience = createServerFn({ method: "GET" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();
        return (await db.select().from(experience).where(eq(experience.id, data.id)).get()) ?? null;
    });

export const createExperience = createServerFn({ method: "POST" })
    .validator(experienceInputSchema)
    .handler(async ({ data }) => {
        await requireSession();

        const next = await db
            .select({ value: sql<number>`coalesce(max(${experience.sortOrder}), -1) + 1` })
            .from(experience)
            .get();
        await db.insert(experience).values({ ...toRow(data), sortOrder: next?.value ?? 0 });
    });

export const updateExperience = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ values: experienceInputSchema }))
    .handler(async ({ data }) => {
        await requireSession();

        const existing = await db
            .select({ id: experience.id })
            .from(experience)
            .where(eq(experience.id, data.id))
            .get();
        if (!existing) throw new Response("Experience not found", { status: 404 });

        await db.update(experience).set(toRow(data.values)).where(eq(experience.id, data.id));
    });

export const deleteExperience = createServerFn({ method: "POST" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();
        await db.delete(experience).where(eq(experience.id, data.id));
    });

export const reorderExperience = createServerFn({ method: "POST" })
    .validator(reorderSchema)
    .handler(async ({ data }) => {
        await requireSession();

        // Refuse a stale order (rows added or removed since the page loaded) instead of guessing.
        const existing = (await db.select({ id: experience.id }).from(experience)).map((row) => row.id);
        if (!sameIds(existing, data.ids))
            throw new Response("The list changed. Reload and try again.", { status: 409 });

        const [first, ...rest] = data.ids.map((id, position) =>
            db.update(experience).set({ sortOrder: position }).where(eq(experience.id, id)),
        );
        if (first) await db.batch([first, ...rest]);
    });
