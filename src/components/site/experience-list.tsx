import * as m from "motion/react-m";

import { RailReveal, RailTrack, popIn } from "#/components/site/rail";
import type { ExperienceItem } from "#/lib/portfolio/types";
import { cn } from "cn";

/**
 * Roles on a vertical timeline, newest first. One rail runs past a dot for each role, in the accent colour at the
 * current role and fading towards the oldest, so it reads as "now, receding into the past". When the list first
 * scrolls into view the rail is drawn upward and each dot pops as it is reached (see `rail.tsx`). Dates sit left of
 * the rail on wider screens and above the role on narrow ones.
 */
export function ExperienceList({ items, showBullets = false }: { items: ExperienceItem[]; showBullets?: boolean }) {
    return (
        // --rail is the rail's distance from the left edge: the middle of the 1.25rem node column.
        <RailReveal className="relative [--rail:0.625rem] sm:[--rail:12.875rem]">
            <RailTrack className="top-3.5 bottom-0 left-(--rail) w-0.5" />

            <ol>
                {items.map((item, index) => (
                    <li
                        key={`${item.title}-${item.date}`}
                        className="grid grid-cols-[1.25rem_1fr] gap-x-5 pb-10 last:pb-0 sm:grid-cols-[11rem_1.25rem_1fr]"
                    >
                        <m.span
                            aria-hidden="true"
                            className={cn(
                                "relative z-10 col-start-1 row-start-1 mt-[9px] size-2.5 justify-self-center rounded-full border border-foreground/30 bg-background sm:col-start-2",
                                item.isCurrent &&
                                    "border-primary bg-primary ring-4 ring-primary/15 dark:border-sidebar-primary dark:bg-sidebar-primary",
                            )}
                            variants={popIn(index, items.length)}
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
                    </li>
                ))}
            </ol>
        </RailReveal>
    );
}

/**
 * Roles as short notes for the home page's side column: the same rail as the full timeline, with a dot and then the
 * title, where, and when for each role.
 */
export function ExperienceNotes({ items }: { items: ExperienceItem[] }) {
    return (
        <RailReveal className="relative">
            {/* The rail runs through the middle of the 10px dots, which sit at the left edge. */}
            <RailTrack className="top-3.5 bottom-0 left-[5px] w-0.5" />

            <ol className="space-y-6">
                {items.map((item, index) => (
                    <li key={`${item.title}-${item.date}`} className="relative pl-7">
                        <m.span
                            aria-hidden="true"
                            className={cn(
                                "absolute top-[9px] left-0 z-10 size-2.5 rounded-full border border-foreground/30 bg-background",
                                item.isCurrent &&
                                    "border-primary bg-primary ring-4 ring-primary/15 dark:border-sidebar-primary dark:bg-sidebar-primary",
                            )}
                            variants={popIn(index, items.length)}
                        />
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
                    </li>
                ))}
            </ol>
        </RailReveal>
    );
}
