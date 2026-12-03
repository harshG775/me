import { getRequest } from "@tanstack/react-start/server";
import { asc, eq } from "drizzle-orm";

import { db } from "#/lib/db";
import { PROFILE_ID, education, experience, navItem, profile, project, skill, socialLink } from "#/lib/db/schema";
import { PROFILE_MISSING_MESSAGE } from "#/lib/portfolio/constants";

import type {
    About,
    AboutPage,
    Contact,
    ExperienceItem,
    HomePage,
    Hero,
    Project,
    ProjectPage,
    SiteChrome,
    SkillGroup,
} from "./types";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const pad = (position: number) => String(position).padStart(2, "0");

async function loadProfileRow() {
    const row = await db.select().from(profile).where(eq(profile.id, PROFILE_ID)).get();
    if (!row) throw new Error(`${PROFILE_MISSING_MESSAGE}. Run \`pnpm db:seed\`.`);
    return row;
}

type ProfileRow = Awaited<ReturnType<typeof loadProfileRow>>;

const loadSocialLinks = () =>
    db
        .select({ platform: socialLink.platform, url: socialLink.url })
        .from(socialLink)
        .orderBy(asc(socialLink.sortOrder));

function buildHero(row: ProfileRow, socialLinks: Hero["socialLinks"]): Hero {
    return {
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
    };
}

function buildContact(row: ProfileRow, socialLinks: Contact["socialLinks"]): Contact {
    return {
        heading: row.contactHeading,
        body: row.contactBody,
        email: row.email,
        location: row.location,
        socialLinks,
    };
}

async function loadAbout(row: ProfileRow): Promise<About> {
    const entries = await db.select().from(education).orderBy(asc(education.sortOrder));

    return {
        paragraphs: row.aboutParagraphs,
        education: entries.map((entry) => {
            const end = entry.endYear === null ? "Present" : `${entry.isExpected ? "Expected " : ""}${entry.endYear}`;
            return `${entry.degree}, ${entry.institution} (${entry.startYear} - ${end})`;
        }),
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
        isCurrent: row.endDate === null,
    }));
}

async function loadSkills(): Promise<SkillGroup[]> {
    const rows = await db.select().from(skill).orderBy(asc(skill.sortOrder));

    return rows.map((row) => ({ label: row.label, items: row.items, usedIn: row.usedIn ?? undefined }));
}

type ProjectRow = typeof project.$inferSelect;

function toProject(row: ProjectRow, position: number): Project {
    return {
        index: pad(position + 1),
        slug: row.slug ?? undefined,
        category: row.category,
        title: row.title,
        description: row.description,
        year: row.year ?? undefined,
        role: row.role ?? undefined,
        coverUrl: row.coverUrl ?? undefined,
        detail: row.detail ?? undefined,
        result: row.result ?? undefined,
        stack: row.stack,
        href: row.href ?? undefined,
        repoUrl: row.repoUrl ?? undefined,
        isFeatured: row.isFeatured,
    };
}

/** Published projects in display order, with the featured one first. */
async function loadPublishedProjects() {
    const rows = await db.select().from(project).where(eq(project.isPublished, true)).orderBy(asc(project.sortOrder));

    const featured = rows.find((row) => row.isFeatured) ?? rows[0];
    return featured ? [featured, ...rows.filter((row) => row !== featured)] : [];
}

export async function loadSiteChrome(): Promise<SiteChrome> {
    const [row, socialLinks, nav] = await Promise.all([
        loadProfileRow(),
        loadSocialLinks(),
        db.select({ label: navItem.label, href: navItem.href }).from(navItem).orderBy(asc(navItem.sortOrder)),
    ]);

    return {
        name: row.fullName,
        logoUrl: row.logoUrl,
        nav,
        footer: { tagline: row.footerTagline, email: row.email, resumeUrl: row.resumeUrl, socialLinks },
        meta: { title: row.metaTitle ?? row.fullName, description: row.metaDescription ?? undefined },
    };
}

export async function loadHomePage(): Promise<HomePage> {
    const [row, socialLinks, projects, experienceItems] = await Promise.all([
        loadProfileRow(),
        loadSocialLinks(),
        loadPublishedProjects(),
        loadExperience(),
    ]);

    const origin = new URL(getRequest().url).origin;

    return {
        seo: {
            title: row.metaTitle ?? row.fullName,
            description: row.metaDescription ?? undefined,
            url: `${origin}/`,
            image: new URL(row.avatarUrl, origin).href,
            siteName: row.fullName,
            sameAs: socialLinks.map((link) => link.url),
        },
        hero: buildHero(row, socialLinks),
        intro: row.aboutParagraphs[0],
        projects: projects.slice(0, 4).map(toProject),
        experience: experienceItems,
        contact: buildContact(row, socialLinks),
    };
}

export async function loadProjects() {
    return (await loadPublishedProjects()).map(toProject);
}

export async function loadProjectPage(slug: string): Promise<ProjectPage | null> {
    const rows = await loadPublishedProjects();
    const position = rows.findIndex((row) => row.slug === slug);
    const row = rows[position];
    if (!row) return null;

    const linkable = (candidate: ProjectRow | undefined) =>
        candidate?.slug ? { slug: candidate.slug, title: candidate.title } : undefined;

    return {
        ...toProject(row, position),
        body: row.body,
        previous: linkable(rows[position - 1]),
        next: linkable(rows[position + 1]),
    };
}

export async function loadAboutPage(): Promise<AboutPage> {
    const [row, socialLinks, experienceItems, skills] = await Promise.all([
        loadProfileRow(),
        loadSocialLinks(),
        loadExperience(),
        loadSkills(),
    ]);

    return {
        about: await loadAbout(row),
        experience: experienceItems,
        skills,
        contact: buildContact(row, socialLinks),
    };
}
