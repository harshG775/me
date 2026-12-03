import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { revealProps } from "#/components/site/reveal";

import { cn } from "cn";

/** Small monospace label used above headings and for metadata. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <p className={cn("font-mono text-xs tracking-wider text-muted-foreground uppercase", className)}>{children}</p>
    );
}

/** A page section: a monospace eyebrow, a serif heading and the content, in the site column. */
export function Section({
    id,
    eyebrow,
    title,
    action,
    children,
}: {
    id?: string;
    eyebrow?: string;
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <m.section
            id={id}
            aria-labelledby={id ? `${id}-heading` : undefined}
            className="scroll-mt-20 py-12 sm:py-16"
            {...revealProps}
        >
            <div className="flex items-end justify-between gap-4">
                <div>
                    {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
                    <h2 id={id ? `${id}-heading` : undefined} className="mt-1 font-heading text-3xl sm:text-4xl">
                        {title}
                    </h2>
                </div>
                {action}
            </div>
            <div className="mt-8">{children}</div>
        </m.section>
    );
}

/** The shared page column. `wide` is for the header and footer, which span further than the reading column. */
export function Container({
    children,
    className,
    size = "default",
}: {
    children: ReactNode;
    className?: string;
    size?: "default" | "wide";
}) {
    return (
        <div className={cn("mx-auto w-full px-5 sm:px-6", size === "wide" ? "max-w-7xl" : "max-w-3xl", className)}>
            {children}
        </div>
    );
}
