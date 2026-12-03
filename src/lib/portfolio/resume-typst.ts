import { resumeData } from "#/lib/portfolio/resume-data";

/** Escapes text for Typst markup (`#`, `@`, `$`, `_`, `*`, `/` and friends all mean something there). */
const esc = (text: string) => text.replace(/[\\#$@*_`<>[\]~/]/g, "\\$&");

/** A Typst string literal; JSON escaping is a valid subset. */
const str = (text: string) => JSON.stringify(text);

const link = (url: string, label: string) => `#link(${str(url)})[${esc(label)}]`;

const hostLinks = (links: string[]) => links.map((url) => link(url, new URL(url).hostname)).join(" ");

/** The starting point for the admin editor: the static resume data written as a Typst document. */
export function resumeToTypst(data: typeof resumeData = resumeData) {
    const { name, title, contact, summary, experience, projects, skills, education, certifications } = data;

    const bullets = (points: string[]) => points.map((point) => `- ${esc(point)}`).join("\n");

    return `#set document(title: ${str(data.metadata.title)}, author: ${str(name)})
#set page(paper: "a4", margin: (x: 1.3cm, y: 1cm))
#set text(size: 9.5pt)
#set par(leading: 0.5em)
#set block(spacing: 0.55em)
#set list(indent: 0.3em, body-indent: 0.5em, spacing: 0.4em)
#show link: set text(fill: rgb("#1d4ed8"))
#show heading: it => block(
  width: 100%, above: 0.8em, below: 0.5em, stroke: (bottom: 0.6pt), inset: (bottom: 2pt),
  text(size: 11.5pt, weight: "bold", upper(it.body)),
)

#align(center)[
  #text(size: 20pt, weight: "bold")[#upper[${esc(name)}]] \\
  #text(size: 11pt, weight: "semibold")[${esc(title)}] \\
  #text(size: 9pt)[${esc(contact.location)} | ${esc(contact.phone)} | ${link(`mailto:${contact.email}`, contact.email)} | ${link(`https://${contact.github}`, contact.github)} | ${link(`https://${contact.linkedin}`, contact.linkedin)}]
]

= Summary
${esc(summary)}

= Experience
${experience
    .map(
        (
            job,
        ) => `#grid(columns: (1fr, auto), [*${esc(job.title)} - ${esc(job.company)}*], [#text(size: 9pt)[${esc(job.period)} | ${esc(job.location)}]])
#text(size: 9pt)[${hostLinks(job.links)}]
${bullets(job.points.slice(0, 3))}
`,
    )
    .join("\n")}
= Projects
${projects
    .map(
        (
            project,
        ) => `#grid(columns: (1fr, auto), [*${esc(project.name)}*], [#text(size: 9pt)[${hostLinks(project.links)}]])
#text(size: 9pt)[Tech Stack: ${esc(project.stack)}]
${bullets(project.points.slice(0, 2))}
`,
    )
    .join("\n")}
= Technical Skills
${Object.entries(skills)
    .map(
        ([category, items]) =>
            `- *${esc(category.charAt(0).toUpperCase() + category.slice(1))}:* ${esc(items.join(", "))}`,
    )
    .join("\n")}

= Education
${education.map((item) => `- *${esc(item.degree)}*, ${esc(item.institution)} #h(1fr) ${esc(item.date)}`).join("\n")}

= Certifications and Training
${certifications.map((cert) => `- ${esc(cert)}`).join("\n")}
`;
}
