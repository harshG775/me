import { createFileRoute, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { getProject, updateProject } from "#/lib/admin/project.functions";
import type { ProjectInput } from "#/lib/admin/project.schema";

import { ProjectForm } from "./-components/project-form";
import { FormSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/projects/$projectId")({
    pendingComponent: FormSkeleton,
    loader: async ({ params }) => {
        const row = await getProject({ data: { id: params.projectId } });
        if (!row) throw notFound();
        return row;
    },
    notFoundComponent: () => <p className="text-sm text-muted-foreground">That project no longer exists.</p>,
    component: EditProjectPage,
});

function EditProjectPage() {
    const row = Route.useLoaderData();
    const update = useServerFn(updateProject);
    const router = useRouter();
    const navigate = useNavigate();

    async function onSubmit(values: ProjectInput) {
        try {
            const result = await update({ data: { id: row.id, values } });
            if (!result.ok) {
                toast.error(result.message);
                return;
            }
            await router.invalidate();
            toast.success("Project saved");
            await navigate({ to: "/admin/projects" });
        } catch {
            toast.error("Could not save the project. Check the fields and try again.");
        }
    }

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Edit project</h1>
            <ProjectForm
                key={row.id}
                defaultValues={{
                    category: row.category,
                    title: row.title,
                    slug: row.slug ?? "",
                    year: row.year ? String(row.year) : "",
                    role: row.role ?? "",
                    description: row.description,
                    body: row.body,
                    coverUrl: row.coverUrl ?? "",
                    detail: row.detail ?? "",
                    result: row.result ?? "",
                    stack: row.stack,
                    href: row.href ?? "",
                    repoUrl: row.repoUrl ?? "",
                    isFeatured: row.isFeatured,
                    isPublished: row.isPublished,
                }}
                submitLabel="Save changes"
                onSubmit={onSubmit}
            />
        </section>
    );
}
