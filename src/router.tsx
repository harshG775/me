import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { ErrorFallback } from "./components/error-fallback";
import { NotFound } from "./components/not-found";
import { routeTree } from "./routeTree.gen";

import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { getContext } from "./integrations/tanstack-query/root-provider";

export function getRouter() {
    const context = getContext();

    const router = createTanStackRouter({
        routeTree,
        context,
        scrollRestoration: true,
        // Page changes jump straight to the top; only in-page hash links animate (see base.css).
        scrollRestorationBehavior: "instant",
        defaultPreload: "intent",
        defaultNotFoundComponent: NotFound,
        defaultErrorComponent: ErrorFallback,
        // Only show a pending state for slow loads, and keep it up long enough not to flash.
        defaultPendingMs: 200,
        defaultPendingMinMs: 300,
        defaultPreloadStaleTime: 0,
    });

    setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient });

    return router;
}

declare module "@tanstack/react-router" {
    interface Register {
        router: ReturnType<typeof getRouter>;
    }
}
