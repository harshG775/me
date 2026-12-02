import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PlusIcon, StarIcon } from "lucide-react";

import { RowActions } from "#/components/admin/row-actions";
import { SavingIndicator } from "#/components/admin/saving-indicator";
import { SortableList, SortableTableRow } from "#/components/admin/sortable";
import { useAdminAction } from "#/components/admin/use-admin-action";
import { useOptimisticRows } from "#/components/admin/use-optimistic-rows";
import { Button } from "#/components/ui/button";
import { Switch } from "#/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/components/ui/table";
import { deleteProject, listProjects, reorderProjects, setProjectPublished } from "#/lib/admin/project.functions";
import { TableSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/projects/")({
    pendingComponent: TableSkeleton,
    loader: () => listProjects(),
    component: ProjectsPage,
});

function ProjectsPage() {
    const projects = Route.useLoaderData();
    const run = useAdminAction();
    const saveOrder = useServerFn(reorderProjects);
    const setPublished = useServerFn(setProjectPublished);
    const remove = useServerFn(deleteProject);
    const { rows, mutate, reorder: reorderRows, isSaving } = useOptimisticRows(projects);

    return (
        <section className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
                    <p className="text-sm text-muted-foreground">
                        Drag the handle to reorder. The featured project always appears first on the site.
                    </p>
                </div>
                <Button nativeButton={false} render={<Link to="/admin/projects/new" />}>
                    <PlusIcon />
                    New project
                </Button>
            </div>

            <SavingIndicator saving={isSaving} />

            {rows.length === 0 ? (
                <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
                    No projects yet. Add your first one.
                </p>
            ) : (
                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10">
                                    <span className="sr-only">Reorder</span>
                                </TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead className="w-28">Published</TableHead>
                                <TableHead className="w-28 text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <SortableList
                                ids={rows.map((row) => row.id)}
                                onReorder={(from, to) =>
                                    reorderRows(from, to, (ids) => run(() => saveOrder({ data: { ids } })))
                                }
                            >
                                {rows.map((item) => (
                                    <SortableTableRow key={item.id} id={item.id} label={item.title}>
                                        <TableCell>
                                            <div className="flex items-center gap-2 font-medium">
                                                {item.title}
                                                {item.isFeatured && (
                                                    <StarIcon
                                                        className="size-4 fill-current text-primary"
                                                        aria-label="Featured"
                                                    />
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground">{item.category}</p>
                                        </TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={item.isPublished}
                                                aria-label={`Published: ${item.title}`}
                                                onCheckedChange={(checked) =>
                                                    mutate(
                                                        (current) =>
                                                            current.map((row) =>
                                                                row.id === item.id
                                                                    ? { ...row, isPublished: checked }
                                                                    : row,
                                                            ),
                                                        () =>
                                                            run(() =>
                                                                setPublished({
                                                                    data: { id: item.id, isPublished: checked },
                                                                }),
                                                            ),
                                                    )
                                                }
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <RowActions
                                                label={item.title}
                                                edit={
                                                    <Link
                                                        to="/admin/projects/$projectId"
                                                        params={{ projectId: item.id }}
                                                    />
                                                }
                                                deleteDescription="This removes the project from the site permanently."
                                                onDelete={() =>
                                                    mutate(
                                                        (current) => current.filter((row) => row.id !== item.id),
                                                        () =>
                                                            run(
                                                                () => remove({ data: { id: item.id } }),
                                                                "Project deleted",
                                                            ),
                                                    )
                                                }
                                            />
                                        </TableCell>
                                    </SortableTableRow>
                                ))}
                            </SortableList>
                        </TableBody>
                    </Table>
                </div>
            )}
        </section>
    );
}
