import { z } from "zod";

import { SOCIAL_PLATFORMS } from "#/lib/portfolio/constants";

const httpUrl = z
    .string()
    .trim()
    .regex(/^https?:\/\/\S+$/, "Links must start with http:// or https://");

export const socialLinksSchema = z
    .array(z.object({ platform: z.enum(SOCIAL_PLATFORMS), url: httpUrl }))
    .max(SOCIAL_PLATFORMS.length)
    .refine((links) => new Set(links.map((link) => link.platform)).size === links.length, {
        message: "Each platform can only appear once",
    });

export const navItemsSchema = z
    .array(
        z.object({
            label: z.string().trim().min(1, "Every menu item needs a label").max(40),
            href: z
                .string()
                .trim()
                .regex(/^(#[\w-]+|\/\S*|https?:\/\/\S+)$/, "Use #section, /path or a full http(s) URL"),
        }),
    )
    .max(10);

export const educationSchema = z
    .array(
        z
            .object({
                degree: z.string().trim().min(1, "Every entry needs a degree").max(120),
                institution: z.string().trim().min(1, "Every entry needs an institution").max(120),
                startYear: z.number().int().min(1950).max(2100),
                endYear: z.number().int().min(1950).max(2100).nullable(),
                isExpected: z.boolean(),
            })
            .refine((entry) => entry.endYear === null || entry.endYear >= entry.startYear, {
                message: "An end year can't be before the start year",
            }),
    )
    .max(10);

export type SocialLinksInput = z.infer<typeof socialLinksSchema>;
export type NavItemsInput = z.infer<typeof navItemsSchema>;
export type EducationInput = z.infer<typeof educationSchema>;
