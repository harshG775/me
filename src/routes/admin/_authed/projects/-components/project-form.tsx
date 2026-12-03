import { useForm } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { z } from "zod";

import { FormField } from "#/components/admin/form-field";
import { MarkdownField } from "#/components/admin/markdown-field";
import { StringListInput } from "#/components/admin/string-list-input";
import { TextField } from "#/components/admin/text-field";
import { Button } from "#/components/ui/button";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import { Switch } from "#/components/ui/switch";
import { projectInputSchema, slugify, type ProjectInput } from "#/lib/admin/project.schema";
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
            className="max-w-2xl space-y-10"
            onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                void form.handleSubmit();
            }}
        >
            <fieldset className="space-y-6">
                <legend className="mb-4 text-lg font-semibold">Overview</legend>
                <form.Field name="title">{(field) => <TextField field={field} label="Title" />}</form.Field>

                <div className="grid gap-6 sm:grid-cols-3">
                    <form.Field name="category">
                        {(field) => (
                            <FormField label="Category" htmlFor={field.name}>
                                <NativeSelect
                                    id={field.name}
                                    value={field.state.value}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value as ProjectInput["category"])
                                    }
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
                    <form.Field name="year">
                        {(field) => <TextField field={field} label="Year" placeholder="2025" />}
                    </form.Field>
                    <form.Field name="role">
                        {(field) => <TextField field={field} label="Your role" placeholder="Lead engineer" />}
                    </form.Field>
                </div>

                <form.Field name="description">
                    {(field) => (
                        <TextField
                            field={field}
                            label="Description"
                            hint="One or two sentences, shown in the project list."
                            rows={3}
                        />
                    )}
                </form.Field>
                <form.Field name="detail">
                    {(field) => (
                        <TextField
                            field={field}
                            label="The problem"
                            hint="What needed solving. Shown on the project page."
                            rows={3}
                        />
                    )}
                </form.Field>
                <form.Field name="result">
                    {(field) => (
                        <TextField
                            field={field}
                            label="The result"
                            hint="The outcome, ideally with numbers."
                            rows={2}
                        />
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
            </fieldset>

            <fieldset className="space-y-6">
                <legend className="mb-4 text-lg font-semibold">Case-study page</legend>
                <form.Field name="slug">
                    {(field) => (
                        <div className="space-y-2">
                            <TextField
                                field={field}
                                label="URL slug"
                                hint="The page lives at /projects/<slug>. Leave empty for no page of its own."
                                placeholder="my-project"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => field.handleChange(slugify(form.getFieldValue("title")))}
                            >
                                Generate from title
                            </Button>
                        </div>
                    )}
                </form.Field>
                <form.Field name="coverUrl">
                    {(field) => (
                        <TextField
                            field={field}
                            label="Cover image"
                            hint="Optional. A /path or full URL."
                            placeholder="https://"
                        />
                    )}
                </form.Field>
                <form.Field name="body">
                    {(field) => (
                        <MarkdownField
                            id={field.name}
                            label="Write-up"
                            hint="Markdown. Shown below the problem and result."
                            value={field.state.value}
                            onChange={field.handleChange}
                            onBlur={field.handleBlur}
                            error={(field.state.meta.errors[0] as { message?: string } | undefined)?.message}
                        />
                    )}
                </form.Field>
            </fieldset>

            <fieldset className="space-y-6">
                <legend className="mb-4 text-lg font-semibold">Links</legend>
                <div className="grid gap-6 sm:grid-cols-2">
                    <form.Field name="href">
                        {(field) => <TextField field={field} label="Live site" type="url" placeholder="https://" />}
                    </form.Field>
                    <form.Field name="repoUrl">
                        {(field) => (
                            <TextField field={field} label="Source code" type="url" placeholder="https://github.com/" />
                        )}
                    </form.Field>
                </div>
            </fieldset>

            <fieldset className="space-y-4">
                <legend className="mb-4 text-lg font-semibold">Visibility</legend>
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
            </fieldset>

            <div className="flex gap-3">
                <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving..." : submitLabel}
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
