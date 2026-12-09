import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";

import { db } from "#/lib/db";
import { resume } from "#/lib/db/schema";

/** Serves the published resume's PDF, compiled in the admin. The public site never loads the Typst compiler. */
export const Route = createFileRoute("/resume.pdf")({
    server: {
        handlers: {
            GET: async () => {
                const row = await db
                    .select({ pdfBase64: resume.pdfBase64 })
                    .from(resume)
                    .where(eq(resume.isPublished, true))
                    .get();
                if (!row?.pdfBase64) return new Response("Not found", { status: 404 });

                const bytes = Uint8Array.from(atob(row.pdfBase64), (char) => char.charCodeAt(0));
                return new Response(bytes, {
                    headers: {
                        "Content-Type": "application/pdf",
                        "Content-Disposition": 'inline; filename="Harsh_Gaur_Resume.pdf"',
                        // The page links here with `?v=<updatedAt>`, so a new publish gets a fresh URL.
                        "Cache-Control": "public, max-age=3600",
                    },
                });
            },
        },
    },
});
