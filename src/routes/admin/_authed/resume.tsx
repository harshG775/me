import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import { getResumeEditor, saveResume } from "#/lib/admin/resume.functions";
import { resumeToTypst } from "#/lib/portfolio/resume-typst";
import { bytesToBase64, compileTypstToPdf } from "#/lib/resume/compile-typst";

export const Route = createFileRoute("/admin/_authed/resume")({
    loader: () => getResumeEditor(),
    component: ResumePage,
});

function ResumePage() {
    const saved = Route.useLoaderData();
    const router = useRouter();
    const save = useServerFn(saveResume);

    const [source, setSource] = useState(() => saved?.typstSource ?? resumeToTypst());
    const [status, setStatus] = useState<"idle" | "compiling" | "error">("compiling");
    const [error, setError] = useState("");
    const [previewUrl, setPreviewUrl] = useState<string>();
    const [publishing, setPublishing] = useState(false);
    // The PDF that matches the current source, so publishing doesn't compile a second time.
    const compiled = useRef<{ source: string; pdf: Uint8Array } | null>(null);

    // Recompile shortly after typing stops; results for an older source are dropped.
    useEffect(() => {
        let stale = false;
        setStatus("compiling");
        const timer = setTimeout(() => {
            compileTypstToPdf(source).then(
                (pdf) => {
                    if (stale) return;
                    compiled.current = { source, pdf };
                    setError("");
                    setStatus("idle");
                    setPreviewUrl((previous) => {
                        if (previous) URL.revokeObjectURL(previous);
                        return URL.createObjectURL(new Blob([pdf as BlobPart], { type: "application/pdf" }));
                    });
                },
                (reason: unknown) => {
                    if (stale) return;
                    setError(reason instanceof Error ? reason.message : String(reason));
                    setStatus("error");
                },
            );
        }, 700);
        return () => {
            stale = true;
            clearTimeout(timer);
        };
    }, [source]);

    async function publish() {
        if (compiled.current?.source !== source) {
            toast.error("Wait for the preview to finish compiling.");
            return;
        }
        setPublishing(true);
        try {
            await save({ data: { typstSource: source, pdfBase64: bytesToBase64(compiled.current.pdf) } });
            await router.invalidate();
            toast.success("Resume published.");
        } catch {
            toast.error("Could not publish the resume. Try again.");
        } finally {
            setPublishing(false);
        }
    }

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Resume</h1>
                    <p className="text-sm text-muted-foreground">
                        Edit the Typst source; it compiles to a PDF in your browser. Publishing stores that PDF and the
                        public <span className="font-mono">/resume</span> page just shows it.
                        {saved ? "" : " Nothing is published yet, so the page shows the built-in HTML resume."}
                    </p>
                </div>
                <Button onClick={publish} disabled={publishing || status !== "idle"}>
                    {publishing ? "Publishing…" : "Publish"}
                </Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                    <Textarea
                        aria-label="Typst source"
                        value={source}
                        onChange={(event) => setSource(event.target.value)}
                        spellCheck={false}
                        className="h-[75svh] resize-none font-mono text-xs leading-relaxed"
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span aria-live="polite">
                            {status === "compiling" && "Compiling… (the first run downloads the compiler)"}
                            {status === "idle" && "Preview is up to date"}
                            {status === "error" && "Compile error"}
                        </span>
                        <Button variant="ghost" size="xs" onClick={() => setSource(resumeToTypst())}>
                            Reset to template
                        </Button>
                    </div>
                    {status === "error" && (
                        <pre role="alert" className="max-h-40 overflow-auto rounded-md bg-muted p-3 text-xs">
                            {error}
                        </pre>
                    )}
                </div>

                {previewUrl ? (
                    <iframe title="Resume preview" src={previewUrl} className="h-[75svh] w-full rounded-md border" />
                ) : (
                    <div className="grid h-[75svh] place-items-center rounded-md border text-sm text-muted-foreground">
                        Preview appears here
                    </div>
                )}
            </div>
        </section>
    );
}
