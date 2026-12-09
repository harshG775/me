import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { getResume, updateResume } from "#/lib/admin/resume.functions";

import { ResumeEditor } from "./-components/resume-editor";

export const Route = createFileRoute("/admin/_authed/resumes/$resumeId")({
    loader: async ({ params }) => {
        const row = await getResume({ data: { id: params.resumeId } });
        if (!row) throw notFound();
        return row;
    },
    notFoundComponent: () => <p className="text-sm text-muted-foreground">That resume no longer exists.</p>,
    component: EditResumePage,
});

function EditResumePage() {
    const row = Route.useLoaderData();
    const update = useServerFn(updateResume);
    const router = useRouter();

    return (
        <ResumeEditor
            key={row.id}
            initialName={row.name}
            initialSource={row.typstSource}
            submitLabel="Save"
            onSave={async (values) => {
                await update({ data: { id: row.id, values } });
                await router.invalidate();
                toast.success("Resume saved.");
            }}
        />
    );
}
