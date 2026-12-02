import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { createProject } from "#/lib/admin/project.functions";
import { emptyProject, type ProjectInput } from "#/lib/admin/project.schema";

import { ProjectForm } from "./-components/project-form";

export const Route = createFileRoute("/admin/_authed/projects/new")({ component: NewProjectPage });

function NewProjectPage() {
    const create = useServerFn(createProject);
    const router = useRouter();
    const navigate = useNavigate();

    async function onSubmit(values: ProjectInput) {
        try {
            const result = await create({ data: values });
            if (!result.ok) {
                toast.error(result.message);
                return;
            }
            await router.invalidate();
            toast.success("Project created");
            await navigate({ to: "/admin/projects" });
        } catch {
            toast.error("Could not save the project. Check the fields and try again.");
        }
    }

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">New project</h1>
            <ProjectForm defaultValues={emptyProject} submitLabel="Create project" onSubmit={onSubmit} />
        </section>
    );
}
