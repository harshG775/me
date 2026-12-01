/**
 * Writes `.wrangler/seed.sql` from the static data in `src/data/portfolio/*`.
 * Every statement is `INSERT OR IGNORE` with a stable id, so re-running never overwrites edits made in the admin.
 * Apply it with `pnpm db:seed` (local) or `pnpm db:seed:remote`.
 */
import { mkdirSync, writeFileSync } from "node:fs";

import { about } from "../src/data/portfolio/about.ts";
import { contact } from "../src/data/portfolio/contact.ts";
import { experience } from "../src/data/portfolio/experience.ts";
import { footer } from "../src/data/portfolio/footer.ts";
import { header } from "../src/data/portfolio/header.ts";
import { hero } from "../src/data/portfolio/hero.ts";
import { skills } from "../src/data/portfolio/skills.ts";
import { featuredWork, moreWork } from "../src/data/portfolio/work.ts";
import { siteContentSchemas } from "../src/lib/portfolio/schemas.ts";

const text = (value: string | undefined) => (value === undefined ? "NULL" : `'${value.replaceAll("'", "''")}'`);
const json = (value: unknown) => text(JSON.stringify(value));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jun 2025" -> epoch ms of the first day of that month, UTC. */
function parseMonthYear(label: string) {
    const [month, year] = label.trim().split(" ");
    const monthIndex = MONTHS.indexOf(month ?? "");
    if (monthIndex === -1 || !year) throw new Error(`Unrecognised date "${label}"`);
    return Date.UTC(Number(year), monthIndex, 1);
}

const statements: string[] = [];

const siteContent = { hero, about, contact, header, footer };
for (const [key, schema] of Object.entries(siteContentSchemas)) {
    const value = schema.parse(siteContent[key as keyof typeof siteContent]);
    statements.push(`INSERT OR IGNORE INTO site_content (key, value) VALUES (${text(key)}, ${json(value)});`);
}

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
        `INSERT OR IGNORE INTO skill (id, label, items, used_in, sort_order) VALUES (${text(`seed-skill-${position + 1}`)}, ${text(group.label)}, ${text(group.items)}, ${text(group.usedIn)}, ${position});`,
    );
});

[featuredWork, ...moreWork].forEach((item, position) => {
    statements.push(
        `INSERT OR IGNORE INTO project (id, category, title, description, detail, result, stack, href, is_featured, is_published, sort_order) VALUES (${text(`seed-project-${position + 1}`)}, ${text(item.category)}, ${text(item.title)}, ${text(item.description)}, ${text(item.detail)}, ${text(item.result)}, ${text(item.stack)}, ${text(item.href)}, ${position === 0 ? 1 : 0}, 1, ${position});`,
    );
});

mkdirSync(".wrangler", { recursive: true });
writeFileSync(".wrangler/seed.sql", `${statements.join("\n")}\n`);
console.log(`Wrote ${statements.length} statements to .wrangler/seed.sql`);
