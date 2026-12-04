import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { Container } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import type { SiteChrome } from "#/lib/portfolio/types";
import { cn } from "cn";

/** Ignore tiny scroll movements so the floating bar doesn't flicker. */
const SCROLL_DELTA = 8;
/** How far down the page must be before the floating bar may appear. */
const REVEAL_AFTER = 120;

/** True while the page is scrolled past the top and the last meaningful scroll was upwards. */
function useRevealOnScrollUp() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let lastY = window.scrollY;

        const update = () => {
            const y = window.scrollY;
            if (y <= REVEAL_AFTER) {
                setVisible(false);
            } else if (Math.abs(y - lastY) >= SCROLL_DELTA) {
                setVisible(y < lastY);
            } else {
                return;
            }
            lastY = y;
        };

        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, []);

    return visible;
}

/** Scroll distance, in pixels, over which the top bar fades from fully visible to gone. */
const FADE_DISTANCE = 100;

/**
 * Fades an element out in step with the scroll position: opaque at the top, gone after FADE_DISTANCE pixels.
 * It writes the style directly so scrolling doesn't re-render the page, and skips the fade when the user prefers
 * reduced motion.
 */
function useScrollFade(ref: React.RefObject<HTMLElement | null>) {
    useEffect(() => {
        const element = ref.current;
        if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let frame = 0;
        const apply = () => {
            frame = 0;
            const progress = Math.min(Math.max(window.scrollY / FADE_DISTANCE, 0), 1);
            element.style.opacity = String(1 - progress);
            // Once invisible, keep it out of the tab order too.
            element.inert = progress >= 1;
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(apply);
        };

        apply();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            cancelAnimationFrame(frame);
        };
    }, [ref]);
}

const navLinkClass =
    "relative py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform data-[status=active]:after:scale-x-100 motion-reduce:after:transition-none";

function NavLinks({ nav }: Pick<SiteChrome, "nav">) {
    return (
        <>
            {nav.map((item) => (
                <SiteLink key={item.href} href={item.href} className={navLinkClass}>
                    {item.label}
                </SiteLink>
            ))}
        </>
    );
}

/**
 * Two navigation bars. The full header is pinned to the top of the page and fades out as you scroll. A compact floating bar slides in from the top whenever you scroll back up, so the menu is always one
 * gesture away.
 */
export function SiteHeader({ name, logoUrl, nav }: Pick<SiteChrome, "name" | "logoUrl" | "nav">) {
    const floatingVisible = useRevealOnScrollUp();
    const headerRef = useRef<HTMLElement>(null);
    useScrollFade(headerRef);

    return (
        <>
            <header ref={headerRef} className="sticky top-0 z-40 pt-3">
                <Container size="wide" className="flex h-12 items-center justify-between gap-3 sm:gap-6">
                    <Link to="/" aria-label={`${name}, home`} className="flex shrink-0 items-center gap-2.5">
                        <img src={logoUrl} alt="" width={32} height={32} className="size-8 rounded-full" />
                        <span className="font-heading text-lg tracking-[0.02em] whitespace-nowrap max-[350px]:sr-only sm:text-xl">
                            {name}
                        </span>
                    </Link>
                    <nav aria-label="Primary" className="flex items-center gap-3.5 sm:gap-5">
                        <NavLinks nav={nav} />
                    </nav>
                </Container>
            </header>

            <div className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-4">
                <nav
                    aria-label="Quick navigation"
                    inert={!floatingVisible}
                    className={cn(
                        // Tailwind v4 slides with the `translate` property, so that is what must be transitioned.
                        "pointer-events-auto flex h-12 items-center gap-4 rounded-full border bg-background/85 px-4 shadow-md backdrop-blur-md transition-[translate,opacity] focus-within:translate-y-0 focus-within:opacity-100 motion-reduce:transition-none",
                        floatingVisible
                            ? "translate-y-0 opacity-100 duration-300 ease-out"
                            : "-translate-y-[calc(100%+1rem)] opacity-0 duration-200 ease-in",
                    )}
                >
                    <Link to="/" aria-label={`${name}, home`}>
                        <img src={logoUrl} alt="" width={32} height={32} className="size-8 rounded-full" />
                    </Link>
                    <span aria-hidden="true" className="h-5 w-px bg-border" />
                    <div className="flex items-center gap-5">
                        <NavLinks nav={nav} />
                    </div>
                </nav>
            </div>
        </>
    );
}
