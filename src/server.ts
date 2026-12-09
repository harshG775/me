import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import * as workers from "cloudflare:workers";

/**
 * Public pages are cached by Cloudflare (Workers Caching, enabled in wrangler.jsonc) so a visit never reaches D1
 * or this Worker. Freshness is controlled here:
 *  - the edge keeps a page for 5 minutes, then serves it stale for up to a day while refreshing in the background;
 *  - browsers always revalidate, so a purge shows up on the next load;
 *  - any successful admin write purges everything tagged `site`, so edits go live immediately.
 */
const CACHE_TAG = "site";
const EDGE_CACHE = "max-age=300, stale-while-revalidate=86400";

/** Only server-rendered pages and the resume PDF are shared. Admin, auth and server functions are never cached. */
function isPublicPath(pathname: string) {
    return !(pathname.startsWith("/admin") || pathname.startsWith("/api") || pathname.startsWith("/_serverFn"));
}

async function purgeSite() {
    try {
        // `cache` only exists on newer runtimes (and not in every dev setup), so a missing export is not an error.
        const cache = (workers as { cache?: { purge(options: { tags: string[] }): Promise<unknown> } }).cache;
        await cache?.purge({ tags: [CACHE_TAG] });
    } catch (error) {
        // The admin write has already succeeded; a failed purge only means pages refresh when the edge TTL ends.
        console.error("Cache purge failed", error);
    }
}

export default createServerEntry({
    async fetch(request, opts) {
        const response = await handler.fetch(request, opts);
        const { pathname } = new URL(request.url);

        // Any admin write (a server function call) may change what the public pages show.
        if (request.method === "POST" && pathname.startsWith("/_serverFn") && response.ok) await purgeSite();

        const shareable =
            request.method === "GET" &&
            response.status === 200 &&
            isPublicPath(pathname) &&
            !response.headers.has("set-cookie");

        if (shareable) {
            const cacheable = new Response(response.body, response);
            // A route that sets its own browser caching (the versioned resume PDF) keeps it.
            if (!cacheable.headers.has("cache-control")) {
                cacheable.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
            }
            cacheable.headers.set("Cloudflare-CDN-Cache-Control", EDGE_CACHE);
            cacheable.headers.set("Cache-Tag", CACHE_TAG);
            return cacheable;
        }

        // Everything else (admin, auth, server functions, errors, redirects) must never be stored by a shared cache.
        if (!response.headers.has("cache-control")) {
            const uncacheable = new Response(response.body, response);
            uncacheable.headers.set("Cache-Control", "private, no-store");
            return uncacheable;
        }

        return response;
    },
});
