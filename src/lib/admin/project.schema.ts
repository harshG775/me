import { z } from "zod";

import { PROJECT_CATEGORIES } from "#/lib/portfolio/constants";

/** Shared by the edit form and the server functions, so both enforce the same rules. */
export const projectInputSchema = z.object({
    category: z.enum(PROJECT_CATEGORIES),
    title: z.string().trim().min(1, "Title is required").max(120),
    description: z.string().trim().min(1, "Description is required").max(500),
    detail: z.string().trim().max(1000),
    result: z.string().trim().max(500),
    stack: z.array(z.string().trim().min(1)).max(20),
    href: z
        .string()
        .trim()
        .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), "Enter a full http(s) URL"),
    isFeatured: z.boolean(),
    isPublished: z.boolean(),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export const emptyProject: ProjectInput = {
    category: "Personal",
    title: "",
    description: "",
    detail: "",
    result: "",
    stack: [],
    href: "",
    isFeatured: false,
    isPublished: true,
};
