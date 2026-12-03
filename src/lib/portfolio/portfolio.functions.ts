import { createServerFn } from "@tanstack/react-start";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "#/lib/db";
import { RESUME_ID, resume } from "#/lib/db/schema";

import {
    loadAboutPage,
    loadHomePage,
    loadProjectPage,
    loadProjects,
    loadSiteChrome,
} from "#/lib/portfolio/portfolio.server";

export const getSiteChrome = createServerFn({ method: "GET" }).handler(() => loadSiteChrome());

export const getHomePage = createServerFn({ method: "GET" }).handler(() => loadHomePage());

export const getProjects = createServerFn({ method: "GET" }).handler(() => loadProjects());

export const getProjectPage = createServerFn({ method: "GET" })
    .validator(z.object({ slug: z.string().min(1).max(120) }))
    .handler(({ data }) => loadProjectPage(data.slug));

export const getAboutPage = createServerFn({ method: "GET" }).handler(() => loadAboutPage());

/** Whether a resume PDF has been published, and when (used to bust the cache of `/resume.pdf`). */
export const getResumeStatus = createServerFn({ method: "GET" }).handler(async () => {
    const row = await db
        .select({ hasPdf: sql<number>`${resume.pdfBase64} IS NOT NULL`, updatedAt: resume.updatedAt })
        .from(resume)
        .where(eq(resume.id, RESUME_ID))
        .get();

    return row?.hasPdf ? { updatedAt: row.updatedAt.getTime() } : null;
});
