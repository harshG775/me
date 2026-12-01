import { z } from "zod";

/** Shapes of the single-instance sections stored as JSON in `site_content`. */
export const heroSchema = z.object({
    profileImage: z.object({ src: z.string(), alt: z.string() }),
    name: z.string(),
    tagline: z.object({ prefix: z.string(), emphasis: z.string(), suffix: z.string(), badge: z.string() }),
    subtext: z.string(),
    links: z.object({ github: z.string(), linkedin: z.string(), email: z.string(), resume: z.string() }),
});

export const aboutSchema = z.object({
    paragraphs: z.array(z.string()),
    education: z.array(z.string()),
});

export const contactSchema = z.object({
    heading: z.string(),
    body: z.string(),
    email: z.string(),
    linkedin: z.string(),
    github: z.string(),
    location: z.string(),
});

export const headerSchema = z.object({
    logo: z.object({ src: z.string(), alt: z.string(), href: z.string() }),
    nav: z.array(z.object({ label: z.string(), href: z.string() })),
});

export const footerSchema = z.object({
    name: z.string(),
    tagline: z.string(),
    links: z.object({
        github: z.string(),
        linkedin: z.string(),
        email: z.string(),
        resume: z.string(),
        sitemap: z.string(),
    }),
});

export const siteContentSchemas = {
    hero: heroSchema,
    about: aboutSchema,
    contact: contactSchema,
    header: headerSchema,
    footer: footerSchema,
} as const;

export type SiteContentKey = keyof typeof siteContentSchemas;

export type Hero = z.infer<typeof heroSchema>;
export type About = z.infer<typeof aboutSchema>;
export type Contact = z.infer<typeof contactSchema>;
export type Header = z.infer<typeof headerSchema>;
export type Footer = z.infer<typeof footerSchema>;

export type ExperienceItem = {
    index: string;
    title: string;
    subtitle: string;
    meta?: string;
    date: string;
    bullets: string[];
    defaultExpanded?: boolean;
};

export type SkillGroup = { label: string; items: string; usedIn?: string };

export type WorkRow = {
    index: string;
    category: string;
    title: string;
    description: string;
    result?: string;
    detail?: string;
    stack?: string;
    href?: string;
};
