import { asc, eq } from "drizzle-orm";

import { db } from "#/lib/db";
import { PROFILE_ID, education, experience, navItem, profile, project, skill, socialLink } from "#/lib/db/schema";

import type { ExperienceItem, SkillGroup, WorkRow } from "./types";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const pad = (position: number) => String(position).padStart(2, "0");

async function loadProfile() {
    const [row, socialLinks, nav, educationRows] = await Promise.all([
        db.select().from(profile).where(eq(profile.id, PROFILE_ID)).get(),
        db
            .select({ platform: socialLink.platform, url: socialLink.url })
            .from(socialLink)
            .orderBy(asc(socialLink.sortOrder)),
        db.select({ label: navItem.label, href: navItem.href }).from(navItem).orderBy(asc(navItem.sortOrder)),
        db.select().from(education).orderBy(asc(education.sortOrder)),
    ]);

    if (!row) throw new Error("Profile is not set up. Run `pnpm db:seed`.");

    return {
        hero: {
            name: row.name,
            avatarUrl: row.avatarUrl,
            avatarAlt: row.fullName,
            tagline: {
                prefix: row.taglinePrefix,
                emphasis: row.taglineEmphasis,
                suffix: row.taglineSuffix,
                badge: row.taglineBadge,
            },
            subtext: row.subtext,
            email: row.email,
            resumeUrl: row.resumeUrl,
            socialLinks,
        },
        about: {
            paragraphs: row.aboutParagraphs,
            education: educationRows.map((entry) => {
                const end =
                    entry.endYear === null ? "Present" : `${entry.isExpected ? "Expected " : ""}${entry.endYear}`;
                return `${entry.degree}, ${entry.institution} (${entry.startYear} - ${end})`;
            }),
        },
        contact: {
            heading: row.contactHeading,
            body: row.contactBody,
            email: row.email,
            location: row.location,
            socialLinks,
        },
        header: { logoUrl: row.logoUrl, nav },
        footer: {
            name: row.fullName,
            tagline: row.footerTagline,
            email: row.email,
            resumeUrl: row.resumeUrl,
            socialLinks,
        },
        meta: {
            title: row.metaTitle ?? row.fullName,
            description: row.metaDescription ?? undefined,
        },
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
        stack: row.stack.length > 0 ? row.stack : undefined,
        href: row.href ?? undefined,
    }));

    return { featured, more };
}

export async function loadPortfolio() {
    const [profileContent, experienceItems, skills, work] = await Promise.all([
        loadProfile(),
        loadExperience(),
        loadSkills(),
        loadWork(),
    ]);

    return { ...profileContent, experience: experienceItems, skills, work };
}
