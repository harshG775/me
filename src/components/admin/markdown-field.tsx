import { useState } from "react";

import { FormField } from "#/components/admin/form-field";
import { Markdown } from "#/components/site/markdown";
import { Textarea } from "#/components/ui/textarea";
import { cn } from "cn";

type MarkdownFieldProps = {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    hint?: string;
    error?: string;
};

/** A markdown textarea with a Write/Preview switch. The preview uses the same renderer as the public site. */
export function MarkdownField({ id, label, value, onChange, onBlur, hint, error }: MarkdownFieldProps) {
    const [tab, setTab] = useState<"write" | "preview">("write");

    return (
        <FormField label={label} htmlFor={id} hint={hint} error={error}>
            <div role="tablist" aria-label={`${label} mode`} className="inline-flex rounded-md border p-0.5 text-xs">
                {(["write", "preview"] as const).map((name) => (
                    <button
                        key={name}
                        type="button"
                        role="tab"
                        aria-selected={tab === name}
                        onClick={() => setTab(name)}
                        className={cn(
                            "rounded px-3 py-1 capitalize transition-colors",
                            tab === name ? "bg-muted font-medium" : "text-muted-foreground hover:text-foreground",
                        )}
                    >
                        {name}
                    </button>
                ))}
            </div>

            {tab === "write" ? (
                <Textarea
                    id={id}
                    rows={16}
                    className="font-mono text-sm"
                    value={value}
                    onBlur={onBlur}
                    onChange={(event) => onChange(event.target.value)}
                />
            ) : (
                <div className="min-h-40 rounded-md border p-4">
                    {value.trim() ? (
                        <Markdown>{value}</Markdown>
                    ) : (
                        <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>
                    )}
                </div>
            )}
        </FormField>
    );
}
