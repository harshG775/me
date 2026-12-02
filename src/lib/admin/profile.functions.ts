import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";

import { profileInputSchema } from "#/lib/admin/profile.schema";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { PROFILE_ID, profile } from "#/lib/db/schema";

export const getProfile = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();
    return (await db.select().from(profile).where(eq(profile.id, PROFILE_ID)).get()) ?? null;
});

export const updateProfile = createServerFn({ method: "POST" })
    .validator(profileInputSchema)
    .handler(async ({ data }) => {
        await requireSession();

        const { metaTitle, metaDescription, ...rest } = data;
        const values = { ...rest, metaTitle: metaTitle || null, metaDescription: metaDescription || null };

        // The profile is a single fixed row; create it if the database was never seeded.
        await db
            .insert(profile)
            .values({ id: PROFILE_ID, ...values })
            .onConflictDoUpdate({ target: profile.id, set: values });
    });
