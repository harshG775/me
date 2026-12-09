import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { createResume } from "#/lib/admin/resume.functions";
import { resumeToTypst } from "#/lib/portfolio/resume-typst";

import { ResumeEditor } from "./-components/resume-editor";

export const Route = createFileRoute("/admin/_authed/resumes/new")({ component: NewResumePage });

function NewResumePage() {
    const create = useServerFn(createResume);
    const router = useRouter();
    const navigate = useNavigate();

    return (
        <ResumeEditor
            initialName=""
            initialSource={resumeToTypst()}
            submitLabel="Create resume"
            onSave={async (values) => {
                const { id } = await create({ data: values });
                await router.invalidate();
                toast.success("Resume created. Turn on Published to make it live.");
                await navigate({ to: "/admin/resumes/$resumeId", params: { resumeId: id } });
            }}
        />
    );
}
