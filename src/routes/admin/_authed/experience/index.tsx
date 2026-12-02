import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PlusIcon } from "lucide-react";

import { RowActions } from "#/components/admin/row-actions";
import { SavingIndicator } from "#/components/admin/saving-indicator";
import { SortableList, SortableTableRow } from "#/components/admin/sortable";
import { useAdminAction } from "#/components/admin/use-admin-action";
import { useOptimisticRows } from "#/components/admin/use-optimistic-rows";
import { Button } from "#/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/components/ui/table";
import { deleteExperience, listExperience, reorderExperience } from "#/lib/admin/experience.functions";
import { TableSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/experience/")({
    pendingComponent: TableSkeleton,
    loader: () => listExperience(),
    component: ExperiencePage,
});

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

function ExperiencePage() {
    const items = Route.useLoaderData();
    const run = useAdminAction();
    const saveOrder = useServerFn(reorderExperience);
    const remove = useServerFn(deleteExperience);
    const { rows, mutate, reorder: reorderRows, isSaving } = useOptimisticRows(items);

    return (
        <section className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Experience</h1>
                    <p className="text-sm text-muted-foreground">
                        Drag the handle to reorder. Shown on the site top to bottom.
                    </p>
                </div>
                <Button nativeButton={false} render={<Link to="/admin/experience/new" />}>
                    <PlusIcon />
                    New role
                </Button>
            </div>

            <SavingIndicator saving={isSaving} />

            {rows.length === 0 ? (
                <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
                    No roles yet. Add your first one.
                </p>
            ) : (
                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10">
                                    <span className="sr-only">Reorder</span>
                                </TableHead>
                                <TableHead>Role</TableHead>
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
                                            <p className="font-medium">{item.title}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.company} &middot; {monthYear.format(item.startDate)} -{" "}
                                                {item.endDate ? monthYear.format(item.endDate) : "Present"}
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <RowActions
                                                label={item.title}
                                                edit={
                                                    <Link
                                                        to="/admin/experience/$experienceId"
                                                        params={{ experienceId: item.id }}
                                                    />
                                                }
                                                deleteDescription="This removes the role from the site permanently."
                                                onDelete={() =>
                                                    mutate(
                                                        (current) => current.filter((row) => row.id !== item.id),
                                                        () =>
                                                            run(
                                                                () => remove({ data: { id: item.id } }),
                                                                "Role deleted",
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
