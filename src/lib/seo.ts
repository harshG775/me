type SeoInput = {
    title: string;
    description?: string;
    /** Absolute URL of this page. */
    url: string;
    /** Absolute URL of the share image. */
    image?: string;
    siteName: string;
    type?: "website" | "article";
};

/** Title, description and Open Graph / Twitter tags, ready to spread into a route's `head.meta`. */
export function seo({ title, description, url, image, siteName, type = "website" }: SeoInput) {
    return [
        { title },
        ...(description ? [{ name: "description", content: description }] : []),
        { property: "og:title", content: title },
        ...(description ? [{ property: "og:description", content: description }] : []),
        { property: "og:type", content: type },
        { property: "og:url", content: url },
        { property: "og:site_name", content: siteName },
        ...(image ? [{ property: "og:image", content: image }] : []),
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        ...(description ? [{ name: "twitter:description", content: description }] : []),
        ...(image ? [{ name: "twitter:image", content: image }] : []),
    ];
}
