import { SiteLink } from "#/components/site/site-link";
import type { Project } from "#/lib/portfolio/types";

/** Where a project row leads: its case study, else its live site, else its source. */
function projectTarget(project: Project) {
    if (project.slug) return `/projects/${project.slug}`;
    return project.href ?? project.repoUrl;
}

function RowContent({ project }: { project: Project }) {
    return (
        <>
            <span className="pt-1.5 font-mono text-xs text-muted-foreground">{project.index}</span>
            <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    {project.category}
                    {project.year ? ` / ${project.year}` : ""}
                </p>
                <h3 className="mt-1 font-heading text-2xl transition-colors group-hover:text-primary sm:text-[1.7rem]">
                    {project.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
                {project.result && <p className="mt-2 text-sm font-medium">{project.result}</p>}
            </div>
            <span
                aria-hidden="true"
                className="pt-1.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            >
                &rarr;
            </span>
        </>
    );
}

const rowClass = "group grid grid-cols-[2.25rem_1fr_auto] gap-x-4 py-6";

export function ProjectRow({ project }: { project: Project }) {
    const target = projectTarget(project);

    return (
        <li className="border-t">
            {target ? (
                <SiteLink href={target} className={rowClass}>
                    <RowContent project={project} />
                </SiteLink>
            ) : (
                <div className={rowClass}>
                    <RowContent project={project} />
                </div>
            )}
        </li>
    );
}

export function ProjectList({ projects }: { projects: Project[] }) {
    return (
        <ul className="border-b">
            {projects.map((project) => (
                <ProjectRow key={project.title} project={project} />
            ))}
        </ul>
    );
}
