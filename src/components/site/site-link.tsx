import { Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";

type SiteLinkProps = Omit<ComponentProps<"a">, "href"> & {
    href: string;
    /** Extra classes while the link points at the current page (in-site links only). */
    activeClassName?: string;
};

/**
 * Renders a link whose target comes from the database: in-site paths (`/about`, `/#contact`) navigate client-side,
 * everything else (`https://...`, `mailto:`) is a normal anchor that opens in a new tab when it is a web URL.
 */
export function SiteLink({ href, activeClassName, children, ...props }: SiteLinkProps) {
    // Files such as /resume.pdf or /sitemap.xml are served as-is, not routed.
    const isFile = /\.[a-z0-9]+(#.*)?$/i.test(href);
    if (href.startsWith("/") && !href.startsWith("//") && !isFile) {
        const [path = "/", hash] = href.split("#");
        // The path is data, not a known route, so TanStack's typed `to` can't verify it.
        return (
            <Link
                to={(path || "/") as "/"}
                hash={hash}
                activeOptions={{ exact: true, includeHash: Boolean(hash) }}
                activeProps={activeClassName ? { className: activeClassName } : undefined}
                {...props}
            >
                {children}
            </Link>
        );
    }

    const isWeb = /^https?:\/\//.test(href);
    return (
        <a href={href} {...(isWeb ? { target: "_blank", rel: "noreferrer" } : {})} {...props}>
            {children}
        </a>
    );
}
