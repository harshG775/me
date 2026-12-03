import { useBackgroundEffect } from "#/components/providers/background-effect";
import { type ThemeMode, useThemeMode } from "#/components/providers/theme-provider";
import { Container } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { socialMeta } from "#/components/site/social";
import type { SiteChrome } from "#/lib/portfolio/types";
import { cn } from "cn";

const themeOptions: { mode: ThemeMode; label: string }[] = [
    { mode: "light", label: "Light" },
    { mode: "auto", label: "System" },
    { mode: "dark", label: "Dark" },
];

const linkClass =
    "text-base text-foreground/85 underline-offset-4 transition-colors hover:text-foreground hover:underline";

/** The small raised arrow that marks links leaving the site. */
const External = () => (
    <span aria-hidden="true" className="ml-0.5 align-super text-[10px]">
        &#8599;
    </span>
);

function Column({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
    return (
        <div className="space-y-3">
            <p className="font-mono text-[11px] text-muted-foreground">
                {index} {title}
            </p>
            <ul className="space-y-2.5">{children}</ul>
        </div>
    );
}

/** Hairlines just outside each corner of the panel, like crop marks on a print proof. */
function CropMarks() {
    const mark = "absolute hidden bg-foreground/25 lg:block";
    return (
        <>
            <span aria-hidden="true" className={cn(mark, "-top-6 left-0 h-3.5 w-px")} />
            <span aria-hidden="true" className={cn(mark, "top-0 -left-6 h-px w-3.5")} />
            <span aria-hidden="true" className={cn(mark, "-top-6 right-0 h-3.5 w-px")} />
            <span aria-hidden="true" className={cn(mark, "top-0 -right-6 h-px w-3.5")} />
            <span aria-hidden="true" className={cn(mark, "-bottom-6 left-0 h-3.5 w-px")} />
            <span aria-hidden="true" className={cn(mark, "bottom-0 -left-6 h-px w-3.5")} />
            <span aria-hidden="true" className={cn(mark, "-right-0 -bottom-6 h-3.5 w-px")} />
            <span aria-hidden="true" className={cn(mark, "-right-6 bottom-0 h-px w-3.5")} />
        </>
    );
}

/** A label followed by a row of text buttons, one of which is selected (the footer's display settings). */
function OptionRow<T extends string>({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: T;
    options: { value: T; label: string }[];
    onChange: (value: T) => void;
}) {
    const labelId = `option-${label.toLowerCase().replace(/s+/g, "-")}`;

    return (
        <li className="flex flex-wrap items-baseline gap-x-2 text-base text-muted-foreground">
            <span id={labelId}>{label}</span>
            <span role="group" aria-labelledby={labelId} className="flex flex-wrap items-baseline gap-x-1.5">
                {options.map((option, position) => (
                    <span key={option.value} className="flex items-baseline gap-x-1.5">
                        {position > 0 && <span aria-hidden="true">&middot;</span>}
                        <button
                            type="button"
                            aria-pressed={value === option.value}
                            onClick={() => onChange(option.value)}
                            className={cn(
                                "whitespace-nowrap underline-offset-4 transition-colors hover:text-foreground",
                                value === option.value && "text-foreground underline",
                            )}
                        >
                            {option.label}
                        </button>
                    </span>
                ))}
            </span>
        </li>
    );
}

export function SiteFooter({ name, nav, footer }: Pick<SiteChrome, "name" | "nav" | "footer">) {
    const { mode, setMode } = useThemeMode();
    const effect = useBackgroundEffect();

    return (
        // The page sets overflow-wrap:anywhere on <body>; the footer should wrap at spaces only.
        <footer className="wrap-normal mt-24 pt-16 pb-10">
            <Container size="wide">
                <div className="relative bg-card px-6 py-8 text-card-foreground sm:px-12 sm:py-12">
                    <CropMarks />

                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <p className="font-heading text-[1.9rem] leading-none font-semibold">{name}</p>
                        <p className="font-heading text-base text-muted-foreground italic">{footer.tagline}</p>
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-8 border-t pt-8 sm:grid-cols-4">
                        <Column index="01" title="Pages">
                            {nav.map((item) => (
                                <li key={item.href}>
                                    <SiteLink href={item.href} className={linkClass}>
                                        {item.label}
                                    </SiteLink>
                                </li>
                            ))}
                        </Column>

                        <Column index="02" title="Contact">
                            <li>
                                <a href={`mailto:${footer.email}`} className={linkClass}>
                                    Send email
                                    <External />
                                </a>
                            </li>
                            {footer.socialLinks.map(({ platform, url }) => (
                                <li key={platform}>
                                    <SiteLink href={url} className={linkClass}>
                                        {socialMeta[platform].label}
                                        <External />
                                    </SiteLink>
                                </li>
                            ))}
                        </Column>

                        <Column index="03" title="More">
                            <li>
                                <SiteLink href={footer.resumeUrl} className={linkClass}>
                                    Resume
                                </SiteLink>
                            </li>
                            <li>
                                <SiteLink href="/sitemap.xml" className={linkClass}>
                                    Sitemap
                                </SiteLink>
                            </li>
                        </Column>

                        <Column index="04" title="Display">
                            <OptionRow
                                label="Theme"
                                value={mode}
                                options={themeOptions.map(({ mode: value, label }) => ({ value, label }))}
                                onChange={setMode}
                            />
                            <OptionRow
                                label="Background effect"
                                value={effect.enabled ? "on" : "off"}
                                options={[
                                    { value: "off", label: "Off" },
                                    { value: "on", label: "On" },
                                ]}
                                onChange={(value) => effect.setEnabled(value === "on")}
                            />
                        </Column>
                    </div>
                </div>

                <p className="mt-6 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    &copy; {new Date().getFullYear()} {name} &mdash; TanStack Start on Cloudflare
                </p>
            </Container>
        </footer>
    );
}
