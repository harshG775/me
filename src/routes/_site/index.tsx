import { createFileRoute } from "@tanstack/react-router";

import { ExperienceList } from "#/components/site/experience-list";
import { Hero } from "#/components/site/hero";
import { ProjectList } from "#/components/site/project-row";
import { Container, Section } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { socialMeta } from "#/components/site/social";
import { getHomePage } from "#/lib/portfolio/portfolio.functions";
import { seo } from "#/lib/seo";

export const Route = createFileRoute("/_site/")({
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

const moreLink =
    "font-mono text-xs tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary";

function HomePage() {
    const { hero, intro, projects, experience, contact } = Route.useLoaderData();

    return (
        <main id="top">
            <Hero hero={hero} intro={intro} />

            <Container>
                <Section
                    id="work"
                    eyebrow="Selected work"
                    title="Things I've built"
                    action={
                        <SiteLink href="/projects" className={moreLink}>
                            All projects &rarr;
                        </SiteLink>
                    }
                >
                    <ProjectList projects={projects} />
                </Section>

                <Section
                    id="experience"
                    eyebrow="Experience"
                    title="Where I've worked"
                    action={
                        <SiteLink href="/about" className={moreLink}>
                            Full story &rarr;
                        </SiteLink>
                    }
                >
                    <ExperienceList items={experience} />
                </Section>

                <Section id="contact" eyebrow="Contact" title={contact.heading} centered>
                    <p className="mx-auto max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {contact.body}
                    </p>
                    <a
                        href={`mailto:${contact.email}`}
                        className="mt-6 inline-block font-heading text-3xl underline decoration-1 underline-offset-8 transition-colors hover:text-primary sm:text-4xl"
                    >
                        {contact.email}
                    </a>
                    <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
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
