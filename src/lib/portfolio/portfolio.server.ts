import { asc, eq } from "drizzle-orm";
import type { z } from "zod";

import { db } from "#/lib/db";
import { experience, project, siteContent, skill } from "#/lib/db/schema";

import {
    aboutSchema,
    contactSchema,
    footerSchema,
    headerSchema,
    heroSchema,
    type ExperienceItem,
    type SkillGroup,
    type WorkRow,
} from "./schemas";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const pad = (position: number) => String(position).padStart(2, "0");

async function loadSiteContent() {
    const byKey = new Map((await db.select().from(siteContent)).map((row) => [row.key, row.value]));

    function parse<T>(key: string, schema: z.ZodType<T>): T {
        const value = byKey.get(key);
        if (value === undefined) throw new Error(`Missing site content "${key}". Run \`pnpm db:seed\`.`);
        return schema.parse(value);
    }

    return {
        hero: parse("hero", heroSchema),
        about: parse("about", aboutSchema),
        contact: parse("contact", contactSchema),
        header: parse("header", headerSchema),
        footer: parse("footer", footerSchema),
    };
}

async function loadExperience(): Promise<ExperienceItem[]> {
    const rows = await db.select().from(experience).orderBy(asc(experience.sortOrder));

    return rows.map((row, position) => ({
        index: pad(position + 1),
        title: row.title,
        subtitle: row.company,
        meta: [row.kind, row.location].filter(Boolean).join(" · ") || undefined,
        date: `${monthYear.format(row.startDate)} - ${row.endDate ? monthYear.format(row.endDate) : "Present"}`,
        bullets: row.bullets,
        defaultExpanded: row.endDate === null,
    }));
}

async function loadSkills(): Promise<SkillGroup[]> {
    const rows = await db.select().from(skill).orderBy(asc(skill.sortOrder));

    return rows.map((row) => ({ label: row.label, items: row.items, usedIn: row.usedIn ?? undefined }));
}

async function loadWork() {
    const rows = await db.select().from(project).where(eq(project.isPublished, true)).orderBy(asc(project.sortOrder));

    const featuredRow = rows.find((row) => row.isFeatured) ?? rows[0];
    const ordered = featuredRow ? [featuredRow, ...rows.filter((row) => row !== featuredRow)] : [];

    const [featured, ...more] = ordered.map((row, position): WorkRow => ({
        index: pad(position + 1),
        category: row.category,
        title: row.title,
        description: row.description,
        detail: row.detail ?? undefined,
        result: row.result ?? undefined,
        stack: row.stack ?? undefined,
        href: row.href ?? undefined,
    }));

    return { featured, more };
}

export async function loadPortfolio() {
    const [content, experienceItems, skills, work] = await Promise.all([
        loadSiteContent(),
        loadExperience(),
        loadSkills(),
        loadWork(),
    ]);

    return { ...content, experience: experienceItems, skills, work };
}
