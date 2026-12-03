import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeftIcon, DownloadIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import { GithubIcon } from "#/components/icons/github-icon";
import { LinkedinIcon } from "#/components/icons/linkedin-icon";
import { Button } from "#/components/ui/button";
import { resumeData } from "#/lib/portfolio/resume-data";

export const Route = createFileRoute("/resume")({
    // The document title doubles as the default file name when saving as PDF from the print dialog.
    head: () => ({
        meta: [{ title: resumeData.metadata.title }, { name: "description", content: resumeData.metadata.description }],
    }),
    component: ResumePage,
});

const hostname = (link: string) => new URL(link).hostname;

function ExternalLinks({ links }: { links: string[] }) {
    return (
        <div className="text-xs">
            {links.map((link) => (
                <a key={link} href={link} className="mr-2 underline" target="_blank" rel="noopener noreferrer">
                    {hostname(link)}
                </a>
            ))}
        </div>
    );
}

function ResumePage() {
    const { name, title, contact, summary, experience, projects, skills, education, certifications } = resumeData;

    return (
        <div className="px-4 py-6 print:p-0">
            <div className="mx-auto mb-4 flex max-w-4xl items-center gap-2 rounded-lg border bg-card px-4 py-3 shadow-lg print:hidden">
                <Button size="lg" nativeButton={false} render={<Link to="/" />}>
                    <ArrowLeftIcon />
                    Go back
                </Button>
                <Button variant="secondary" size="lg" onClick={() => window.print()}>
                    <DownloadIcon />
                    Download
                </Button>
            </div>

            <main className="mx-auto max-w-4xl bg-card p-6 text-sm leading-tight text-card-foreground shadow-lg print:max-w-full print:bg-white print:p-0 print:text-xs print:text-black print:shadow-none">
                <header className="mb-4 flex flex-col gap-1 text-center print:mb-2">
                    <h1 className="text-2xl leading-none font-bold uppercase">{name}</h1>
                    <p className="text-lg font-semibold text-muted-foreground print:text-neutral-700">{title}</p>
                    <div className="flex flex-wrap justify-center gap-2 text-muted-foreground print:gap-1 print:text-neutral-700">
                        <span className="flex items-center gap-1">
                            <MapPinIcon size={12} className="print:hidden" />
                            {contact.location}
                        </span>
                        <span>|</span>
                        <span className="flex items-center gap-1">
                            <PhoneIcon size={12} className="print:hidden" />
                            {contact.phone}
                        </span>
                        <span>|</span>
                        <a href={`mailto:${contact.email}`} className="flex items-center gap-1 hover:underline">
                            <MailIcon size={12} className="print:hidden" />
                            {contact.email}
                        </a>
                        <span>|</span>
                        <a
                            href={`https://${contact.github}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 hover:underline"
                        >
                            <GithubIcon className="print:hidden" />
                            {contact.github}
                        </a>
                        <span>|</span>
                        <a
                            href={`https://${contact.linkedin}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 hover:underline"
                        >
                            <LinkedinIcon className="print:hidden" />
                            {contact.linkedin}
                        </a>
                    </div>
                </header>

                <section className="mb-4 break-inside-avoid">
                    <h2 className="mb-1 text-xl font-semibold">Summary</h2>
                    <p>{summary}</p>
                </section>

                <section className="mb-4">
                    <h2 className="mb-1 text-xl font-semibold">Experience</h2>
                    {experience.map((job) => (
                        <article key={`${job.company}-${job.period}`} className="mb-3 break-inside-avoid">
                            <div className="flex items-center justify-between gap-4">
                                <h3 className="font-semibold">
                                    {job.title} - {job.company}
                                </h3>
                                <p className="shrink-0 text-xs">
                                    {job.period} | {job.location}
                                </p>
                            </div>
                            <ExternalLinks links={job.links} />
                            <ul className="ml-5 list-disc space-y-1">
                                {job.points.slice(0, 3).map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </section>

                <section className="mb-4">
                    <h2 className="mb-1 text-xl font-semibold">Projects</h2>
                    {projects.map((project) => (
                        <article key={project.name} className="mb-2 break-inside-avoid">
                            <div className="flex items-center justify-between gap-4">
                                <h3 className="font-semibold">{project.name}</h3>
                                <ExternalLinks links={project.links} />
                            </div>
                            <p className="mb-1 text-xs">Tech Stack: {project.stack}</p>
                            <ul className="ml-5 list-disc space-y-1">
                                {project.points.slice(0, 2).map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </section>

                <section className="mb-4 break-inside-avoid">
                    <h2 className="mb-1 text-xl font-semibold">Technical Skills</h2>
                    <ul className="ml-5 list-disc space-y-1">
                        {Object.entries(skills).map(([category, items]) => (
                            <li key={category}>
                                <strong className="capitalize">{category}:</strong> {items.join(", ")}
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="mb-4 break-inside-avoid">
                    <h2 className="mb-1 text-xl font-semibold">Education</h2>
                    <ul className="list-inside list-disc space-y-1">
                        {education.map((item) => (
                            <li key={item.degree} className="flex justify-between gap-4">
                                <p>
                                    <strong>{item.degree}</strong>, {item.institution}
                                </p>
                                <span>{item.date}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="break-inside-avoid">
                    <h2 className="mb-1 text-xl font-semibold">Certifications and Training</h2>
                    <ul className="ml-5 list-disc">
                        {certifications.map((cert) => (
                            <li key={cert}>{cert}</li>
                        ))}
                    </ul>
                </section>
            </main>
        </div>
    );
}
