import { PUBLIC_STALE_TIME } from "#/lib/portfolio/constants";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ProjectList } from "#/components/site/project-row";
import { Container, PageTag } from "#/components/site/section";
import { getProjects } from "#/lib/portfolio/portfolio.functions";
import { cn } from "cn";

export const Route = createFileRoute("/_site/projects/")({
    staleTime: PUBLIC_STALE_TIME,
    preloadStaleTime: PUBLIC_STALE_TIME,
    loader: () => getProjects(),
    head: () => ({ meta: [{ title: "Projects" }] }),
    component: ProjectsPage,
});

const ALL = "All";

function ProjectsPage() {
    const projects = Route.useLoaderData();
    const [category, setCategory] = useState(ALL);

    const categories = [ALL, ...new Set(projects.map((project) => project.category))];
    const visible = category === ALL ? projects : projects.filter((project) => project.category === category);

    return (
        <main>
            <Container className="pt-16 pb-6 sm:pt-24">
                <PageTag className="reveal">Projects</PageTag>
                <h1
                    className="reveal mt-2 font-sans text-3xl font-medium tracking-tight sm:text-4xl"
                    style={{ "--i": 1 } as React.CSSProperties}
                >
                    Selected work
                </h1>
                <p
                    className="reveal mt-4 max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg"
                    style={{ "--i": 2 } as React.CSSProperties}
                >
                    Production platforms, side projects and open-source experiments.
                </p>

                {categories.length > 2 && (
                    <div role="group" aria-label="Filter by category" className="mt-8 flex flex-wrap gap-2">
                        {categories.map((name) => (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={category === name}
                                onClick={() => setCategory(name)}
                                className={cn(
                                    "rounded-full border px-3 py-1 text-sm transition-colors",
                                    category === name
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:text-foreground",
                                )}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                )}

                <div className="mt-10">
                    {visible.length === 0 ? (
                        <p className="text-muted-foreground">No projects here yet.</p>
                    ) : (
                        <ProjectList projects={visible} />
                    )}
                </div>
            </Container>
        </main>
    );
}
