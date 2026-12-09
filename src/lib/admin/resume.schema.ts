import { z } from "zod";

/** A PDF is about 60 KB; D1 rows are capped at 2 MB, so 1 MB of base64 is a generous ceiling. */
export const MAX_PDF_BASE64 = 1_000_000;

/** Base64 of the `%PDF-` magic bytes, so only real PDFs are stored. */
const PDF_BASE64_PREFIX = "JVBERi0";

export const resumeInputSchema = z.object({
    name: z.string().trim().min(1, "Give the resume a name").max(60, "Keep the name under 60 characters"),
    typstSource: z.string().min(1, "The resume source can't be empty").max(100_000),
    pdfBase64: z
        .string()
        .max(MAX_PDF_BASE64, "The PDF is too large")
        .regex(/^[A-Za-z0-9+/]+={0,2}$/, "Invalid PDF data")
        .refine((value) => value.startsWith(PDF_BASE64_PREFIX), "Not a PDF"),
});

export type ResumeInput = z.infer<typeof resumeInputSchema>;
