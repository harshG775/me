import { type ThemeMode, useThemeMode } from "#/components/providers/theme-provider";
import { Container, Eyebrow } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { socialMeta } from "#/components/site/social";
import type { SiteChrome } from "#/lib/portfolio/types";
import { cn } from "cn";

const themeOptions: { mode: ThemeMode; label: string }[] = [
    { mode: "light", label: "Light" },
    { mode: "dark", label: "Dark" },
    { mode: "auto", label: "System" },
];

const linkClass = "text-muted-foreground transition-colors hover:text-foreground";

export function SiteFooter({ name, nav, footer }: Pick<SiteChrome, "name" | "nav" | "footer">) {
    const { mode, setMode } = useThemeMode();

    return (
        <footer className="mt-24 border-t">
            <Container className="py-12">
                <p className="font-heading text-2xl italic">{footer.tagline}</p>

                <div className="mt-10 grid gap-8 text-sm sm:grid-cols-3">
                    <div className="space-y-3">
                        <Eyebrow>Pages</Eyebrow>
                        <ul className="space-y-2">
                            {nav.map((item) => (
                                <li key={item.href}>
                                    <SiteLink href={item.href} className={linkClass}>
                                        {item.label}
                                    </SiteLink>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-3">
                        <Eyebrow>Elsewhere</Eyebrow>
                        <ul className="space-y-2">
                            {footer.socialLinks.map(({ platform, url }) => (
                                <li key={platform}>
                                    <SiteLink href={url} className={linkClass}>
                                        {socialMeta[platform].label} &#8599;
                                    </SiteLink>
                                </li>
                            ))}
                            <li>
                                <a href={`mailto:${footer.email}`} className={linkClass}>
                                    Email &#8599;
                                </a>
                            </li>
                            <li>
                                <a href={footer.resumeUrl} download className={linkClass}>
                                    Resume &#10515;
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-3">
                        <Eyebrow>Theme</Eyebrow>
                        <div role="group" aria-label="Colour theme" className="inline-flex rounded-md border p-0.5">
                            {themeOptions.map((option) => (
                                <button
                                    key={option.mode}
                                    type="button"
                                    aria-pressed={mode === option.mode}
                                    onClick={() => setMode(option.mode)}
                                    className={cn(
                                        "rounded px-3 py-1 text-xs transition-colors",
                                        mode === option.mode
                                            ? "bg-muted font-medium text-foreground"
                                            : "text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex items-center justify-between text-xs text-muted-foreground">
                    <p>
                        &copy; {new Date().getFullYear()} {name}
                    </p>
                    <SiteLink href="/sitemap.xml" className={linkClass}>
                        Sitemap
                    </SiteLink>
                </div>
            </Container>
        </footer>
    );
}
