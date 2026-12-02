import { MailIcon } from "#/components/icons/mail-icon";
import { ResumeIcon } from "#/components/icons/resume-icon";
import { Container, Eyebrow } from "#/components/site/section";
import { SiteLink } from "#/components/site/site-link";
import { socialMeta } from "#/components/site/social";
import { Tooltip, TooltipContent, TooltipTrigger } from "#/components/ui/tooltip";
import type { Hero as HeroContent } from "#/lib/portfolio/types";

const iconButtonClass =
    "flex size-10 items-center justify-center rounded-full border text-lg text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground";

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
        <Container className="pt-16 pb-6 sm:pt-24">
            <img
                src={hero.avatarUrl}
                alt={hero.avatarAlt}
                width={88}
                height={88}
                className="reveal size-[88px] rounded-full border bg-muted object-cover"
            />
            <h1
                className="reveal mt-8 font-heading text-4xl leading-[1.1] sm:text-6xl"
                style={{ "--i": 1 } as React.CSSProperties}
            >
                Hi, I&rsquo;m <span className="text-primary">{hero.name}</span>.
            </h1>
            <p
                className="reveal mt-3 font-heading text-2xl leading-snug text-muted-foreground sm:text-3xl"
                style={{ "--i": 2 } as React.CSSProperties}
            >
                {hero.tagline.prefix} <em className="text-foreground">{hero.tagline.emphasis}</em> {hero.tagline.suffix}{" "}
                <span className="whitespace-nowrap rounded-full border bg-primary/10 px-3 py-0.5 font-sans text-lg text-primary not-italic">
                    {hero.tagline.badge}
                </span>
            </p>
            <Eyebrow className="reveal mt-6">{hero.subtext}</Eyebrow>
            {intro && (
                <p
                    className="reveal mt-8 max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg"
                    style={{ "--i": 3 } as React.CSSProperties}
                >
                    {intro}
                </p>
            )}
            <div className="reveal mt-8 flex items-center gap-3" style={{ "--i": 4 } as React.CSSProperties}>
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
                <IconLink label="Download resume" href={hero.resumeUrl} download>
                    <ResumeIcon />
                </IconLink>
            </div>
        </Container>
    );
}
