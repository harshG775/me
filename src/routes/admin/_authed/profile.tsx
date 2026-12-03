import { useForm } from "@tanstack/react-form";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { toast } from "sonner";

import { FormField } from "#/components/admin/form-field";
import { StringListInput } from "#/components/admin/string-list-input";
import { TextField } from "#/components/admin/text-field";
import { Button } from "#/components/ui/button";
import { getProfile, updateProfile } from "#/lib/admin/profile.functions";
import { profileInputSchema, type ProfileInput } from "#/lib/admin/profile.schema";
import { FormSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/profile")({
    pendingComponent: FormSkeleton,
    loader: () => getProfile(),
    component: ProfilePage,
});

const emptyProfile: ProfileInput = {
    name: "",
    fullName: "",
    email: "",
    location: "",
    avatarUrl: "",
    logoUrl: "",
    resumeUrl: "",
    taglinePrefix: "",
    taglineEmphasis: "",
    taglineSuffix: "",
    taglineBadge: "",
    subtext: "",
    aboutParagraphs: [],
    contactHeading: "",
    contactBody: "",
    footerTagline: "",
    metaTitle: "",
    metaDescription: "",
};

/** Empty paragraph rows are allowed while editing and dropped on submit. */
const formSchema = profileInputSchema
    .extend({ aboutParagraphs: z.array(z.string()) })
    .refine((value) => value.aboutParagraphs.some((paragraph) => paragraph.trim()), {
        path: ["aboutParagraphs"],
        message: "Add at least one paragraph",
    });

function ProfilePage() {
    const row = Route.useLoaderData();
    const update = useServerFn(updateProfile);
    const router = useRouter();

    const defaultValues: ProfileInput = row
        ? {
              ...emptyProfile,
              ...row,
              metaTitle: row.metaTitle ?? "",
              metaDescription: row.metaDescription ?? "",
          }
        : emptyProfile;

    const form = useForm({
        defaultValues,
        validators: { onSubmit: formSchema },
        onSubmit: async ({ value }) => {
            try {
                // parse() also drops the database-only fields (id, updatedAt) that came in with the row.
                const data = profileInputSchema.parse({
                    ...value,
                    aboutParagraphs: value.aboutParagraphs.map((item) => item.trim()).filter(Boolean),
                });
                await update({ data });
                await router.invalidate();
                toast.success("Profile saved");
            } catch {
                toast.error("Could not save the profile. Check the fields and try again.");
            }
        },
    });

    return (
        <section className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
                <p className="text-sm text-muted-foreground">The text and details shown across the whole site.</p>
            </div>

            <form
                className="max-w-2xl space-y-10"
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void form.handleSubmit();
                }}
            >
                <fieldset className="space-y-6">
                    <legend className="mb-4 text-lg font-semibold">Identity</legend>
                    <div className="grid gap-6 sm:grid-cols-2">
                        <form.Field name="name">
                            {(field) => (
                                <TextField field={field} label="First name" hint="Used in the hero greeting." />
                            )}
                        </form.Field>
                        <form.Field name="fullName">
                            {(field) => <TextField field={field} label="Full name" />}
                        </form.Field>
                        <form.Field name="email">
                            {(field) => <TextField field={field} label="Email" type="email" />}
                        </form.Field>
                        <form.Field name="location">
                            {(field) => <TextField field={field} label="Location" />}
                        </form.Field>
                        <form.Field name="avatarUrl">
                            {(field) => <TextField field={field} label="Profile image" hint="A /path or full URL." />}
                        </form.Field>
                        <form.Field name="logoUrl">
                            {(field) => <TextField field={field} label="Logo" hint="A /path or full URL." />}
                        </form.Field>
                        <form.Field name="resumeUrl">
                            {(field) => <TextField field={field} label="Resume file" hint="A /path or full URL." />}
                        </form.Field>
                    </div>
                </fieldset>

                <fieldset className="space-y-6">
                    <legend className="mb-4 text-lg font-semibold">Hero</legend>
                    <div className="grid gap-6 sm:grid-cols-2">
                        <form.Field name="taglinePrefix">
                            {(field) => <TextField field={field} label="Tagline start" placeholder="I orchestrate" />}
                        </form.Field>
                        <form.Field name="taglineEmphasis">
                            {(field) => <TextField field={field} label="Emphasised word" hint="Shown in italics." />}
                        </form.Field>
                        <form.Field name="taglineSuffix">
                            {(field) => <TextField field={field} label="Tagline end" />}
                        </form.Field>
                        <form.Field name="taglineBadge">
                            {(field) => <TextField field={field} label="Badge" hint="The pill after the tagline." />}
                        </form.Field>
                    </div>
                    <form.Field name="subtext">{(field) => <TextField field={field} label="Subtext" />}</form.Field>
                </fieldset>

                <fieldset className="space-y-6">
                    <legend className="mb-4 text-lg font-semibold">About</legend>
                    <form.Field name="aboutParagraphs">
                        {(field) => (
                            <FormField
                                label="Paragraphs"
                                htmlFor={field.name}
                                error={(field.state.meta.errors[0] as { message?: string } | undefined)?.message}
                            >
                                <StringListInput
                                    value={field.state.value}
                                    onChange={field.handleChange}
                                    itemLabel="paragraph"
                                    addLabel="Add paragraph"
                                    multiline
                                />
                            </FormField>
                        )}
                    </form.Field>
                </fieldset>

                <fieldset className="space-y-6">
                    <legend className="mb-4 text-lg font-semibold">Contact and footer</legend>
                    <form.Field name="contactHeading">
                        {(field) => <TextField field={field} label="Contact heading" />}
                    </form.Field>
                    <form.Field name="contactBody">
                        {(field) => <TextField field={field} label="Contact text" rows={3} />}
                    </form.Field>
                    <form.Field name="footerTagline">
                        {(field) => <TextField field={field} label="Footer tagline" />}
                    </form.Field>
                </fieldset>

                <fieldset className="space-y-6">
                    <legend className="mb-4 text-lg font-semibold">Search and sharing</legend>
                    <form.Field name="metaTitle">
                        {(field) => (
                            <TextField field={field} label="Page title" hint="Optional. Defaults to your full name." />
                        )}
                    </form.Field>
                    <form.Field name="metaDescription">
                        {(field) => (
                            <TextField
                                field={field}
                                label="Page description"
                                hint="Optional. Shown in search results."
                                rows={3}
                            />
                        )}
                    </form.Field>
                </fieldset>

                <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving…" : "Save profile"}
                        </Button>
                    )}
                </form.Subscribe>
            </form>
        </section>
    );
}
