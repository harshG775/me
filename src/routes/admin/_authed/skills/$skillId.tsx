import { createFileRoute, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { getSkill, updateSkill } from "#/lib/admin/skill.functions";
import type { SkillInput } from "#/lib/admin/skill.schema";

import { SkillForm } from "./-components/skill-form";
import { FormSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/skills/$skillId")({
    pendingComponent: FormSkeleton,
    loader: async ({ params }) => {
        const row = await getSkill({ data: { id: params.skillId } });
        if (!row) throw notFound();
        return row;
    },
    notFoundComponent: () => <p className="text-sm text-muted-foreground">That skill group no longer exists.</p>,
    component: EditSkillPage,
});

function EditSkillPage() {
    const row = Route.useLoaderData();
    const update = useServerFn(updateSkill);
    const router = useRouter();
    const navigate = useNavigate();

    async function onSubmit(values: SkillInput) {
        try {
            await update({ data: { id: row.id, values } });
            await router.invalidate();
            toast.success("Skill group saved");
            await navigate({ to: "/admin/skills" });
        } catch {
            toast.error("Could not save the skill group. Check the fields and try again.");
        }
    }

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Edit skill group</h1>
            <SkillForm
                key={row.id}
                defaultValues={{ label: row.label, items: row.items, usedIn: row.usedIn ?? "" }}
                submitLabel="Save changes"
                onSubmit={onSubmit}
            />
        </section>
    );
}
