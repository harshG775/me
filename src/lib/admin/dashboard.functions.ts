import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";

import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { experience, project, skill } from "#/lib/db/schema";

export const getDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();

    const [projects, publishedProjects, experiences, skills] = await Promise.all([
        db.$count(project),
        db.$count(project, eq(project.isPublished, true)),
        db.$count(experience),
        db.$count(skill),
    ]);

    return { projects, publishedProjects, experiences, skills };
});
