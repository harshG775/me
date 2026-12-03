import { z } from "zod";

import { PROJECT_CATEGORIES } from "#/lib/portfolio/constants";

const httpUrl = z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), "Enter a full http(s) URL");

/** A site-relative path such as `/covers/a.png`, or a full http(s) URL. Empty means none. */
const imageUrl = z
    .string()
    .trim()
    .refine(
        (value) => value === "" || /^\/[^\s/]/.test(value) || /^https?:\/\/\S+$/.test(value),
        "Use a /path or a full http(s) URL",
    );

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "My Project: v2!" -> "my-project-v2". */
export function slugify(value: string) {
    return value
        .toLowerCase()
        .normalize("NFKD")
        .replace(new RegExp("[\u0300-\u036f]", "g"), "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
}

/** Shared by the edit form and the server functions, so both enforce the same rules. */
export const projectInputSchema = z.object({
    category: z.enum(PROJECT_CATEGORIES),
    title: z.string().trim().min(1, "Title is required").max(120),
    /** Empty means the project has no case-study page. */
    slug: z
        .string()
        .trim()
        .max(80)
        .refine((value) => value === "" || SLUG_PATTERN.test(value), "Use lowercase letters, numbers and hyphens"),
    /** Kept as text because it comes from an input; empty means no year. */
    year: z
        .string()
        .trim()
        .refine((value) => value === "" || /^(19|20)\d{2}$/.test(value), "Enter a four-digit year"),
    role: z.string().trim().max(120),
    description: z.string().trim().min(1, "Description is required").max(500),
    detail: z.string().trim().max(1000),
    result: z.string().trim().max(500),
    body: z.string().max(30000),
    coverUrl: imageUrl,
    stack: z.array(z.string().trim().min(1)).max(20),
    href: httpUrl,
    repoUrl: httpUrl,
    isFeatured: z.boolean(),
    isPublished: z.boolean(),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export const emptyProject: ProjectInput = {
    category: "Personal",
    title: "",
    slug: "",
    year: "",
    role: "",
    description: "",
    detail: "",
    result: "",
    body: "",
    coverUrl: "",
    stack: [],
    href: "",
    repoUrl: "",
    isFeatured: false,
    isPublished: true,
};

export type SaveResult = { ok: true } | { ok: false; message: string };
