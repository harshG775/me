import { createServerFn } from "@tanstack/react-start";
import { asc } from "drizzle-orm";

import { educationSchema, navItemsSchema, socialLinksSchema } from "#/lib/admin/site-lists.schema";
import { requireSession } from "#/lib/auth/session.server";
import { db } from "#/lib/db";
import { education, navItem, socialLink } from "#/lib/db/schema";

export const getSiteLists = createServerFn({ method: "GET" }).handler(async () => {
    await requireSession();

    const [socialLinks, navItems, educationEntries] = await Promise.all([
        db
            .select({ platform: socialLink.platform, url: socialLink.url })
            .from(socialLink)
            .orderBy(asc(socialLink.sortOrder)),
        db.select({ label: navItem.label, href: navItem.href }).from(navItem).orderBy(asc(navItem.sortOrder)),
        db
            .select({
                degree: education.degree,
                institution: education.institution,
                startYear: education.startYear,
                endYear: education.endYear,
                isExpected: education.isExpected,
            })
            .from(education)
            .orderBy(asc(education.sortOrder)),
    ]);

    return { socialLinks, navItems, education: educationEntries };
});

// These lists are small and have nothing pointing at their rows, so each save replaces the whole list
// in one batch. The array order is the display order.

export const saveSocialLinks = createServerFn({ method: "POST" })
    .validator(socialLinksSchema)
    .handler(async ({ data }) => {
        await requireSession();
        await db.batch([
            db.delete(socialLink),
            ...data.map((link, position) => db.insert(socialLink).values({ ...link, sortOrder: position })),
        ]);
    });

export const saveNavItems = createServerFn({ method: "POST" })
    .validator(navItemsSchema)
    .handler(async ({ data }) => {
        await requireSession();
        await db.batch([
            db.delete(navItem),
            ...data.map((item, position) => db.insert(navItem).values({ ...item, sortOrder: position })),
        ]);
    });

export const saveEducation = createServerFn({ method: "POST" })
    .validator(educationSchema)
    .handler(async ({ data }) => {
        await requireSession();
        await db.batch([
            db.delete(education),
            ...data.map((entry, position) => db.insert(education).values({ ...entry, sortOrder: position })),
        ]);
    });
