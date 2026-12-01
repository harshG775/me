import { createFileRoute } from "@tanstack/react-router";

import { getDashboardStats } from "#/lib/admin/dashboard.functions";

export const Route = createFileRoute("/admin/_authed/")({
    loader: () => getDashboardStats(),
    component: Dashboard,
});

function Dashboard() {
    const stats = Route.useLoaderData();

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <dl className="grid gap-4 sm:grid-cols-3">
                <Stat label="Published posts" value={stats.published} />
                <Stat label="Draft posts" value={stats.drafts} />
                <Stat label="Projects" value={stats.projects} />
            </dl>
        </section>
    );
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-lg border bg-card p-4 text-card-foreground">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold">{value}</dd>
        </div>
    );
}
