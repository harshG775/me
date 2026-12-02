import { z } from "zod";

/** Shared by the edit form and the server functions. */
export const skillInputSchema = z.object({
    label: z.string().trim().min(1, "Group name is required").max(80),
    items: z.array(z.string().trim().min(1)).min(1, "Add at least one skill").max(30),
    usedIn: z.string().trim().max(200),
});

export type SkillInput = z.infer<typeof skillInputSchema>;

export const emptySkill: SkillInput = { label: "", items: [], usedIn: "" };
