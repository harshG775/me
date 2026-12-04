import { useReducedMotion, useScroll, useSpring } from "motion/react";
import * as m from "motion/react-m";
import { useRef } from "react";

import { RevealItem } from "#/components/site/reveal";
import type { ExperienceItem } from "#/lib/portfolio/types";
import { cn } from "cn";

/**
 * Roles on a vertical timeline, newest first. A thin rail runs past a node for each role and fills with the accent
 * colour as you scroll down through the list, so it also shows how far along the career you've read. The rail fades
 * out below the last role. Dates sit left of the rail on wider screens and above the role on narrow ones.
 */
export function ExperienceList({ items, showBullets = false }: { items: ExperienceItem[]; showBullets?: boolean }) {
    const listRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();

    // 0 when the top of the list reaches the middle of the screen, 1 when its bottom does.
    const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 55%", "end 55%"] });
    const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

    return (
        // --rail is the rail's distance from the left edge: the middle of the 1.25rem node column.
        <div ref={listRef} className="relative [--rail:0.625rem] sm:[--rail:12.875rem]">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 bottom-0 left-(--rail) w-0.5 -translate-x-1/2 rounded-full bg-foreground/15 mask-[linear-gradient(to_bottom,black_calc(100%-2rem),transparent)]"
            >
                <m.div
                    className="size-full origin-top bg-primary dark:bg-sidebar-primary"
                    style={{ scaleY: reduceMotion ? 1 : fill }}
                />
            </div>

            <ol>
                {items.map((item, index) => (
                    <RevealItem
                        key={`${item.title}-${item.date}`}
                        index={index}
                        className="grid grid-cols-[1.25rem_1fr] gap-x-5 pb-10 last:pb-0 sm:grid-cols-[11rem_1.25rem_1fr]"
                    >
                        <span
                            aria-hidden="true"
                            className={cn(
                                "relative z-10 col-start-1 row-start-1 mt-[9px] size-2.5 justify-self-center rounded-full border border-foreground/30 bg-background sm:col-start-2",
                                item.isCurrent &&
                                    "border-primary bg-primary ring-4 ring-primary/15 dark:border-sidebar-primary dark:bg-sidebar-primary",
                            )}
                        />
                        <p className="col-start-2 row-start-1 text-sm leading-7 whitespace-nowrap text-muted-foreground tabular-nums sm:col-start-1 sm:text-right">
                            {item.date}
                        </p>
                        <div className="col-start-2 row-start-2 sm:col-start-3 sm:row-start-1">
                            <h3 className="font-heading text-xl">
                                {item.title}
                                {item.isCurrent && (
                                    <span className="ml-2 rounded-full border px-2 py-0.5 align-middle font-sans text-xs font-medium text-primary dark:text-sidebar-primary">
                                        Now
                                    </span>
                                )}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {item.subtitle}
                                {item.meta ? ` / ${item.meta}` : ""}
                            </p>
                            {showBullets && item.bullets.length > 0 && (
                                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm leading-relaxed marker:text-muted-foreground">
                                    {item.bullets.map((bullet) => (
                                        <li key={bullet}>{bullet}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </RevealItem>
                ))}
            </ol>
        </div>
    );
}

/**
 * Roles as short notes for the home page's side column: a rule down the left of each, in the accent colour for the
 * current one, then the title, where, and when.
 */
export function ExperienceNotes({ items }: { items: ExperienceItem[] }) {
    return (
        <ol className="space-y-6">
            {items.map((item, index) => (
                <RevealItem
                    key={`${item.title}-${item.date}`}
                    index={index}
                    className={cn(
                        "border-l-2 pl-4",
                        item.isCurrent ? "border-primary dark:border-sidebar-primary" : "border-border",
                    )}
                >
                    <h3 className="font-heading text-lg leading-snug">
                        {item.title}
                        {item.isCurrent && (
                            <span className="ml-2 rounded-full border px-2 py-0.5 align-middle font-sans text-xs font-medium text-primary dark:text-sidebar-primary">
                                Now
                            </span>
                        )}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        {item.subtitle}
                        {item.meta ? ` / ${item.meta}` : ""}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">{item.date}</p>
                </RevealItem>
            ))}
        </ol>
    );
}
