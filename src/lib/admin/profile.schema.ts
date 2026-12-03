import { z } from "zod";

const text = (label: string, max = 200) => z.string().trim().min(1, `${label} is required`).max(max);

/** A site-relative path such as `/profile.png`, or a full http(s) URL. */
const assetUrl = (label: string) =>
    z
        .string()
        .trim()
        .min(1, `${label} is required`)
        .refine(
            (value) => /^\/[^\s/]/.test(value) || /^https?:\/\/\S+$/.test(value),
            "Use a /path or a full http(s) URL",
        );

/** Shared by the profile form and the server function. */
export const profileInputSchema = z.object({
    name: text("Name", 60),
    fullName: text("Full name", 80),
    email: z.email("Enter a valid email address"),
    location: text("Location", 80),
    avatarUrl: assetUrl("Profile image"),
    logoUrl: assetUrl("Logo"),
    resumeUrl: assetUrl("Resume"),

    taglinePrefix: text("Tagline start", 80),
    taglineEmphasis: text("Emphasised word", 40),
    taglineSuffix: text("Tagline end", 80),
    taglineBadge: text("Badge", 40),
    subtext: text("Subtext", 160),

    aboutParagraphs: z.array(z.string().trim().min(1)).min(1, "Add at least one paragraph").max(8),

    contactHeading: text("Heading", 80),
    contactBody: text("Text", 400),
    footerTagline: text("Footer tagline", 160),

    metaTitle: z.string().trim().max(70),
    metaDescription: z.string().trim().max(200),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;
