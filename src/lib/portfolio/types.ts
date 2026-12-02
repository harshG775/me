import type { SocialPlatform } from "./constants";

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

export type SiteMeta = { title: string; description?: string };

/** Site-wide data used by the header and footer on every public page. */
export type SiteChrome = {
    name: string;
    logoUrl: string;
    nav: { label: string; href: string }[];
    footer: { tagline: string; email: string; resumeUrl: string; socialLinks: SocialLink[] };
    meta: SiteMeta;
};

export type ExperienceItem = {
    index: string;
    title: string;
    subtitle: string;
    meta?: string;
    date: string;
    bullets: string[];
    isCurrent: boolean;
};

export type SkillGroup = { label: string; items: string[]; usedIn?: string };

export type Project = {
    index: string;
    /** Set when the project has its own case-study page. */
    slug?: string;
    category: string;
    title: string;
    description: string;
    year?: number;
    role?: string;
    coverUrl?: string;
    /** The problem the project solved. */
    detail?: string;
    result?: string;
    stack: string[];
    /** Live site. */
    href?: string;
    repoUrl?: string;
    isFeatured: boolean;
};

export type ProjectLink = { slug: string; title: string };

export type ProjectPage = Project & {
    /** Markdown. */
    body: string;
    previous?: ProjectLink;
    next?: ProjectLink;
};

/** What a page needs to describe itself to search engines and link previews. */
export type HomeSeo = {
    title: string;
    description?: string;
    /** Absolute URL of the home page. */
    url: string;
    /** Absolute URL of the share image. */
    image: string;
    siteName: string;
    /** Profile URLs for structured data. */
    sameAs: string[];
};

export type HomePage = {
    seo: HomeSeo;
    hero: Hero;
    intro?: string;
    projects: Project[];
    experience: ExperienceItem[];
    contact: Contact;
};

export type AboutPage = {
    about: About;
    experience: ExperienceItem[];
    skills: SkillGroup[];
    contact: Contact;
};
