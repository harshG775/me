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
import { deleteSkill, listSkills, reorderSkills } from "#/lib/admin/skill.functions";
import { TableSkeleton } from "#/components/admin/skeletons";

export const Route = createFileRoute("/admin/_authed/skills/")({
    pendingComponent: TableSkeleton,
    loader: () => listSkills(),
    component: SkillsPage,
});

function SkillsPage() {
    const groups = Route.useLoaderData();
    const run = useAdminAction();
    const saveOrder = useServerFn(reorderSkills);
    const remove = useServerFn(deleteSkill);
    const { rows, mutate, reorder: reorderRows, isSaving } = useOptimisticRows(groups);

    return (
        <section className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Skills</h1>
                    <p className="text-sm text-muted-foreground">
                        Drag the handle to reorder. The first two groups sit in the top row on the site.
                    </p>
                </div>
                <Button nativeButton={false} render={<Link to="/admin/skills/new" />}>
                    <PlusIcon />
                    New group
                </Button>
            </div>

            <SavingIndicator saving={isSaving} />

            {rows.length === 0 ? (
                <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
                    No skill groups yet. Add your first one.
                </p>
            ) : (
                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10">
                                    <span className="sr-only">Reorder</span>
                                </TableHead>
                                <TableHead>Group</TableHead>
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
                                    <SortableTableRow key={item.id} id={item.id} label={item.label}>
                                        <TableCell>
                                            <p className="font-medium">{item.label}</p>
                                            <p className="text-xs text-muted-foreground">{item.items.join(", ")}</p>
                                        </TableCell>
                                        <TableCell>
                                            <RowActions
                                                label={item.label}
                                                edit={
                                                    <Link to="/admin/skills/$skillId" params={{ skillId: item.id }} />
                                                }
                                                deleteDescription="This removes the skill group from the site permanently."
                                                onDelete={() =>
                                                    mutate(
                                                        (current) => current.filter((row) => row.id !== item.id),
                                                        () =>
                                                            run(
                                                                () => remove({ data: { id: item.id } }),
                                                                "Skill group deleted",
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
