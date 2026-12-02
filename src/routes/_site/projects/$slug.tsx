import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { Markdown } from "#/components/site/markdown";
import { Container, Eyebrow } from "#/components/site/section";
import { NotFound } from "#/components/not-found";
import { getProjectPage } from "#/lib/portfolio/portfolio.functions";

export const Route = createFileRoute("/_site/projects/$slug")({
    loader: async ({ params }) => {
        const project = await getProjectPage({ data: { slug: params.slug } });
        if (!project) throw notFound();
        return project;
    },
    head: ({ loaderData }) => ({
        meta: loaderData
            ? [
                  { title: loaderData.title },
                  { name: "description", content: loaderData.description },
                  { property: "og:title", content: loaderData.title },
                  { property: "og:description", content: loaderData.description },
                  ...(loaderData.coverUrl ? [{ property: "og:image", content: loaderData.coverUrl }] : []),
              ]
            : [],
    }),
    notFoundComponent: NotFound,
    component: ProjectPage,
});

const metaLinkClass = "underline decoration-1 underline-offset-4 transition-colors hover:text-primary";

function ProjectPage() {
    const project = Route.useLoaderData();

    return (
        <main>
            <Container className="pt-12 pb-6 sm:pt-16">
                <Link
                    to="/projects"
                    className="font-mono text-xs tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary"
                >
                    &larr; All projects
                </Link>

                <article className="mt-10">
                    <Eyebrow className="reveal">
                        {project.category}
                        {project.year ? ` / ${project.year}` : ""}
                    </Eyebrow>
                    <h1
                        className="reveal mt-2 font-heading text-4xl leading-[1.1] sm:text-6xl"
                        style={{ "--i": 1 } as React.CSSProperties}
                    >
                        {project.title}
                    </h1>
                    <p
                        className="reveal mt-4 max-w-prose text-lg leading-relaxed text-muted-foreground sm:text-xl"
                        style={{ "--i": 2 } as React.CSSProperties}
                    >
                        {project.description}
                    </p>

                    <dl
                        className="reveal mt-8 grid gap-x-8 gap-y-4 border-y py-5 text-sm sm:grid-cols-3"
                        style={{ "--i": 3 } as React.CSSProperties}
                    >
                        {project.role && (
                            <div>
                                <dt className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                                    Role
                                </dt>
                                <dd className="mt-1">{project.role}</dd>
                            </div>
                        )}
                        {project.stack.length > 0 && (
                            <div className="sm:col-span-2">
                                <dt className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                                    Stack
                                </dt>
                                <dd className="mt-1">{project.stack.join(", ")}</dd>
                            </div>
                        )}
                        {(project.href || project.repoUrl) && (
                            <div>
                                <dt className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                                    Links
                                </dt>
                                <dd className="mt-1 flex gap-4">
                                    {project.href && (
                                        <a
                                            href={project.href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={metaLinkClass}
                                        >
                                            Live site &#8599;
                                        </a>
                                    )}
                                    {project.repoUrl && (
                                        <a
                                            href={project.repoUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={metaLinkClass}
                                        >
                                            Source &#8599;
                                        </a>
                                    )}
                                </dd>
                            </div>
                        )}
                    </dl>

                    {project.coverUrl && (
                        <img
                            src={project.coverUrl}
                            alt=""
                            className="mt-10 w-full rounded-lg border bg-muted object-cover"
                        />
                    )}

                    {(project.detail || project.result) && (
                        <div className="mt-10 grid gap-8 sm:grid-cols-2">
                            {project.detail && (
                                <div className="border-t pt-4">
                                    <Eyebrow>The problem</Eyebrow>
                                    <p className="mt-2 leading-relaxed">{project.detail}</p>
                                </div>
                            )}
                            {project.result && (
                                <div className="border-t border-primary pt-4">
                                    <Eyebrow>The result</Eyebrow>
                                    <p className="mt-2 font-medium leading-relaxed text-primary">{project.result}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {project.body && (
                        <div className="mt-12">
                            <Markdown>{project.body}</Markdown>
                        </div>
                    )}
                </article>

                {(project.previous || project.next) && (
                    <nav aria-label="More projects" className="mt-16 grid gap-6 border-t pt-8 sm:grid-cols-2">
                        <div>
                            {project.previous && (
                                <Link
                                    to="/projects/$slug"
                                    params={{ slug: project.previous.slug }}
                                    className="group block"
                                >
                                    <Eyebrow>&larr; Previous</Eyebrow>
                                    <span className="mt-1 block font-heading text-xl transition-colors group-hover:text-primary">
                                        {project.previous.title}
                                    </span>
                                </Link>
                            )}
                        </div>
                        <div className="sm:text-right">
                            {project.next && (
                                <Link to="/projects/$slug" params={{ slug: project.next.slug }} className="group block">
                                    <Eyebrow>Next &rarr;</Eyebrow>
                                    <span className="mt-1 block font-heading text-xl transition-colors group-hover:text-primary">
                                        {project.next.title}
                                    </span>
                                </Link>
                            )}
                        </div>
                    </nav>
                )}
            </Container>
        </main>
    );
}
