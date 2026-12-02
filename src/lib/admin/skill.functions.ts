import { createServerFn } from "@tanstack/react-start";
import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { reorderSchema, sameIds } from "#/lib/admin/reorder";
import { skillInputSchema, type SkillInput } from "#/lib/admin/skill.schema";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { skill } from "#/lib/db/schema";

const idSchema = z.object({ id: z.string().min(1) });

function toRow(data: SkillInput) {
    return { label: data.label, items: data.items, usedIn: data.usedIn || null };
}

export const listSkills = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();
    return db.select().from(skill).orderBy(asc(skill.sortOrder));
});

export const getSkill = createServerFn({ method: "GET" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();
        return (await db.select().from(skill).where(eq(skill.id, data.id)).get()) ?? null;
    });

export const createSkill = createServerFn({ method: "POST" })
    .validator(skillInputSchema)
    .handler(async ({ data }) => {
        await requireSession();

        const next = await db
            .select({ value: sql<number>`coalesce(max(${skill.sortOrder}), -1) + 1` })
            .from(skill)
            .get();
        await db.insert(skill).values({ ...toRow(data), sortOrder: next?.value ?? 0 });
    });

export const updateSkill = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ values: skillInputSchema }))
    .handler(async ({ data }) => {
        await requireSession();

        const existing = await db.select({ id: skill.id }).from(skill).where(eq(skill.id, data.id)).get();
        if (!existing) throw new Response("Skill group not found", { status: 404 });

        await db.update(skill).set(toRow(data.values)).where(eq(skill.id, data.id));
    });

export const deleteSkill = createServerFn({ method: "POST" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();
        await db.delete(skill).where(eq(skill.id, data.id));
    });

export const reorderSkills = createServerFn({ method: "POST" })
    .validator(reorderSchema)
    .handler(async ({ data }) => {
        await requireSession();

        // Refuse a stale order (rows added or removed since the page loaded) instead of guessing.
        const existing = (await db.select({ id: skill.id }).from(skill)).map((row) => row.id);
        if (!sameIds(existing, data.ids))
            throw new Response("The list changed. Reload and try again.", { status: 409 });

        const [first, ...rest] = data.ids.map((id, position) =>
            db.update(skill).set({ sortOrder: position }).where(eq(skill.id, id)),
        );
        if (first) await db.batch([first, ...rest]);
    });
