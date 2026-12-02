import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";

import { projectInputSchema, type ProjectInput, type SaveResult } from "#/lib/admin/project.schema";
import { reorderSchema, sameIds } from "#/lib/admin/reorder";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { project } from "#/lib/db/schema";

const idSchema = z.object({ id: z.string().min(1) });

function toRow(data: ProjectInput) {
    return {
        category: data.category,
        title: data.title,
        slug: data.slug || null,
        year: data.year ? Number(data.year) : null,
        role: data.role || null,
        description: data.description,
        body: data.body,
        coverUrl: data.coverUrl || null,
        detail: data.detail || null,
        result: data.result || null,
        stack: data.stack,
        href: data.href || null,
        repoUrl: data.repoUrl || null,
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
    };
}

/** The slug is the page URL, so two projects can't share one. */
async function slugTaken(slug: string, exceptId?: string) {
    if (!slug) return false;
    const match = await db
        .select({ id: project.id })
        .from(project)
        .where(exceptId ? and(eq(project.slug, slug), ne(project.id, exceptId)) : eq(project.slug, slug))
        .get();
    return Boolean(match);
}

const slugTakenResult: SaveResult = { ok: false, message: "Another project already uses that URL slug." };

export const listProjects = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();
    return db.select().from(project).orderBy(asc(project.sortOrder));
});

export const getProject = createServerFn({ method: "GET" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();
        return (await db.select().from(project).where(eq(project.id, data.id)).get()) ?? null;
    });

export const createProject = createServerFn({ method: "POST" })
    .validator(projectInputSchema)
    .handler(async ({ data }): Promise<SaveResult> => {
        await requireSession();
        if (await slugTaken(data.slug)) return slugTakenResult;

        const next = await db
            .select({ value: sql<number>`coalesce(max(${project.sortOrder}), -1) + 1` })
            .from(project)
            .get();
        const insert = db.insert(project).values({ ...toRow(data), sortOrder: next?.value ?? 0 });

        // Only one project is featured; D1 has no interactive transactions, so use a batch.
        if (data.isFeatured) {
            await db.batch([db.update(project).set({ isFeatured: false }), insert]);
        } else {
            await insert;
        }
        return { ok: true };
    });

export const updateProject = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ values: projectInputSchema }))
    .handler(async ({ data }): Promise<SaveResult> => {
        await requireSession();

        const existing = await db.select({ id: project.id }).from(project).where(eq(project.id, data.id)).get();
        if (!existing) throw new Response("Project not found", { status: 404 });
        if (await slugTaken(data.values.slug, data.id)) return slugTakenResult;

        const update = db.update(project).set(toRow(data.values)).where(eq(project.id, data.id));

        if (data.values.isFeatured) {
            await db.batch([db.update(project).set({ isFeatured: false }).where(ne(project.id, data.id)), update]);
        } else {
            await update;
        }
        return { ok: true };
    });

export const setProjectPublished = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ isPublished: z.boolean() }))
    .handler(async ({ data }) => {
        await requireSession();
        await db.update(project).set({ isPublished: data.isPublished }).where(eq(project.id, data.id));
    });

export const deleteProject = createServerFn({ method: "POST" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();
        await db.delete(project).where(eq(project.id, data.id));
    });

export const reorderProjects = createServerFn({ method: "POST" })
    .validator(reorderSchema)
    .handler(async ({ data }) => {
        await requireSession();

        // Refuse a stale order (rows added or removed since the page loaded) instead of guessing.
        const existing = (await db.select({ id: project.id }).from(project)).map((row) => row.id);
        if (!sameIds(existing, data.ids))
            throw new Response("The list changed. Reload and try again.", { status: 409 });

        const [first, ...rest] = data.ids.map((id, position) =>
            db.update(project).set({ sortOrder: position }).where(eq(project.id, id)),
        );
        if (first) await db.batch([first, ...rest]);
    });
