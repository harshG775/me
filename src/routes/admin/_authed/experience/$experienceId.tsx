import { createFileRoute, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { getExperience, updateExperience } from "#/lib/admin/experience.functions";
import { msToMonth, type ExperienceInput } from "#/lib/admin/experience.schema";

import { ExperienceForm } from "./-components/experience-form";
import { FormSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/experience/$experienceId")({
    pendingComponent: FormSkeleton,
    loader: async ({ params }) => {
        const row = await getExperience({ data: { id: params.experienceId } });
        if (!row) throw notFound();
        return row;
    },
    notFoundComponent: () => <p className="text-sm text-muted-foreground">That role no longer exists.</p>,
    component: EditExperiencePage,
});

function EditExperiencePage() {
    const row = Route.useLoaderData();
    const update = useServerFn(updateExperience);
    const router = useRouter();
    const navigate = useNavigate();

    async function onSubmit(values: ExperienceInput) {
        try {
            await update({ data: { id: row.id, values } });
            await router.invalidate();
            toast.success("Role saved");
            await navigate({ to: "/admin/experience" });
        } catch {
            toast.error("Could not save the role. Check the fields and try again.");
        }
    }

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Edit role</h1>
            <ExperienceForm
                key={row.id}
                defaultValues={{
                    title: row.title,
                    company: row.company,
                    location: row.location ?? "",
                    kind: row.kind ?? "",
                    startDate: msToMonth(row.startDate),
                    isCurrent: row.endDate === null,
                    endDate: row.endDate ? msToMonth(row.endDate) : "",
                    bullets: row.bullets,
                }}
                submitLabel="Save changes"
                onSubmit={onSubmit}
            />
        </section>
    );
}
