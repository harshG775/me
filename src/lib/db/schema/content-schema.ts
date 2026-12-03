import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { createdAt, id, updatedAt } from "./columns";

export const POST_STATUSES = ["draft", "published"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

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

export const media = sqliteTable("media", {
    id: id(),
    /** R2 object key. */
    key: text("key").notNull().unique(),
    filename: text("filename").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    createdAt: createdAt(),
});
