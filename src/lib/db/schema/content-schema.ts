import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

const nowMs = sql`(cast(unixepoch('subsecond') * 1000 as integer))`;

const id = () =>
    text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID());

const createdAt = () => integer("created_at", { mode: "timestamp_ms" }).default(nowMs).notNull();

const updatedAt = () =>
    integer("updated_at", { mode: "timestamp_ms" })
        .default(nowMs)
        .$onUpdate(() => new Date())
        .notNull();

export const POST_STATUSES = ["draft", "published"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export const PROJECT_CATEGORIES = ["Professional", "Personal", "Open source"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const post = sqliteTable(
    "post",
    {
        id: id(),
        slug: text("slug").notNull().unique(),
        title: text("title").notNull(),
        excerpt: text("excerpt").notNull().default(""),
        /** Markdown source. */
        content: text("content").notNull().default(""),
        /** R2 object key of the cover image. */
        coverImage: text("cover_image"),
        status: text("status", { enum: POST_STATUSES }).notNull().default("draft"),
        publishedAt: integer("published_at", { mode: "timestamp_ms" }),
        createdAt: createdAt(),
        updatedAt: updatedAt(),
    },
    (table) => [index("post_status_published_at_idx").on(table.status, table.publishedAt)],
);

export const tag = sqliteTable("tag", {
    id: id(),
    name: text("name").notNull().unique(),
    slug: text("slug").notNull().unique(),
});

export const postTag = sqliteTable(
    "post_tag",
    {
        postId: text("post_id")
            .notNull()
            .references(() => post.id, { onDelete: "cascade" }),
        tagId: text("tag_id")
            .notNull()
            .references(() => tag.id, { onDelete: "cascade" }),
    },
    (table) => [primaryKey({ columns: [table.postId, table.tagId] }), index("post_tag_tag_id_idx").on(table.tagId)],
);

export const project = sqliteTable(
    "project",
    {
        id: id(),
        category: text("category", { enum: PROJECT_CATEGORIES }).notNull(),
        title: text("title").notNull(),
        description: text("description").notNull(),
        detail: text("detail"),
        result: text("result"),
        stack: text("stack"),
        href: text("href"),
        isFeatured: integer("is_featured", { mode: "boolean" }).notNull().default(false),
        isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: createdAt(),
        updatedAt: updatedAt(),
    },
    (table) => [index("project_sort_order_idx").on(table.sortOrder)],
);

export const experience = sqliteTable(
    "experience",
    {
        id: id(),
        title: text("title").notNull(),
        company: text("company").notNull(),
        location: text("location"),
        /** Free-form label such as "Internship" or "Current role". */
        kind: text("kind"),
        startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
        /** Null means the role is current. */
        endDate: integer("end_date", { mode: "timestamp_ms" }),
        bullets: text("bullets", { mode: "json" })
            .$type<string[]>()
            .notNull()
            .$defaultFn(() => []),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: createdAt(),
        updatedAt: updatedAt(),
    },
    (table) => [index("experience_sort_order_idx").on(table.sortOrder)],
);

export const skill = sqliteTable(
    "skill",
    {
        id: id(),
        label: text("label").notNull(),
        items: text("items").notNull(),
        usedIn: text("used_in"),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: createdAt(),
        updatedAt: updatedAt(),
    },
    (table) => [index("skill_sort_order_idx").on(table.sortOrder)],
);

/** Key/value JSON blobs for the single-instance sections: hero, about, contact, header, footer. */
export const siteContent = sqliteTable("site_content", {
    key: text("key").primaryKey(),
    value: text("value", { mode: "json" }).$type<unknown>().notNull(),
    updatedAt: updatedAt(),
});

export const media = sqliteTable("media", {
    id: id(),
    /** R2 object key. */
    key: text("key").notNull().unique(),
    filename: text("filename").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    createdAt: createdAt(),
});
