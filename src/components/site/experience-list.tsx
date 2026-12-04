import { RevealItem } from "#/components/site/reveal";
import type { ExperienceItem } from "#/lib/portfolio/types";

/** Roles as a quiet two-column list: dates on the left, role and highlights on the right. */
export function ExperienceList({ items, showBullets = false }: { items: ExperienceItem[]; showBullets?: boolean }) {
    return (
        <ol className="border-b">
            {items.map((item, index) => (
                <RevealItem
                    key={`${item.title}-${item.date}`}
                    index={index}
                    className="grid gap-x-8 gap-y-1 border-t py-6 sm:grid-cols-[10rem_1fr]"
                >
                    <p className="text-sm leading-7 text-muted-foreground tabular-nums">{item.date}</p>
                    <div>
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
    );
}
