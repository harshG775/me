/** Dependency-free so client code (forms, validators) can import it without pulling in the database layer. */

export const SOCIAL_PLATFORMS = ["github", "linkedin"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const PROJECT_CATEGORIES = ["Professional", "Personal", "Open source"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

/** Thrown when the profile row is missing (database not seeded yet); the site shows a placeholder instead of an error. */
export const PROFILE_MISSING_MESSAGE = "Profile is not set up";

/** How long the browser reuses a public page's data before refetching, matching the edge cache's 5-minute freshness. */
export const PUBLIC_STALE_TIME = 5 * 60 * 1000;
