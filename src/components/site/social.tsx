import type { ComponentType, SVGProps } from "react";

import { GithubIcon } from "#/components/icons/github-icon";
import { LinkedinIcon } from "#/components/icons/linkedin-icon";
import type { SocialPlatform } from "#/lib/portfolio/types";

/** Add an entry here when a new platform is added to `SOCIAL_PLATFORMS`. */
export const socialMeta: Record<SocialPlatform, { label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }> = {
    github: { label: "GitHub", Icon: GithubIcon },
    linkedin: { label: "LinkedIn", Icon: LinkedinIcon },
};
