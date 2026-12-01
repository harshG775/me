import type { SocialPlatform } from "#/lib/db/schema";

/** What the public pages render. Built from the database rows in `portfolio.server.ts`. */
export type { SocialPlatform };

export type SocialLink = { platform: SocialPlatform; url: string };

export type Hero = {
    name: string;
    avatarUrl: string;
    avatarAlt: string;
    tagline: { prefix: string; emphasis: string; suffix: string; badge: string };
    subtext: string;
    email: string;
    resumeUrl: string;
    socialLinks: SocialLink[];
};

export type About = { paragraphs: string[]; education: string[] };

export type Contact = {
    heading: string;
    body: string;
    email: string;
    location: string;
    socialLinks: SocialLink[];
};

export type Header = { logoUrl: string; nav: { label: string; href: string }[] };

export type Footer = {
    name: string;
    tagline: string;
    email: string;
    resumeUrl: string;
    socialLinks: SocialLink[];
};

export type SiteMeta = { title: string; description?: string };

export type ExperienceItem = {
    index: string;
    title: string;
    subtitle: string;
    meta?: string;
    date: string;
    bullets: string[];
    defaultExpanded?: boolean;
};

export type SkillGroup = { label: string; items: string[]; usedIn?: string };

export type WorkRow = {
    index: string;
    category: string;
    title: string;
    description: string;
    result?: string;
    detail?: string;
    stack?: string[];
    href?: string;
};
