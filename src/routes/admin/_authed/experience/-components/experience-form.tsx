import { useForm } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { z } from "zod";

import { FormField } from "#/components/admin/form-field";
import { StringListInput } from "#/components/admin/string-list-input";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Switch } from "#/components/ui/switch";
import { checkDates, experienceFieldsSchema, type ExperienceInput } from "#/lib/admin/experience.schema";

/** Empty bullet rows are allowed while editing and dropped on submit. */
const formSchema = experienceFieldsSchema.extend({ bullets: z.array(z.string()) }).superRefine(checkDates);

type ExperienceFormProps = {
    defaultValues: ExperienceInput;
    submitLabel: string;
    onSubmit: (values: ExperienceInput) => Promise<void>;
};

export function ExperienceForm({ defaultValues, submitLabel, onSubmit }: ExperienceFormProps) {
    const form = useForm({
        defaultValues,
        validators: { onSubmit: formSchema },
        onSubmit: async ({ value }) => {
            await onSubmit({
                ...value,
                endDate: value.isCurrent ? "" : value.endDate,
                bullets: value.bullets.map((item) => item.trim()).filter(Boolean),
            });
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
            <div className="grid gap-6 sm:grid-cols-2">
                <form.Field name="title">
                    {(field) => (
                        <FormField label="Title" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                            <Input
                                id={field.name}
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) => field.handleChange(event.target.value)}
                            />
                        </FormField>
                    )}
                </form.Field>
                <form.Field name="company">
                    {(field) => (
                        <FormField label="Company" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                            <Input
                                id={field.name}
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) => field.handleChange(event.target.value)}
                            />
                        </FormField>
                    )}
                </form.Field>
                <form.Field name="kind">
                    {(field) => (
                        <FormField
                            label="Type"
                            htmlFor={field.name}
                            hint='Optional, e.g. "Internship" or "Current role".'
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
                <form.Field name="location">
                    {(field) => (
                        <FormField label="Location" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                            <Input
                                id={field.name}
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) => field.handleChange(event.target.value)}
                            />
                        </FormField>
                    )}
                </form.Field>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <form.Field name="startDate">
                    {(field) => (
                        <FormField label="Start" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                            <Input
                                id={field.name}
                                type="month"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) => field.handleChange(event.target.value)}
                            />
                        </FormField>
                    )}
                </form.Field>
                <form.Subscribe selector={(state) => state.values.isCurrent}>
                    {(isCurrent) => (
                        <form.Field name="endDate">
                            {(field) => (
                                <FormField label="End" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                                    <Input
                                        id={field.name}
                                        type="month"
                                        disabled={isCurrent}
                                        value={isCurrent ? "" : field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) => field.handleChange(event.target.value)}
                                    />
                                </FormField>
                            )}
                        </form.Field>
                    )}
                </form.Subscribe>
            </div>

            <form.Field name="isCurrent">
                {(field) => (
                    <div className="flex items-center gap-3">
                        <Switch id={field.name} checked={field.state.value} onCheckedChange={field.handleChange} />
                        <label htmlFor={field.name} className="text-sm font-medium">
                            This is my current role
                        </label>
                    </div>
                )}
            </form.Field>

            <form.Field name="bullets">
                {(field) => (
                    <FormField label="Highlights" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                        <StringListInput
                            value={field.state.value}
                            onChange={field.handleChange}
                            itemLabel="highlight"
                            addLabel="Add highlight"
                            multiline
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
                <Button variant="ghost" nativeButton={false} render={<Link to="/admin/experience" />}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}
