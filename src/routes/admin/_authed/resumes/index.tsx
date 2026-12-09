import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PlusIcon } from "lucide-react";

import { RowActions } from "#/components/admin/row-actions";
import { SavingIndicator } from "#/components/admin/saving-indicator";
import { TableSkeleton } from "#/components/admin/skeletons";
import { useAdminAction } from "#/components/admin/use-admin-action";
import { useOptimisticRows } from "#/components/admin/use-optimistic-rows";
import { Button } from "#/components/ui/button";
import { Switch } from "#/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/components/ui/table";
import { deleteResume, listResumes, setResumePublished } from "#/lib/admin/resume.functions";

export const Route = createFileRoute("/admin/_authed/resumes/")({
    pendingComponent: TableSkeleton,
    loader: () => listResumes(),
    component: ResumesPage,
});

const savedAt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

function ResumesPage() {
    const resumes = Route.useLoaderData();
    const run = useAdminAction();
    const setPublished = useServerFn(setResumePublished);
    const remove = useServerFn(deleteResume);
    const { rows, mutate, isSaving } = useOptimisticRows(resumes);

    return (
        <section className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Resumes</h1>
                    <p className="text-sm text-muted-foreground">
                        Keep as many as you like. The published one is what <span className="font-mono">/resume</span>{" "}
                        shows; publishing another switches it.
                    </p>
                </div>
                <Button nativeButton={false} render={<Link to="/admin/resumes/new" />}>
                    <PlusIcon />
                    New resume
                </Button>
            </div>

            <SavingIndicator saving={isSaving} />

            {rows.length === 0 ? (
                <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
                    No resumes yet. Create your first one.
                </p>
            ) : (
                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Resume</TableHead>
                                <TableHead className="w-48">Last saved</TableHead>
                                <TableHead className="w-28">Published</TableHead>
                                <TableHead className="w-28 text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">{item.name}</TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {savedAt.format(item.updatedAt)}
                                    </TableCell>
                                    <TableCell>
                                        <Switch
                                            checked={item.isPublished}
                                            disabled={!item.hasPdf}
                                            aria-label={`Published: ${item.name}`}
                                            onCheckedChange={(checked) =>
                                                mutate(
                                                    // Only one resume is live, so turning one on turns the others off.
                                                    (current) =>
                                                        current.map((row) => ({
                                                            ...row,
                                                            isPublished:
                                                                row.id === item.id
                                                                    ? checked
                                                                    : checked
                                                                      ? false
                                                                      : row.isPublished,
                                                        })),
                                                    () =>
                                                        run(
                                                            () =>
                                                                setPublished({
                                                                    data: { id: item.id, isPublished: checked },
                                                                }),
                                                            checked ? `"${item.name}" is now live` : undefined,
                                                        ),
                                                )
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <RowActions
                                            label={item.name}
                                            edit={<Link to="/admin/resumes/$resumeId" params={{ resumeId: item.id }} />}
                                            deleteDescription={
                                                item.isPublished
                                                    ? "This resume is live. Deleting it leaves /resume with nothing published."
                                                    : "This removes the resume permanently."
                                            }
                                            onDelete={() =>
                                                mutate(
                                                    (current) => current.filter((row) => row.id !== item.id),
                                                    () =>
                                                        run(() => remove({ data: { id: item.id } }), "Resume deleted"),
                                                )
                                            }
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </section>
    );
}
