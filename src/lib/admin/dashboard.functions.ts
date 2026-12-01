import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";

import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { post, project } from "#/lib/db/schema";

export const getDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();

    const [published, drafts, projects] = await Promise.all([
        db.$count(post, eq(post.status, "published")),
        db.$count(post, eq(post.status, "draft")),
        db.$count(project),
    ]);

    return { published, drafts, projects };
});
