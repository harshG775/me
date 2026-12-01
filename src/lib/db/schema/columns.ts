import { sql } from "drizzle-orm";
import { integer, text } from "drizzle-orm/sqlite-core";

const nowMs = sql`(cast(unixepoch('subsecond') * 1000 as integer))`;

export const id = () =>
    text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID());

export const createdAt = () => integer("created_at", { mode: "timestamp_ms" }).default(nowMs).notNull();

export const updatedAt = () =>
    integer("updated_at", { mode: "timestamp_ms" })
        .default(nowMs)
        .$onUpdate(() => new Date())
        .notNull();

export const sortOrder = () => integer("sort_order").notNull().default(0);

/** Ordered list of plain strings stored as a JSON array. */
export const stringList = (name: string) =>
    text(name, { mode: "json" })
        .$type<string[]>()
        .notNull()
        .$defaultFn(() => []);
