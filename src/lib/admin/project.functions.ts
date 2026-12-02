import { createServerFn } from "@tanstack/react-start";
import { asc, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";

import { projectInputSchema, type ProjectInput } from "#/lib/admin/project.schema";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { project } from "#/lib/db/schema";

const idSchema = z.object({ id: z.string().min(1) });

function toRow(data: ProjectInput) {
    return {
        category: data.category,
        title: data.title,
        description: data.description,
        detail: data.detail || null,
        result: data.result || null,
        stack: data.stack,
        href: data.href || null,
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
    };
}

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
    .handler(async ({ data }) => {
        await requireSession();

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
    });

export const updateProject = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ values: projectInputSchema }))
    .handler(async ({ data }) => {
        await requireSession();

        const existing = await db.select({ id: project.id }).from(project).where(eq(project.id, data.id)).get();
        if (!existing) throw new Response("Project not found", { status: 404 });

        const update = db.update(project).set(toRow(data.values)).where(eq(project.id, data.id));

        if (data.values.isFeatured) {
            await db.batch([db.update(project).set({ isFeatured: false }).where(ne(project.id, data.id)), update]);
        } else {
            await update;
        }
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

export const moveProject = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ direction: z.enum(["up", "down"]) }))
    .handler(async ({ data }) => {
        await requireSession();

        const ids = (await db.select({ id: project.id }).from(project).orderBy(asc(project.sortOrder))).map(
            (row) => row.id,
        );
        const from = ids.indexOf(data.id);
        const to = data.direction === "up" ? from - 1 : from + 1;
        if (from === -1 || to < 0 || to >= ids.length) return;

        [ids[from], ids[to]] = [ids[to] as string, ids[from] as string];

        // Renumber every row so the order stays dense and unambiguous.
        const [first, ...rest] = ids.map((id, position) =>
            db.update(project).set({ sortOrder: position }).where(eq(project.id, id)),
        );
        if (first) await db.batch([first, ...rest]);
    });
