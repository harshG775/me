import * as m from "motion/react-m";
import type { ReactNode } from "react";

/** Shared by everything that appears as it scrolls into view, so the whole site moves the same way. */
export const revealProps = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { type: "spring", stiffness: 110, damping: 20 },
} as const;

/** A list row that rises in as it scrolls into view, a little later than the one above it. */
export function RevealItem({
    children,
    className,
    index = 0,
}: {
    children: ReactNode;
    className?: string;
    index?: number;
}) {
    return (
        <m.li
            className={className}
            {...revealProps}
            transition={{ ...revealProps.transition, delay: Math.min(index, 4) * 0.06 }}
        >
            {children}
        </m.li>
    );
}
