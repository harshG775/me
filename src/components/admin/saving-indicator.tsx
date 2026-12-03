/** Fixed-height status line so showing it never shifts the layout. */
export function SavingIndicator({ saving }: { saving: boolean }) {
    return (
        <p role="status" aria-live="polite" className="h-4 text-xs text-muted-foreground">
            {saving ? "Saving…" : ""}
        </p>
    );
}
