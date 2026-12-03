/**
 * Writes `.wrangler/seed.sql` from the static data in `scripts/data/*`.
 * Every statement is `INSERT OR IGNORE` with a stable id, so re-running never overwrites edits made in the admin.
 * Apply it with `pnpm db:seed` (local) or `pnpm db:seed:remote`.
 */
import { mkdirSync, writeFileSync } from "node:fs";

import { about } from "./data/about.ts";
import { contact } from "./data/contact.ts";
import { experience } from "./data/experience.ts";
import { footer } from "./data/footer.ts";
import { header } from "./data/header.ts";
import { hero } from "./data/hero.ts";
import { skills } from "./data/skills.ts";
import { featuredWork, moreWork } from "./data/work.ts";

const META_DESCRIPTION =
    "2+ years shipping production platforms: 30+ live tenants, AI-powered support tools, and browser-native products.";

const text = (value: string | undefined) => (value === undefined ? "NULL" : `'${value.replaceAll("'", "''")}'`);
const json = (value: unknown) => text(JSON.stringify(value));
const list = (value: string, separator: string) => json(value.split(separator).map((part) => part.trim()));

/** The old data repeated these values in several files. Normalising keeps one copy, so they must agree. */
function same(label: string, ...values: string[]) {
    const [first, ...rest] = values;
    if (first === undefined || rest.some((value) => value !== first)) {
        throw new Error(`${label} differs between the data files: ${values.join(" | ")}`);
    }
    return first;
}

const email = same("email", hero.links.email, contact.email, footer.links.email);
const resumeUrl = same("resume", hero.links.resume, footer.links.resume);
const github = same("github", hero.links.github, contact.github, footer.links.github);
const linkedin = same("linkedin", hero.links.linkedin, contact.linkedin, footer.links.linkedin);
const fullName = footer.name;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jun 2025" -> epoch ms of the first day of that month, UTC. */
function parseMonthYear(label: string) {
    const [month, year] = label.trim().split(" ");
    const monthIndex = MONTHS.indexOf(month ?? "");
    if (monthIndex === -1 || !year) throw new Error(`Unrecognised date "${label}"`);
    return Date.UTC(Number(year), monthIndex, 1);
}

const statements: string[] = [];

statements.push(
    `INSERT OR IGNORE INTO profile (id, name, full_name, email, location, avatar_url, logo_url, resume_url, tagline_prefix, tagline_emphasis, tagline_suffix, tagline_badge, subtext, about_paragraphs, contact_heading, contact_body, footer_tagline, meta_title, meta_description) VALUES ('main', ${text(hero.name)}, ${text(fullName)}, ${text(email)}, ${text(contact.location)}, ${text(hero.profileImage.src)}, ${text(header.logo.src)}, ${text(resumeUrl)}, ${text(hero.tagline.prefix)}, ${text(hero.tagline.emphasis)}, ${text(hero.tagline.suffix)}, ${text(hero.tagline.badge)}, ${text(hero.subtext)}, ${json(about.paragraphs)}, ${text(contact.heading)}, ${text(contact.body)}, ${text(footer.tagline)}, ${text(fullName)}, ${text(META_DESCRIPTION)});`,
);

[
    { platform: "github", url: github },
    { platform: "linkedin", url: linkedin },
].forEach((link, position) => {
    statements.push(
        `INSERT OR IGNORE INTO social_link (id, platform, url, sort_order) VALUES (${text(`seed-social-${link.platform}`)}, ${text(link.platform)}, ${text(link.url)}, ${position});`,
    );
});

header.nav.forEach((item, position) => {
    statements.push(
        `INSERT OR IGNORE INTO nav_item (id, label, href, sort_order) VALUES (${text(`seed-nav-${position + 1}`)}, ${text(item.label)}, ${text(item.href)}, ${position});`,
    );
});

// "Degree, Institution (2026 - Expected 2028)" -> columns
const EDUCATION_PATTERN = /^(.+?), (.+) \((\d{4}) - (Expected )?(\d{4})\)$/;
about.education.forEach((entry, position) => {
    const match = EDUCATION_PATTERN.exec(entry);
    if (!match) throw new Error(`Unrecognised education entry "${entry}"`);
    const [, degree, institution, startYear, expected, endYear] = match;
    statements.push(
        `INSERT OR IGNORE INTO education (id, degree, institution, start_year, end_year, is_expected, sort_order) VALUES (${text(`seed-education-${position + 1}`)}, ${text(degree)}, ${text(institution)}, ${startYear}, ${endYear}, ${expected ? 1 : 0}, ${position});`,
    );
});

experience.forEach((item, position) => {
    const [startLabel, endLabel] = item.date.split(" - ");
    if (!startLabel || !endLabel) throw new Error(`Unrecognised date range "${item.date}"`);
    const [kind, location] = item.meta.split(" · ");
    const endDate = endLabel.trim() === "Present" ? "NULL" : parseMonthYear(endLabel);

    statements.push(
        `INSERT OR IGNORE INTO experience (id, title, company, location, kind, start_date, end_date, bullets, sort_order) VALUES (${text(`seed-experience-${position + 1}`)}, ${text(item.title)}, ${text(item.subtitle)}, ${text(location)}, ${text(kind)}, ${parseMonthYear(startLabel)}, ${endDate}, ${json(item.bullets)}, ${position});`,
    );
});

skills.forEach((group, position) => {
    statements.push(
        `INSERT OR IGNORE INTO skill (id, label, items, used_in, sort_order) VALUES (${text(`seed-skill-${position + 1}`)}, ${text(group.label)}, ${list(group.items, ",")}, ${text(group.usedIn)}, ${position});`,
    );
});

[featuredWork, ...moreWork].forEach((item, position) => {
    const stack = item.stack ? list(item.stack, "·") : json([]);
    const year = item.year === undefined ? "NULL" : item.year;
    statements.push(
        `INSERT OR IGNORE INTO project (id, category, title, slug, year, role, description, detail, result, stack, href, repo_url, is_featured, is_published, sort_order) VALUES (${text(`seed-project-${position + 1}`)}, ${text(item.category)}, ${text(item.title)}, ${text(item.slug)}, ${year}, ${text(item.role)}, ${text(item.description)}, ${text(item.detail)}, ${text(item.result)}, ${stack}, ${text(item.href)}, ${text(item.repoUrl)}, ${position === 0 ? 1 : 0}, 1, ${position});`,
    );
});

mkdirSync(".wrangler", { recursive: true });
writeFileSync(".wrangler/seed.sql", `${statements.join("\n")}\n`);
console.log(`Wrote ${statements.length} statements to .wrangler/seed.sql`);
