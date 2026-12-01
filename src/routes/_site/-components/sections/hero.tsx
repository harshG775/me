import { ExternalLink } from "#/components/external-link";
import { MailIcon } from "#/components/icons/mail-icon";
import { ResumeIcon } from "#/components/icons/resume-icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "#/components/ui/tooltip";
import type { Hero as HeroContent } from "#/lib/portfolio/types";

import { socialMeta } from "../social";

const iconButtonClass =
    "flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-primary/10 hover:text-foreground text-lg";

export function Hero({ hero }: { hero: HeroContent }) {
    return (
        <section
            aria-labelledby="hero-heading"
            className="max-w-5xl mx-auto flex flex-col items-center px-4 py-20 lg:py-28 text-center"
        >
            <div className="mt-5 rounded-full">
                <img
                    src={hero.avatarUrl}
                    alt={hero.avatarAlt}
                    className="h-24 w-24 rounded-full bg-muted object-cover"
                />
            </div>
            <h1 id="hero-heading" className="mt-5 font-normal text-2xl lg:text-4xl">
                Hi, I'm <span className="font-medium text-primary">{hero.name}</span>
            </h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 font-normal text-2xl lg:text-4xl">
                <span className="pb-1">
                    {hero.tagline.prefix} <span className="italic text-primary">{hero.tagline.emphasis}</span>{" "}
                    {hero.tagline.suffix}
                </span>
                <span className="flex gap-1">
                    <span className="text-primary text-xl content-center">{"✦"}</span>
                    <span className="rounded-full border border-border px-5 py-1 text-primary bg-primary/10 font-medium text-2xl">
                        {hero.tagline.badge}
                    </span>
                </span>
            </div>
            <p className="mt-3 text-xs font-normal tracking-widest text-muted-foreground uppercase">{hero.subtext}</p>

            <div className="mt-8 flex items-center justify-center gap-3">
                {hero.socialLinks.map(({ platform, url }) => {
                    const { label, Icon } = socialMeta[platform];
                    return (
                        <Tooltip key={platform}>
                            <TooltipTrigger
                                render={
                                    <ExternalLink href={url}>
                                        <span className={iconButtonClass}>
                                            <Icon />
                                        </span>
                                    </ExternalLink>
                                }
                            />
                            <TooltipContent>{label}</TooltipContent>
                        </Tooltip>
                    );
                })}
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <a href={`mailto:${hero.email}`}>
                                <span className={iconButtonClass}>
                                    <MailIcon />
                                </span>
                            </a>
                        }
                    />
                    <TooltipContent>Email</TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <a href={hero.resumeUrl} download>
                                <span className={iconButtonClass}>
                                    <ResumeIcon />
                                </span>
                            </a>
                        }
                    />
                    <TooltipContent>Download resume</TooltipContent>
                </Tooltip>
            </div>
        </section>
    );
}
