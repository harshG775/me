import { PUBLIC_STALE_TIME } from "#/lib/portfolio/constants";
import { createFileRoute } from "@tanstack/react-router";

import * as m from "motion/react-m";

import { ExperienceNotes } from "#/components/site/experience-list";
import { Hero } from "#/components/site/hero";
import { ProjectRail } from "#/components/site/project-row";
import { revealProps } from "#/components/site/reveal";
import { Container, Section, SectionHeading } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { socialMeta } from "#/components/site/social";
import { getHomePage } from "#/lib/portfolio/portfolio.functions";
import { seo } from "#/lib/seo";

export const Route = createFileRoute("/_site/")({
    staleTime: PUBLIC_STALE_TIME,
    preloadStaleTime: PUBLIC_STALE_TIME,
    loader: () => getHomePage(),
    head: ({ loaderData }) => {
        if (!loaderData) return {};
        const { seo: page, hero } = loaderData;

        return {
            meta: [...seo(page)],
            links: [{ rel: "canonical", href: page.url }],
            scripts: [
                {
                    type: "application/ld+json",
                    children: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Person",
                        name: hero.avatarAlt,
                        url: page.url,
                        image: page.image,
                        description: page.description,
                        sameAs: page.sameAs,
                    }),
                },
            ],
        };
    },
    component: HomePage,
});

const moreLink = "text-sm text-muted-foreground transition-colors hover:text-primary dark:hover:text-sidebar-primary";

const ctaClass = "group flex-1 px-6 py-1 text-center sm:px-10";

function HomePage() {
    const { hero, intro, projects, experience, contact } = Route.useLoaderData();

    return (
        <main id="top">
            <Hero hero={hero} intro={intro} />

            <Container size="wide">
                {/* Projects and roles side by side, like the reference's writing list and its notes column. */}
                <div className="grid gap-x-16 gap-y-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                    <m.section id="work" aria-labelledby="work-heading" className="scroll-mt-20" {...revealProps}>
                        <SectionHeading
                            id="work"
                            title="Things I've built"
                            action={
                                <SiteLink href="/projects" className={moreLink}>
                                    All projects
                                </SiteLink>
                            }
                        />
                        <div className="mt-6">
                            <ProjectRail projects={projects} />
                        </div>
                    </m.section>

                    <m.section
                        id="experience"
                        aria-labelledby="experience-heading"
                        className="scroll-mt-20 lg:border-l lg:pl-12"
                        {...revealProps}
                    >
                        <SectionHeading
                            id="experience"
                            title="Where I've worked"
                            action={
                                <SiteLink href="/about" className={moreLink}>
                                    Full story
                                </SiteLink>
                            }
                        />
                        <div className="mt-8">
                            <ExperienceNotes items={experience} />
                        </div>
                    </m.section>
                </div>

                <Section id="contact" title={contact.heading} centered>
                    <p className="mx-auto max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {contact.body}
                    </p>
                    <div className="mx-auto mt-10 flex max-w-xl items-stretch justify-center divide-x">
                        <a href={`mailto:${contact.email}`} className={ctaClass}>
                            <span className="block font-heading text-lg transition-colors group-hover:text-primary dark:group-hover:text-sidebar-primary">
                                Send an email
                            </span>
                            <span className="block font-heading text-sm text-muted-foreground italic">
                                {contact.email}
                            </span>
                        </a>
                        <SiteLink href={hero.resumeUrl} className={ctaClass}>
                            <span className="block font-heading text-lg transition-colors group-hover:text-primary dark:group-hover:text-sidebar-primary">
                                Read my resume
                            </span>
                            <span className="block font-heading text-sm text-muted-foreground italic">
                                View or download
                            </span>
                        </SiteLink>
                    </div>
                    <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-heading text-base text-muted-foreground">
                        {contact.socialLinks.map(({ platform, url }) => (
                            <li key={platform} className="flex items-center gap-x-3">
                                <SiteLink href={url} className="transition-colors hover:text-foreground">
                                    {socialMeta[platform].label} &#8599;
                                </SiteLink>
                                <span aria-hidden="true">&middot;</span>
                            </li>
                        ))}
                        <li>{contact.location}</li>
                    </ul>
                </Section>
            </Container>
        </main>
    );
}
