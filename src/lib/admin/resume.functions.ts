import { createServerFn } from "@tanstack/react-start";
import { asc, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";

import { resumeInputSchema } from "#/lib/admin/resume.schema";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { resume } from "#/lib/db/schema";

const idSchema = z.object({ id: z.string().min(1) });

/** Every resume, without the Typst source or the PDF, so the list stays small. */
export const listResumes = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();

    const rows = await db
        .select({
            id: resume.id,
            name: resume.name,
            isPublished: resume.isPublished,
            hasPdf: sql<number>`${resume.pdfBase64} IS NOT NULL`,
            updatedAt: resume.updatedAt,
        })
        .from(resume)
        .orderBy(asc(resume.createdAt));

    return rows.map((row) => ({ ...row, hasPdf: Boolean(row.hasPdf) }));
});

/** One resume's name and Typst source for the editor. The PDF itself is never sent. */
export const getResume = createServerFn({ method: "GET" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();

        return (
            (await db
                .select({ id: resume.id, name: resume.name, typstSource: resume.typstSource })
                .from(resume)
                .where(eq(resume.id, data.id))
                .get()) ?? null
        );
    });

/** The browser compiles the Typst source; this stores the source and the resulting PDF together. */
export const createResume = createServerFn({ method: "POST" })
    .validator(resumeInputSchema)
    .handler(async ({ data }) => {
        await requireSession();

        // New resumes start unpublished; the first one is switched on from the list.
        const [created] = await db.insert(resume).values(data).returning({ id: resume.id });
        return { id: created!.id };
    });

export const updateResume = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ values: resumeInputSchema }))
    .handler(async ({ data }) => {
        await requireSession();

        const updated = await db
            .update(resume)
            .set(data.values)
            .where(eq(resume.id, data.id))
            .returning({ id: resume.id });
        if (updated.length === 0) throw new Response("Resume not found", { status: 404 });
    });

/** Publishing one resume unpublishes every other, so `/resume` always has a single answer. */
export const setResumePublished = createServerFn({ method: "POST" })
    .validator(idSchema.extend({ isPublished: z.boolean() }))
    .handler(async ({ data }) => {
        await requireSession();

        if (!data.isPublished) {
            await db.update(resume).set({ isPublished: false }).where(eq(resume.id, data.id));
            return;
        }

        const target = await db
            .select({ hasPdf: sql<number>`${resume.pdfBase64} IS NOT NULL` })
            .from(resume)
            .where(eq(resume.id, data.id))
            .get();
        if (!target) throw new Response("Resume not found", { status: 404 });
        if (!target.hasPdf)
            throw new Response("Save the resume once to build its PDF before publishing", { status: 400 });

        // One batch (a transaction): the unique index allows only one published row, so the others go first.
        await db.batch([
            db.update(resume).set({ isPublished: false }).where(ne(resume.id, data.id)),
            db.update(resume).set({ isPublished: true }).where(eq(resume.id, data.id)),
        ]);
    });

export const deleteResume = createServerFn({ method: "POST" })
    .validator(idSchema)
    .handler(async ({ data }) => {
        await requireSession();
        await db.delete(resume).where(eq(resume.id, data.id));
    });
