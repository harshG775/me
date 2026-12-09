import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import { PROJECT_CATEGORIES, SOCIAL_PLATFORMS } from "#/lib/portfolio/constants";

import { createdAt, id, sortOrder, stringList, updatedAt } from "./columns";

export const PROFILE_ID = "main";

/**
 * Exactly one row. Holds everything that is a single value on the site: identity, hero copy, contact copy,
 * footer copy, the about text and the default SEO meta. Anything repeated lives in its own table.
 */
export const profile = sqliteTable(
    "profile",
    {
        id: text("id").primaryKey().default(PROFILE_ID),

        /** First name, used in the hero greeting. */
        name: text("name").notNull(),
        fullName: text("full_name").notNull(),
        email: text("email").notNull(),
        location: text("location").notNull(),
        avatarUrl: text("avatar_url").notNull(),
        logoUrl: text("logo_url").notNull(),
        resumeUrl: text("resume_url").notNull(),

        taglinePrefix: text("tagline_prefix").notNull(),
        taglineEmphasis: text("tagline_emphasis").notNull(),
        taglineSuffix: text("tagline_suffix").notNull(),
        taglineBadge: text("tagline_badge").notNull(),
        subtext: text("subtext").notNull(),

        aboutParagraphs: stringList("about_paragraphs"),

        contactHeading: text("contact_heading").notNull(),
        contactBody: text("contact_body").notNull(),
        footerTagline: text("footer_tagline").notNull(),

        metaTitle: text("meta_title"),
        metaDescription: text("meta_description"),

        updatedAt: updatedAt(),
    },
    (table) => [check("profile_singleton", sql`${table.id} = 'main'`)],
);

/** Shown in the hero, the contact section and the footer. Email and resume come from `profile`. */
export const socialLink = sqliteTable("social_link", {
    id: id(),
    platform: text("platform", { enum: SOCIAL_PLATFORMS }).notNull().unique(),
    url: text("url").notNull(),
    sortOrder: sortOrder(),
});

/** Header navigation: in-page anchors such as `#work`. */
export const navItem = sqliteTable("nav_item", {
    id: id(),
    label: text("label").notNull(),
    href: text("href").notNull(),
    sortOrder: sortOrder(),
});

export const education = sqliteTable("education", {
    id: id(),
    degree: text("degree").notNull(),
    institution: text("institution").notNull(),
    startYear: integer("start_year").notNull(),
    endYear: integer("end_year"),
    /** True while the end year is a planned date rather than a completed one. */
    isExpected: integer("is_expected", { mode: "boolean" }).notNull().default(false),
    sortOrder: sortOrder(),
});

export const experience = sqliteTable("experience", {
    id: id(),
    title: text("title").notNull(),
    company: text("company").notNull(),
    location: text("location"),
    /** Free-form label such as "Internship" or "Current role". */
    kind: text("kind"),
    startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
    /** Null means the role is current. */
    endDate: integer("end_date", { mode: "timestamp_ms" }),
    bullets: stringList("bullets"),
    sortOrder: sortOrder(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
});

export const skill = sqliteTable("skill", {
    id: id(),
    label: text("label").notNull(),
    items: stringList("items"),
    usedIn: text("used_in"),
    sortOrder: sortOrder(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
});

export const project = sqliteTable(
    "project",
    {
        id: id(),
        category: text("category", { enum: PROJECT_CATEGORIES }).notNull(),
        title: text("title").notNull(),
        /** URL segment of the case-study page. Null means the project has no page of its own. */
        slug: text("slug").unique(),
        year: integer("year"),
        /** Your role on the project, e.g. "Lead front-end engineer". */
        role: text("role"),
        description: text("description").notNull(),
        /** Markdown for the case-study page. */
        body: text("body").notNull().default(""),
        /** Cover image: a /path or full URL. */
        coverUrl: text("cover_url"),
        /** The problem the project solved. */
        detail: text("detail"),
        result: text("result"),
        stack: stringList("stack"),
        /** Live site. */
        href: text("href"),
        repoUrl: text("repo_url"),
        isFeatured: integer("is_featured", { mode: "boolean" }).notNull().default(false),
        isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
        sortOrder: sortOrder(),
        createdAt: createdAt(),
        updatedAt: updatedAt(),
    },
    (table) => [index("project_sort_order_idx").on(table.sortOrder)],
);

/**
 * Any number of resumes, each the Typst source edited in the admin and the PDF it last compiled to. At most one is
 * published: that one is what `/resume` and `/resume.pdf` show. The PDF is base64 text (about 100 KB) so it needs no
 * extra storage binding; the public site only ever serves these bytes, never compiles.
 */
export const resume = sqliteTable(
    "resume",
    {
        id: id(),
        /** Only shown in the admin, to tell resumes apart (for example "Front-end" or "Full-stack"). */
        name: text("name").notNull(),
        typstSource: text("typst_source").notNull(),
        pdfBase64: text("pdf_base64"),
        isPublished: integer("is_published", { mode: "boolean" }).notNull().default(false),
        createdAt: createdAt(),
        updatedAt: updatedAt(),
    },
    (table) => [
        // A partial unique index: any number of unpublished rows, but only one row can have is_published = 1.
        uniqueIndex("resume_one_published_idx")
            .on(table.isPublished)
            .where(sql`is_published = 1`),
    ],
);
