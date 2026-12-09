import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Textarea } from "#/components/ui/textarea";
import type { ResumeInput } from "#/lib/admin/resume.schema";
import { resumeToTypst } from "#/lib/portfolio/resume-typst";
import { bytesToBase64, compileTypstToPdf } from "#/lib/resume/compile-typst";

type ResumeEditorProps = {
    initialName: string;
    initialSource: string;
    submitLabel: string;
    /** Stores the resume. A thrown error shows an error toast; the editor keeps the current text either way. */
    onSave: (values: ResumeInput) => Promise<void>;
};

/** Edits one resume's Typst source, compiles it to a PDF in the browser, and stores both on save. */
export function ResumeEditor({ initialName, initialSource, submitLabel, onSave }: ResumeEditorProps) {
    const [name, setName] = useState(initialName);
    const [source, setSource] = useState(initialSource);
    const [status, setStatus] = useState<"idle" | "compiling" | "error">("compiling");
    const [error, setError] = useState("");
    const [previewUrl, setPreviewUrl] = useState<string>();
    const [saving, setSaving] = useState(false);
    // The PDF that matches the current source, so saving does not compile a second time.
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

    async function save() {
        if (!name.trim()) {
            toast.error("Give the resume a name.");
            return;
        }
        if (compiled.current?.source !== source) {
            toast.error("Wait for the preview to finish compiling.");
            return;
        }

        setSaving(true);
        try {
            await onSave({ name, typstSource: source, pdfBase64: bytesToBase64(compiled.current.pdf) });
        } catch {
            toast.error("Could not save the resume. Try again.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-2"
                        nativeButton={false}
                        render={<Link to="/admin/resumes" />}
                    >
                        <ArrowLeftIcon />
                        All resumes
                    </Button>
                    <Input
                        aria-label="Resume name"
                        placeholder="Resume name, e.g. Front-end"
                        value={name}
                        maxLength={60}
                        onChange={(event) => setName(event.target.value)}
                        className="w-72"
                    />
                </div>
                <Button onClick={save} disabled={saving || status !== "idle"}>
                    {saving ? "Saving…" : submitLabel}
                </Button>
            </div>
            <p className="text-sm text-muted-foreground">
                Edit the Typst source; it compiles to a PDF in your browser. Saving stores the source and the PDF. Turn
                on <span className="font-medium">Published</span> in the list to put a resume on{" "}
                <span className="font-mono">/resume</span>.
            </p>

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
