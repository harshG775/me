import { createFileRoute, Link } from "@tanstack/react-router";

import { getDashboardStats } from "#/lib/admin/dashboard.functions";
import { CardsSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/")({
    pendingComponent: CardsSkeleton,
    loader: () => getDashboardStats(),
    component: Dashboard,
});

function Dashboard() {
    const stats = Route.useLoaderData();

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <dl className="grid gap-4 sm:grid-cols-3">
                <Stat
                    label="Projects"
                    value={stats.projects}
                    detail={`${stats.publishedProjects} published`}
                    to="/admin/projects"
                />
                <Stat label="Roles" value={stats.experiences} to="/admin/experience" />
                <Stat label="Skill groups" value={stats.skills} to="/admin/skills" />
            </dl>
        </section>
    );
}

function Stat({
    label,
    value,
    detail,
    to,
}: {
    label: string;
    value: number;
    detail?: string;
    to: "/admin/projects" | "/admin/experience" | "/admin/skills";
}) {
    return (
        <Link to={to} className="rounded-lg border bg-card p-4 text-card-foreground transition-colors hover:bg-muted">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold">{value}</dd>
            {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
        </Link>
    );
}
