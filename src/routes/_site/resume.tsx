import { PUBLIC_STALE_TIME } from "#/lib/portfolio/constants";
import { createFileRoute } from "@tanstack/react-router";
import { DownloadIcon, ExternalLinkIcon } from "lucide-react";

import { Container } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { Button } from "#/components/ui/button";
import { getResumeStatus } from "#/lib/portfolio/portfolio.functions";

export const Route = createFileRoute("/_site/resume")({
    staleTime: PUBLIC_STALE_TIME,
    preloadStaleTime: PUBLIC_STALE_TIME,
    loader: () => getResumeStatus(),
    head: () => ({ meta: [{ title: "Resume" }] }),
    component: ResumePage,
});

function ResumePage() {
    const published = Route.useLoaderData();

    return (
        <main>
            <Container className="pt-16 pb-16 sm:pt-24">
                {published ? <PublishedResume version={published.updatedAt} /> : <NotPublished />}
            </Container>
        </main>
    );
}

function PublishedResume({ version }: { version: number }) {
    // The version changes on every publish, which busts the cache of the long-lived PDF response.
    const pdfUrl = `/resume.pdf?v=${version}`;
    const updated = new Date(version).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

    return (
        <>
            <div
                className="reveal mt-2 flex flex-wrap items-end justify-between gap-4"
                style={{ "--i": 1 } as React.CSSProperties}
            >
                <div>
                    <h1 className="font-heading text-4xl sm:text-6xl">My resume</h1>
                    <p className="mt-2 text-sm text-muted-foreground">Updated {updated}</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        nativeButton={false}
                        render={<a href={pdfUrl} target="_blank" rel="noreferrer" />}
                    >
                        <ExternalLinkIcon />
                        Open
                    </Button>
                    <Button nativeButton={false} render={<a href={pdfUrl} download="Harsh_Gaur_Resume.pdf" />}>
                        <DownloadIcon />
                        Download
                    </Button>
                </div>
            </div>
            {/* The viewer's own toolbar is hidden so the page reads as a document; Open and Download cover it. */}
            <object
                data={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`}
                type="application/pdf"
                aria-label="Resume"
                className="reveal mt-8 hidden aspect-[1/1.414] md:block w-full rounded-md bg-white shadow-lg ring-1 ring-border"
                style={{ "--i": 2 } as React.CSSProperties}
            >
                {/* Mobile browsers can't embed PDFs, so they get a plain link. */}
                <p className="p-6 text-center text-sm text-neutral-600">
                    Your browser can't show the PDF here.{" "}
                    <a href={pdfUrl} className="text-primary underline">
                        Open the resume
                    </a>
                </p>
            </object>
            <p
                className="reveal mt-4 text-center text-xs text-muted-foreground"
                style={{ "--i": 3 } as React.CSSProperties}
            >
                Built with{" "}
                <SiteLink
                    href="https://anchor.harshgaur.in"
                    className="underline decoration-1 underline-offset-4 transition-colors hover:text-foreground"
                >
                    Anchor
                </SiteLink>
                , my own browser-based resume builder.
            </p>
        </>
    );
}

function NotPublished() {
    return (
        <>
            <h1 className="reveal mt-2 font-heading text-4xl sm:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>
                My resume
            </h1>
            <p className="reveal mt-6 text-lg text-muted-foreground" style={{ "--i": 2 } as React.CSSProperties}>
                The resume isn't published yet. Check back soon.
            </p>
        </>
    );
}
