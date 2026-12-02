import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, PlusIcon, StarIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "#/components/admin/confirm-dialog";
import { Button } from "#/components/ui/button";
import { Switch } from "#/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/components/ui/table";
import { deleteProject, listProjects, moveProject, setProjectPublished } from "#/lib/admin/project.functions";

export const Route = createFileRoute("/admin/_authed/projects/")({
    loader: () => listProjects(),
    component: ProjectsPage,
});

function ProjectsPage() {
    const projects = Route.useLoaderData();
    const router = useRouter();
    const move = useServerFn(moveProject);
    const setPublished = useServerFn(setProjectPublished);
    const remove = useServerFn(deleteProject);

    async function run(action: () => Promise<unknown>, success?: string) {
        try {
            await action();
            await router.invalidate();
            if (success) toast.success(success);
        } catch {
            toast.error("Something went wrong. Try again.");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
                    <p className="text-sm text-muted-foreground">
                        Shown on the site in this order. The featured project always appears first.
                    </p>
                </div>
                <Button nativeButton={false} render={<Link to="/admin/projects/new" />}>
                    <PlusIcon />
                    New project
                </Button>
            </div>

            {projects.length === 0 ? (
                <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
                    No projects yet. Add your first one.
                </p>
            ) : (
                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Project</TableHead>
                                <TableHead className="w-28">Published</TableHead>
                                <TableHead className="w-48 text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.map((item, index) => (
                                <TableRow key={item.id}>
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
                                                run(() => setPublished({ data: { id: item.id, isPublished: checked } }))
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label={`Move ${item.title} up`}
                                                disabled={index === 0}
                                                onClick={() =>
                                                    run(() => move({ data: { id: item.id, direction: "up" } }))
                                                }
                                            >
                                                <ArrowUpIcon />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label={`Move ${item.title} down`}
                                                disabled={index === projects.length - 1}
                                                onClick={() =>
                                                    run(() => move({ data: { id: item.id, direction: "down" } }))
                                                }
                                            >
                                                <ArrowDownIcon />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label={`Edit ${item.title}`}
                                                nativeButton={false}
                                                render={
                                                    <Link
                                                        to="/admin/projects/$projectId"
                                                        params={{ projectId: item.id }}
                                                    />
                                                }
                                            >
                                                <PencilIcon />
                                            </Button>
                                            <ConfirmDialog
                                                trigger={
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        aria-label={`Delete ${item.title}`}
                                                    >
                                                        <Trash2Icon />
                                                    </Button>
                                                }
                                                title={`Delete "${item.title}"?`}
                                                description="This removes the project from the site permanently."
                                                onConfirm={() =>
                                                    run(() => remove({ data: { id: item.id } }), "Project deleted")
                                                }
                                            />
                                        </div>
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
