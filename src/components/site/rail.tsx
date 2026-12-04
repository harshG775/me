import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { cn } from "cn";

/** Seconds a rail takes to rise from its last stop to its first. */
const DRAW_SECONDS = 1.6;
const DRAW_EASE = [0.45, 0, 0.2, 1] as const;

/**
 * Wraps a list that has a rail, and starts the rail's animation once, the first time the list scrolls into view (or
 * on load, if it is already on screen). Motion watches this wrapper rather than the rail itself: the rail starts with
 * no height, and an element with no area never counts as in view. Everything inside that uses `RailTrack` or
 * `popIn` plays along.
 */
export function RailReveal({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <m.div className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: "some" }}>
            {children}
        </m.div>
    );
}

/**
 * The rail: a line in the accent colour that fades out downwards, drawn upward from the bottom, with an accent
 * circle at its tip that ends on the first stop and fades into it. Position and width come from `className`
 * (for example `absolute top-3.5 bottom-0 left-2.5 w-0.5`); it is centred on its left edge. Must sit inside a
 * `RailReveal`.
 */
export function RailTrack({ className }: { className: string }) {
    return (
        <div aria-hidden="true" className={cn("pointer-events-none absolute -translate-x-1/2", className)}>
            {/* Motion sets its own transform-origin, so the grow-from-the-bottom is set here, not in a class. */}
            <m.div
                className="size-full rounded-full bg-linear-to-b from-primary via-primary/40 to-transparent dark:from-sidebar-primary dark:via-sidebar-primary/40"
                style={{ originY: 1 }}
                variants={{
                    hidden: { scaleY: 0 },
                    shown: { scaleY: 1, transition: { duration: DRAW_SECONDS, ease: DRAW_EASE } },
                }}
            />
            <m.span
                className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-4 ring-primary/15 dark:bg-sidebar-primary"
                variants={{
                    hidden: { top: "100%", opacity: 1 },
                    shown: {
                        top: "0%",
                        opacity: [1, 1, 0],
                        transition: {
                            top: { duration: DRAW_SECONDS, ease: DRAW_EASE },
                            opacity: { duration: DRAW_SECONDS, times: [0, 0.85, 1] },
                        },
                    },
                }}
            />
        </div>
    );
}

/**
 * Variants for a stop on the rail (a dot or a number) that pops in as the rail reaches it. The last stop is reached
 * first and the first one last. Stops are assumed to be about evenly spaced, which is close enough to look right.
 */
export function popIn(index: number, count: number) {
    const gaps = Math.max(count - 1, 1);
    return {
        hidden: { scale: 0 },
        shown: {
            scale: 1,
            transition: {
                type: "spring",
                stiffness: 380,
                damping: 18,
                delay: DRAW_SECONDS * 0.75 * ((count - 1 - index) / gaps),
            },
        },
    } as const;
}
