import { createFileRoute, getRouteApi } from "@tanstack/react-router";

import { About } from "./-components/sections/about";
import { Contact } from "./-components/sections/contact";
import { Experience } from "./-components/sections/experience";
import { Hero } from "./-components/sections/hero";
import { Skills } from "./-components/sections/skills";
import { Work } from "./-components/sections/work";

const siteRoute = getRouteApi("/_site");

export const Route = createFileRoute("/_site/")({
    head: () => ({
        meta: [
            { title: "Harsh Gaur" },
            {
                name: "description",
                content:
                    "2+ years shipping production platforms: 30+ live tenants, AI-powered support tools, and browser-native products.",
            },
        ],
    }),
    component: HomePage,
});

function HomePage() {
    const { hero, work, experience, about, skills, contact } = siteRoute.useLoaderData();

    return (
        <main id="top" className="pt-12">
            <Hero hero={hero} />
            <Work featured={work.featured} more={work.more} />
            <Experience experience={experience} />
            <About about={about} />
            <Skills skills={skills} />
            <Contact contact={contact} />
        </main>
    );
}
