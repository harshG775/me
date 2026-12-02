import { useForm } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { z } from "zod";

import { FormField } from "#/components/admin/form-field";
import { StringListInput } from "#/components/admin/string-list-input";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { skillInputSchema, type SkillInput } from "#/lib/admin/skill.schema";

/** Empty rows are allowed while editing and dropped on submit. */
const formSchema = skillInputSchema.extend({ items: z.array(z.string()) });

type SkillFormProps = {
    defaultValues: SkillInput;
    submitLabel: string;
    onSubmit: (values: SkillInput) => Promise<void>;
};

export function SkillForm({ defaultValues, submitLabel, onSubmit }: SkillFormProps) {
    const form = useForm({
        defaultValues,
        validators: {
            onSubmit: formSchema.refine((value) => value.items.some((item) => item.trim()), {
                path: ["items"],
                message: "Add at least one skill",
            }),
        },
        onSubmit: async ({ value }) => {
            await onSubmit({ ...value, items: value.items.map((item) => item.trim()).filter(Boolean) });
        },
    });

    return (
        <form
            className="max-w-2xl space-y-6"
            onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                void form.handleSubmit();
            }}
        >
            <form.Field name="label">
                {(field) => (
                    <FormField
                        label="Group name"
                        htmlFor={field.name}
                        hint='e.g. "Front end" or "Tools".'
                        error={field.state.meta.errors[0]?.message}
                    >
                        <Input
                            id={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => field.handleChange(event.target.value)}
                        />
                    </FormField>
                )}
            </form.Field>

            <form.Field name="items">
                {(field) => (
                    <FormField label="Skills" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                        <StringListInput
                            value={field.state.value}
                            onChange={field.handleChange}
                            itemLabel="skill"
                            addLabel="Add skill"
                            placeholder="e.g. TypeScript"
                        />
                    </FormField>
                )}
            </form.Field>

            <form.Field name="usedIn">
                {(field) => (
                    <FormField
                        label="Used in"
                        htmlFor={field.name}
                        hint="Optional. Shown as “Used in …” under the group."
                        error={field.state.meta.errors[0]?.message}
                    >
                        <Input
                            id={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => field.handleChange(event.target.value)}
                        />
                    </FormField>
                )}
            </form.Field>

            <div className="flex gap-3">
                <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving…" : submitLabel}
                        </Button>
                    )}
                </form.Subscribe>
                <Button variant="ghost" nativeButton={false} render={<Link to="/admin/skills" />}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}
