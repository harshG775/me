import { createServerFn } from "@tanstack/react-start";
import { eq, sql } from "drizzle-orm";

import { resumeInputSchema } from "#/lib/admin/resume.schema";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { RESUME_ID, resume } from "#/lib/db/schema";

/** The saved Typst source (null before the first save) and whether a PDF is published. The PDF itself is never sent. */
export const getResumeEditor = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();

    const row = await db
        .select({
            typstSource: resume.typstSource,
            hasPdf: sql<number>`${resume.pdfBase64} IS NOT NULL`,
            updatedAt: resume.updatedAt,
        })
        .from(resume)
        .where(eq(resume.id, RESUME_ID))
        .get();

    return row ? { typstSource: row.typstSource, hasPdf: Boolean(row.hasPdf), updatedAt: row.updatedAt } : null;
});

/** The browser compiles the Typst source; this stores the source and the resulting PDF together. */
export const saveResume = createServerFn({ method: "POST" })
    .validator(resumeInputSchema)
    .handler(async ({ data }) => {
        await requireSession();

        await db
            .insert(resume)
            .values({ id: RESUME_ID, ...data })
            .onConflictDoUpdate({ target: resume.id, set: data });
    });
