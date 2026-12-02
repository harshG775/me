import { Link } from "@tanstack/react-router";

import { Container } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import type { SiteChrome } from "#/lib/portfolio/types";

export function SiteHeader({ name, nav }: Pick<SiteChrome, "name" | "nav">) {
    return (
        <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
            <Container className="flex h-14 items-center justify-between gap-6">
                <Link to="/" className="font-heading text-xl tracking-[0.02em]">
                    {name}
                </Link>
                <nav aria-label="Primary" className="flex items-center gap-5 text-sm">
                    {nav.map((item) => (
                        <SiteLink
                            key={item.href}
                            href={item.href}
                            className="text-muted-foreground transition-colors hover:text-foreground"
                            activeClassName="text-foreground"
                        >
                            {item.label}
                        </SiteLink>
                    ))}
                </nav>
            </Container>
        </header>
    );
}
