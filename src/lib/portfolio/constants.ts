/** Dependency-free so client code (forms, validators) can import it without pulling in the database layer. */

export const SOCIAL_PLATFORMS = ["github", "linkedin"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const PROJECT_CATEGORIES = ["Professional", "Personal", "Open source"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
