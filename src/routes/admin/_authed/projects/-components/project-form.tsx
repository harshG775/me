import { useForm } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { z } from "zod";

import { FormField } from "#/components/admin/form-field";
import { StringListInput } from "#/components/admin/string-list-input";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import { projectInputSchema, type ProjectInput } from "#/lib/admin/project.schema";
import { PROJECT_CATEGORIES } from "#/lib/portfolio/constants";

/** Empty stack rows are allowed while editing and dropped on submit. */
const formSchema = projectInputSchema.extend({ stack: z.array(z.string()) });

type ProjectFormProps = {
    defaultValues: ProjectInput;
    submitLabel: string;
    onSubmit: (values: ProjectInput) => Promise<void>;
};

export function ProjectForm({ defaultValues, submitLabel, onSubmit }: ProjectFormProps) {
    const form = useForm({
        defaultValues,
        validators: { onSubmit: formSchema },
        onSubmit: async ({ value }) => {
            await onSubmit({ ...value, stack: value.stack.map((item) => item.trim()).filter(Boolean) });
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

            <form.Field name="category">
                {(field) => (
                    <FormField label="Category" htmlFor={field.name}>
                        <NativeSelect
                            id={field.name}
                            value={field.state.value}
                            onChange={(event) => field.handleChange(event.target.value as ProjectInput["category"])}
                        >
                            {PROJECT_CATEGORIES.map((category) => (
                                <NativeSelectOption key={category} value={category}>
                                    {category}
                                </NativeSelectOption>
                            ))}
                        </NativeSelect>
                    </FormField>
                )}
            </form.Field>

            <form.Field name="description">
                {(field) => (
                    <FormField label="Description" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                        <Textarea
                            id={field.name}
                            rows={3}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => field.handleChange(event.target.value)}
                        />
                    </FormField>
                )}
            </form.Field>

            <form.Field name="detail">
                {(field) => (
                    <FormField
                        label="Problem"
                        htmlFor={field.name}
                        hint="Shown as the problem on the featured project, and as extra detail on the others."
                        error={field.state.meta.errors[0]?.message}
                    >
                        <Textarea
                            id={field.name}
                            rows={3}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => field.handleChange(event.target.value)}
                        />
                    </FormField>
                )}
            </form.Field>

            <form.Field name="result">
                {(field) => (
                    <FormField label="Result" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                        <Textarea
                            id={field.name}
                            rows={2}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => field.handleChange(event.target.value)}
                        />
                    </FormField>
                )}
            </form.Field>

            <form.Field name="stack">
                {(field) => (
                    <FormField label="Tech stack" htmlFor={field.name} error={field.state.meta.errors[0]?.message}>
                        <StringListInput
                            value={field.state.value}
                            onChange={field.handleChange}
                            itemLabel="stack item"
                            addLabel="Add technology"
                            placeholder="e.g. TanStack Start"
                        />
                    </FormField>
                )}
            </form.Field>

            <form.Field name="href">
                {(field) => (
                    <FormField
                        label="Link"
                        htmlFor={field.name}
                        hint="Optional. Makes the project clickable on the site."
                        error={field.state.meta.errors[0]?.message}
                    >
                        <Input
                            id={field.name}
                            type="url"
                            placeholder="https://"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => field.handleChange(event.target.value)}
                        />
                    </FormField>
                )}
            </form.Field>

            <div className="flex flex-wrap gap-8">
                <form.Field name="isPublished">
                    {(field) => (
                        <div className="flex items-center gap-3">
                            <Switch id={field.name} checked={field.state.value} onCheckedChange={field.handleChange} />
                            <label htmlFor={field.name} className="text-sm font-medium">
                                Published
                            </label>
                        </div>
                    )}
                </form.Field>
                <form.Field name="isFeatured">
                    {(field) => (
                        <div className="flex items-center gap-3">
                            <Switch id={field.name} checked={field.state.value} onCheckedChange={field.handleChange} />
                            <label htmlFor={field.name} className="text-sm font-medium">
                                Featured (only one at a time)
                            </label>
                        </div>
                    )}
                </form.Field>
            </div>

            <div className="flex gap-3">
                <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving…" : submitLabel}
                        </Button>
                    )}
                </form.Subscribe>
                <Button variant="ghost" nativeButton={false} render={<Link to="/admin/projects" />}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}
