import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { z } from "zod";

import { FormField } from "#/components/admin/form-field";
import { ListEditor } from "#/components/admin/list-editor";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import { Switch } from "#/components/ui/switch";
import { getSiteLists, saveEducation, saveNavItems, saveSocialLinks } from "#/lib/admin/site-lists.functions";
import { educationSchema, navItemsSchema, socialLinksSchema } from "#/lib/admin/site-lists.schema";
import { SOCIAL_PLATFORMS, type SocialPlatform } from "#/lib/portfolio/constants";
import { FormSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/links")({
    pendingComponent: FormSkeleton,
    loader: () => getSiteLists(),
    component: LinksPage,
});

function LinksPage() {
    const lists = Route.useLoaderData();

    return (
        <section className="space-y-10">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Links and navigation</h1>
                <p className="text-sm text-muted-foreground">
                    Small lists used across the site. Each section saves on its own.
                </p>
            </div>
            <SocialLinksSection initial={lists.socialLinks} />
            <NavSection initial={lists.navItems} />
            <EducationSection initial={lists.education} />
        </section>
    );
}

/** Validates, saves and reports; shared by the three sections. */
function useSaveList<S extends z.ZodType>(schema: S, save: (input: z.infer<S>) => Promise<unknown>, label: string) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);

    async function submit(value: unknown) {
        const parsed = schema.safeParse(value);
        if (!parsed.success) {
            toast.error(parsed.error.issues[0]?.message ?? "Check the fields and try again.");
            return;
        }

        setSaving(true);
        try {
            await save(parsed.data);
            await router.invalidate();
            toast.success(`${label} saved`);
        } catch {
            toast.error(`Could not save ${label.toLowerCase()}. Try again.`);
        } finally {
            setSaving(false);
        }
    }

    return { saving, submit };
}

function Section({
    title,
    description,
    saving,
    onSave,
    children,
}: {
    title: string;
    description: string;
    saving: boolean;
    onSave: () => void;
    children: ReactNode;
}) {
    return (
        <form
            className="max-w-2xl space-y-4"
            onSubmit={(event) => {
                event.preventDefault();
                onSave();
            }}
        >
            <div>
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            {children}
            <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : `Save ${title.toLowerCase()}`}
            </Button>
        </form>
    );
}

type SocialRow = { platform: SocialPlatform; url: string };

function SocialLinksSection({ initial }: { initial: SocialRow[] }) {
    const save = useServerFn(saveSocialLinks);
    const [rows, setRows] = useState(initial);
    const { saving, submit } = useSaveList(socialLinksSchema, (data) => save({ data }), "Social links");

    return (
        <Section
            title="Social links"
            description="Shown in the hero, the contact section and the footer. Email and resume come from your profile."
            saving={saving}
            onSave={() => submit(rows)}
        >
            <ListEditor
                value={rows}
                onChange={setRows}
                itemLabel="link"
                addLabel="Add link"
                createItem={() => ({
                    platform:
                        SOCIAL_PLATFORMS.find((platform) => !rows.some((row) => row.platform === platform)) ??
                        SOCIAL_PLATFORMS[0],
                    url: "",
                })}
                renderItem={(row, update, index) => (
                    <>
                        <FormField label="Platform" htmlFor={`social-platform-${index}`}>
                            <NativeSelect
                                id={`social-platform-${index}`}
                                value={row.platform}
                                onChange={(event) => update({ platform: event.target.value as SocialPlatform })}
                            >
                                {SOCIAL_PLATFORMS.map((platform) => (
                                    <NativeSelectOption key={platform} value={platform}>
                                        {platform}
                                    </NativeSelectOption>
                                ))}
                            </NativeSelect>
                        </FormField>
                        <FormField label="URL" htmlFor={`social-url-${index}`}>
                            <Input
                                id={`social-url-${index}`}
                                type="url"
                                placeholder="https://"
                                value={row.url}
                                onChange={(event) => update({ url: event.target.value })}
                            />
                        </FormField>
                    </>
                )}
            />
        </Section>
    );
}

type NavRow = { label: string; href: string };

function NavSection({ initial }: { initial: NavRow[] }) {
    const save = useServerFn(saveNavItems);
    const [rows, setRows] = useState(initial);
    const { saving, submit } = useSaveList(navItemsSchema, (data) => save({ data }), "Navigation");

    return (
        <Section
            title="Navigation"
            description="The header menu. Use #work style anchors for sections of the home page."
            saving={saving}
            onSave={() => submit(rows)}
        >
            <ListEditor
                value={rows}
                onChange={setRows}
                itemLabel="menu item"
                addLabel="Add menu item"
                createItem={() => ({ label: "", href: "" })}
                renderItem={(row, update, index) => (
                    <>
                        <FormField label="Label" htmlFor={`nav-label-${index}`}>
                            <Input
                                id={`nav-label-${index}`}
                                value={row.label}
                                onChange={(event) => update({ label: event.target.value })}
                            />
                        </FormField>
                        <FormField label="Link" htmlFor={`nav-href-${index}`}>
                            <Input
                                id={`nav-href-${index}`}
                                placeholder="#work"
                                value={row.href}
                                onChange={(event) => update({ href: event.target.value })}
                            />
                        </FormField>
                    </>
                )}
            />
        </Section>
    );
}

type EducationRow = {
    degree: string;
    institution: string;
    startYear: number;
    endYear: number | null;
    isExpected: boolean;
};

/** Number inputs hold text while typing; an empty box means "no value". */
const toYear = (value: string) => (value.trim() === "" ? null : Number(value));

function EducationSection({ initial }: { initial: EducationRow[] }) {
    const save = useServerFn(saveEducation);
    const [rows, setRows] = useState(initial);
    const { saving, submit } = useSaveList(educationSchema, (data) => save({ data }), "Education");

    return (
        <Section
            title="Education"
            description="Shown in the About section, in this order."
            saving={saving}
            onSave={() => submit(rows)}
        >
            <ListEditor
                value={rows}
                onChange={setRows}
                itemLabel="entry"
                addLabel="Add education"
                createItem={() => ({
                    degree: "",
                    institution: "",
                    startYear: new Date().getFullYear(),
                    endYear: null,
                    isExpected: false,
                })}
                renderItem={(row, update, index) => (
                    <>
                        <FormField label="Degree" htmlFor={`edu-degree-${index}`}>
                            <Input
                                id={`edu-degree-${index}`}
                                value={row.degree}
                                onChange={(event) => update({ degree: event.target.value })}
                            />
                        </FormField>
                        <FormField label="Institution" htmlFor={`edu-institution-${index}`}>
                            <Input
                                id={`edu-institution-${index}`}
                                value={row.institution}
                                onChange={(event) => update({ institution: event.target.value })}
                            />
                        </FormField>
                        <FormField label="Start year" htmlFor={`edu-start-${index}`}>
                            <Input
                                id={`edu-start-${index}`}
                                type="number"
                                value={row.startYear}
                                onChange={(event) => update({ startYear: Number(event.target.value) })}
                            />
                        </FormField>
                        <FormField label="End year" htmlFor={`edu-end-${index}`} hint="Leave empty if ongoing.">
                            <Input
                                id={`edu-end-${index}`}
                                type="number"
                                value={row.endYear ?? ""}
                                onChange={(event) => update({ endYear: toYear(event.target.value) })}
                            />
                        </FormField>
                        <div className="flex items-center gap-3 sm:col-span-2">
                            <Switch
                                id={`edu-expected-${index}`}
                                checked={row.isExpected}
                                onCheckedChange={(checked) => update({ isExpected: checked })}
                            />
                            <label htmlFor={`edu-expected-${index}`} className="text-sm font-medium">
                                The end year is expected, not completed
                            </label>
                        </div>
                    </>
                )}
            />
        </Section>
    );
}
