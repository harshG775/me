import { MailIcon } from "#/components/icons/mail-icon";
import { ResumeIcon } from "#/components/icons/resume-icon";
import { Container, Eyebrow } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { socialMeta } from "#/components/site/social";
import { Tooltip, TooltipContent, TooltipTrigger } from "#/components/ui/tooltip";
import type { Hero as HeroContent } from "#/lib/portfolio/types";

const iconButtonClass =
    "flex size-10 items-center justify-center rounded-full text-lg text-muted-foreground transition-[color,background-color,translate] hover:-translate-y-0.5 hover:bg-primary/10 hover:text-foreground motion-reduce:transition-none";

function IconLink({
    label,
    href,
    download,
    children,
}: {
    label: string;
    href: string;
    download?: boolean;
    children: React.ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <SiteLink href={href} aria-label={label} download={download} className={iconButtonClass}>
                        {children}
                    </SiteLink>
                }
            />
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}

export function Hero({ hero, intro }: { hero: HeroContent; intro?: string }) {
    return (
        <Container size="hero" className="pt-16 pb-6 text-center sm:pt-24">
            <img
                src={hero.avatarUrl}
                alt={hero.avatarAlt}
                width={96}
                height={96}
                className="reveal mx-auto size-[96px] rounded-full bg-muted object-cover ring-1 ring-border ring-offset-4 ring-offset-background"
            />
            {/* Both lines are one size, set in light sans like the reference; the serif stays for the emphasis. */}
            <h1
                className="reveal mt-8 font-sans text-3xl leading-[1.25] font-light tracking-tight sm:text-4xl"
                style={{ "--i": 1 } as React.CSSProperties}
            >
                Hi, I&rsquo;m <span className="font-medium text-primary dark:text-sidebar-primary">{hero.name}</span>.
            </h1>
            <p
                className="reveal mt-2 font-sans text-3xl leading-[1.5] font-light tracking-tight text-foreground/85 sm:text-4xl"
                style={{ "--i": 2 } as React.CSSProperties}
            >
                {hero.tagline.prefix}{" "}
                <em className="font-heading font-medium text-foreground">{hero.tagline.emphasis}</em>{" "}
                {hero.tagline.suffix}{" "}
                {/* Kept as one unit so the star, badge and cursor wrap together on narrow screens. */}
                <span className="whitespace-nowrap">
                    <span aria-hidden="true" className="text-primary dark:text-sidebar-primary">
                        &#10022;
                    </span>{" "}
                    <span className="rounded-full border border-primary/25 px-4 py-1 align-middle font-mono text-[0.6em] tracking-normal text-primary not-italic dark:border-sidebar-primary/30 dark:text-sidebar-primary">
                        {hero.tagline.badge}
                    </span>
                    <span
                        aria-hidden="true"
                        className="caret ml-1.5 inline-block h-[0.9em] w-0.5 translate-y-0.5 bg-primary dark:bg-sidebar-primary"
                    />
                </span>
            </p>
            <Eyebrow className="reveal mt-6 text-xs tracking-[0.12em] uppercase">{hero.subtext}</Eyebrow>
            {intro && (
                <p
                    className="reveal mt-8 mx-auto max-w-prose font-heading text-lg leading-relaxed text-muted-foreground italic sm:text-xl"
                    style={{ "--i": 3 } as React.CSSProperties}
                >
                    {intro}
                </p>
            )}
            <div
                className="reveal mt-8 flex items-center justify-center gap-2"
                style={{ "--i": 4 } as React.CSSProperties}
            >
                {hero.socialLinks.map(({ platform, url }) => {
                    const { label, Icon } = socialMeta[platform];
                    return (
                        <IconLink key={platform} label={label} href={url}>
                            <Icon />
                        </IconLink>
                    );
                })}
                <IconLink label="Email" href={`mailto:${hero.email}`}>
                    <MailIcon />
                </IconLink>
                <IconLink label="Resume" href={hero.resumeUrl}>
                    <ResumeIcon />
                </IconLink>
            </div>
        </Container>
    );
}
