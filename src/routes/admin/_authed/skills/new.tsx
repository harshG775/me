import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { createSkill } from "#/lib/admin/skill.functions";
import { emptySkill, type SkillInput } from "#/lib/admin/skill.schema";

import { SkillForm } from "./-components/skill-form";

export const Route = createFileRoute("/admin/_authed/skills/new")({ component: NewSkillPage });

function NewSkillPage() {
    const create = useServerFn(createSkill);
    const router = useRouter();
    const navigate = useNavigate();

    async function onSubmit(values: SkillInput) {
        try {
            await create({ data: values });
            await router.invalidate();
            toast.success("Skill group created");
            await navigate({ to: "/admin/skills" });
        } catch {
            toast.error("Could not save the skill group. Check the fields and try again.");
        }
    }

    return (
        <section className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">New skill group</h1>
            <SkillForm defaultValues={emptySkill} submitLabel="Create group" onSubmit={onSubmit} />
        </section>
    );
}
