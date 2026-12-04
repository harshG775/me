import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { revealProps } from "#/components/site/reveal";

import { cn } from "cn";

/** Quiet supporting line used for metadata and short lead-ins. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
    return <p className={cn("text-sm text-muted-foreground", className)}>{children}</p>;
}

/** The small label above a page title, set like the reference's section tags. */
export function PageTag({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <p className={cn("font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase", className)}>
            {children}
        </p>
    );
}

/** A section heading: letter-spaced serif in a softened ink, with an optional link to the right. */
export function SectionHeading({
    id,
    title,
    action,
    centered = false,
}: {
    id?: string;
    title: string;
    action?: ReactNode;
    centered?: boolean;
}) {
    return (
        <div className={cn("flex items-end gap-4", centered ? "justify-center" : "justify-between")}>
            <h2
                id={id ? `${id}-heading` : undefined}
                className="font-heading text-2xl tracking-[0.08em] text-foreground/80 sm:text-[1.65rem]"
            >
                {title}
            </h2>
            {action}
        </div>
    );
}

/** A page section: a serif heading and the content, in the site column. */
export function Section({
    id,
    title,
    action,
    centered = false,
    children,
}: {
    id?: string;
    title: string;
    action?: ReactNode;
    /** Centres the heading and content, for closing call-to-action sections. */
    centered?: boolean;
    children: ReactNode;
}) {
    return (
        <m.section
            id={id}
            aria-labelledby={id ? `${id}-heading` : undefined}
            className={cn("scroll-mt-20 py-12 sm:py-16", centered && "text-center")}
            {...revealProps}
        >
            <SectionHeading id={id} title={title} action={action} centered={centered} />
            <div className="mt-8">{children}</div>
        </m.section>
    );
}

/**
 * The shared page column. `wide` is the home page's two-column body; `nav` is the header and footer, which sit a
 * little narrower than it, as on the reference.
 */
const containerWidth = {
    default: "max-w-3xl",
    /** The home page's hero, wide enough for the tagline to stay on one line. */
    hero: "max-w-4xl",
    wide: "max-w-7xl",
    nav: "max-w-[67rem]",
} as const;

export function Container({
    children,
    className,
    size = "default",
}: {
    children: ReactNode;
    className?: string;
    size?: keyof typeof containerWidth;
}) {
    return <div className={cn("mx-auto w-full px-5 sm:px-6", containerWidth[size], className)}>{children}</div>;
}
