import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { createExperience } from "#/lib/admin/experience.functions";
import { emptyExperience, type ExperienceInput } from "#/lib/admin/experience.schema";

import { ExperienceForm } from "./-components/experience-form";

export const Route = createFileRoute("/admin/_authed/experience/new")({ component: NewExperiencePage });

function NewExperiencePage() {
    const create = useServerFn(createExperience);
    const router = useRouter();
    const navigate = useNavigate();

    async function onSubmit(values: ExperienceInput) {
        try {
            await create({ data: values });
            await router.invalidate();
            toast.success("Role created");
            await navigate({ to: "/admin/experience" });
        } catch {
            toast.error("Could not save the role. Check the fields and try again.");
        }
    }

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">New role</h1>
            <ExperienceForm defaultValues={emptyExperience} submitLabel="Create role" onSubmit={onSubmit} />
        </section>
    );
}
