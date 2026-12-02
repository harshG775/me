import { createFileRoute } from "@tanstack/react-router";

import { ExperienceList } from "#/components/site/experience-list";
import { Container, Eyebrow, Section } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { getAboutPage } from "#/lib/portfolio/portfolio.functions";

export const Route = createFileRoute("/_site/about")({
    loader: () => getAboutPage(),
    head: () => ({ meta: [{ title: "About" }] }),
    component: AboutPage,
});

function AboutPage() {
    const { about, experience, skills, contact } = Route.useLoaderData();

    return (
        <main>
            <Container className="pt-16 pb-6 sm:pt-24">
                <Eyebrow className="reveal">About</Eyebrow>
                <h1
                    className="reveal mt-2 font-heading text-4xl sm:text-6xl"
                    style={{ "--i": 1 } as React.CSSProperties}
                >
                    A bit about me
                </h1>
                <div
                    className="reveal mt-8 space-y-5 text-lg leading-relaxed sm:text-xl"
                    style={{ "--i": 2 } as React.CSSProperties}
                >
                    {about.paragraphs.map((paragraph, index) => (
                        <p key={paragraph} className={index > 0 ? "text-muted-foreground" : undefined}>
                            {paragraph}
                        </p>
                    ))}
                </div>

                <Section id="experience" eyebrow="Experience" title="Where I've worked">
                    <ExperienceList items={experience} showBullets />
                </Section>

                <Section id="skills" eyebrow="Skills" title="What I work with">
                    <dl className="border-b">
                        {skills.map((group) => (
                            <div
                                key={group.label}
                                className="grid gap-x-8 gap-y-1 border-t py-5 sm:grid-cols-[10rem_1fr]"
                            >
                                <dt className="font-mono text-xs leading-6 tracking-wider text-muted-foreground uppercase">
                                    {group.label}
                                </dt>
                                <dd>
                                    <p className="text-lg leading-snug">{group.items.join(", ")}</p>
                                    {group.usedIn && (
                                        <p className="mt-1 text-sm text-muted-foreground">Used in {group.usedIn}</p>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Section>

                {about.education.length > 0 && (
                    <Section id="education" eyebrow="Education" title="Where I studied">
                        <ul className="space-y-3 border-t pt-5 text-base leading-relaxed">
                            {about.education.map((entry) => (
                                <li key={entry}>{entry}</li>
                            ))}
                        </ul>
                    </Section>
                )}

                <Section id="contact" eyebrow="Contact" title={contact.heading}>
                    <p className="max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {contact.body}
                    </p>
                    <a
                        href={`mailto:${contact.email}`}
                        className="mt-6 inline-block font-heading text-3xl underline decoration-1 underline-offset-8 transition-colors hover:text-primary sm:text-4xl"
                    >
                        {contact.email}
                    </a>
                    <p className="mt-4 text-sm text-muted-foreground">
                        {contact.location} &middot;{" "}
                        <SiteLink href="/projects" className="underline underline-offset-4 hover:text-foreground">
                            See my projects
                        </SiteLink>
                    </p>
                </Section>
            </Container>
        </main>
    );
}
