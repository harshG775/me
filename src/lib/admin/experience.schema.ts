import { z } from "zod";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** "2025-06" (the value of `<input type="month">`) -> epoch ms of the first of that month, UTC. */
export const monthToMs = (month: string) => {
    const [year, monthNumber] = month.split("-").map(Number);
    return Date.UTC(year as number, (monthNumber as number) - 1, 1);
};

export const msToMonth = (ms: number | Date) => new Date(ms).toISOString().slice(0, 7);

export const experienceFieldsSchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(120),
    company: z.string().trim().min(1, "Company is required").max(120),
    location: z.string().trim().max(120),
    kind: z.string().trim().max(60),
    startDate: z.string().regex(MONTH_PATTERN, "Pick a start month"),
    isCurrent: z.boolean(),
    /** Empty while the role is current. */
    endDate: z.string(),
    bullets: z.array(z.string().trim().min(1)).max(12),
});

export function checkDates(value: { startDate: string; isCurrent: boolean; endDate: string }, ctx: z.RefinementCtx) {
    if (value.isCurrent) return;
    if (!MONTH_PATTERN.test(value.endDate)) {
        ctx.addIssue({
            code: "custom",
            path: ["endDate"],
            message: "Pick an end month, or mark this as your current role",
        });
    } else if (value.endDate < value.startDate) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: "The end must not be before the start" });
    }
}

/** Shared by the edit form and the server functions. */
export const experienceInputSchema = experienceFieldsSchema.superRefine(checkDates);

export type ExperienceInput = z.infer<typeof experienceInputSchema>;

export const emptyExperience: ExperienceInput = {
    title: "",
    company: "",
    location: "",
    kind: "",
    startDate: "",
    isCurrent: false,
    endDate: "",
    bullets: [],
};
