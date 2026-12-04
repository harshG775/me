import { cn } from "cn";

import { RevealItem } from "#/components/site/reveal";
import { SiteLink } from "#/components/site/site-link";
import type { Project } from "#/lib/portfolio/types";

/** Where a project row leads: its case study, else its live site, else its source. */
function projectTarget(project: Project) {
    if (project.slug) return `/projects/${project.slug}`;
    return project.href ?? project.repoUrl;
}

function RowContent({ project, lead }: { project: Project; lead: boolean }) {
    return (
        <>
            <div className="min-w-0">
                <p className="text-sm text-muted-foreground">
                    {project.category}
                    {project.year ? ` / ${project.year}` : ""}
                </p>
                <h3
                    className={cn(
                        "mt-1.5 font-heading text-2xl transition-colors group-hover:text-primary sm:text-[1.7rem]",
                        // The lead project is set larger, like the newest entry in a list of posts.
                        lead && "sm:text-[2.1rem]",
                    )}
                >
                    {project.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
                {project.result && <p className="mt-2 text-sm font-medium">{project.result}</p>}
            </div>
            <span
                aria-hidden="true"
                className="pt-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            >
                &rarr;
            </span>
        </>
    );
}

const rowClass = "group grid grid-cols-[1fr_auto] gap-x-4 py-6";

export function ProjectRow({ project, index = 0 }: { project: Project; index?: number }) {
    const target = projectTarget(project);

    return (
        <RevealItem className="border-t" index={index}>
            {target ? (
                <SiteLink href={target} className={rowClass}>
                    <RowContent project={project} lead={index === 0} />
                </SiteLink>
            ) : (
                <div className={rowClass}>
                    <RowContent project={project} lead={index === 0} />
                </div>
            )}
        </RevealItem>
    );
}

export function ProjectList({ projects }: { projects: Project[] }) {
    return (
        <ul className="border-b">
            {projects.map((project, index) => (
                <ProjectRow key={project.title} project={project} index={index} />
            ))}
        </ul>
    );
}

function RailContent({ project, lead }: { project: Project; lead: boolean }) {
    return (
        <>
            <div className="flex items-baseline justify-between gap-4">
                <h3
                    className={cn(
                        "font-heading transition-colors group-hover:text-primary dark:group-hover:text-sidebar-primary",
                        lead ? "text-2xl sm:text-[1.7rem]" : "text-xl",
                    )}
                >
                    {project.title}
                </h3>
                {project.year && (
                    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{project.year}</span>
                )}
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{project.category}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
            {project.result && <p className="mt-1.5 text-sm font-medium">{project.result}</p>}
        </>
    );
}

/**
 * The home page's project list: a rail down the left with a numbered stop for each project, the newest first. The
 * rail is drawn in the accent colour and fades out towards the last one. It is static; the animated rail is for the
 * experience timelines (see `rail.tsx`).
 */
export function ProjectRail({ projects }: { projects: Project[] }) {
    return (
        <div className="relative">
            <div
                aria-hidden="true"
                className="absolute top-4 bottom-4 left-3 w-px bg-linear-to-b from-primary via-primary/40 to-transparent dark:from-sidebar-primary dark:via-sidebar-primary/40"
            />
            <ol>
                {projects.map((project, index) => {
                    const target = projectTarget(project);
                    const lead = index === 0;
                    const className = "group grid grid-cols-[1.5rem_1fr] gap-x-5 py-5";
                    const content = (
                        <>
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "relative z-10 mt-1.5 h-5 bg-background text-center font-mono text-[11px] leading-5 text-muted-foreground",
                                    lead && "text-primary dark:text-sidebar-primary",
                                )}
                            >
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0">
                                <RailContent project={project} lead={lead} />
                            </div>
                        </>
                    );

                    return (
                        <RevealItem key={project.title} index={index}>
                            {target ? (
                                <SiteLink href={target} className={className}>
                                    {content}
                                </SiteLink>
                            ) : (
                                <div className={className}>{content}</div>
                            )}
                        </RevealItem>
                    );
                })}
            </ol>
        </div>
    );
}
