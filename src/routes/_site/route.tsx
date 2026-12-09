import { PUBLIC_STALE_TIME } from "#/lib/portfolio/constants";
import { Outlet, createFileRoute } from "@tanstack/react-router";

import { ErrorFallback } from "#/components/error-fallback";
import { PaperBackground } from "#/components/site/paper-background";
import { SiteFooter } from "#/components/site/site-footer";
import { SetupPending, isProfileMissing } from "#/components/site/setup-pending";
import { SiteHeader } from "#/components/site/site-header";
import { getSiteChrome } from "#/lib/portfolio/portfolio.functions";

export const Route = createFileRoute("/_site")({
    staleTime: PUBLIC_STALE_TIME,
    preloadStaleTime: PUBLIC_STALE_TIME,
    loader: () => getSiteChrome(),
    head: ({ loaderData }) => ({
        meta: loaderData
            ? [
                  { title: loaderData.meta.title },
                  ...(loaderData.meta.description
                      ? [{ name: "description", content: loaderData.meta.description }]
                      : []),
              ]
            : [],
    }),
    errorComponent: (props) => (isProfileMissing(props.error) ? <SetupPending /> : <ErrorFallback {...props} />),
    component: SiteLayout,
});

function SiteLayout() {
    const { name, logoUrl, nav, footer } = Route.useLoaderData();

    return (
        <div className="flex min-h-svh flex-col">
            <PaperBackground />
            <SiteHeader name={name} logoUrl={logoUrl} nav={nav} />
            <div className="flex-1">
                <Outlet />
            </div>
            <SiteFooter name={name} nav={nav} footer={footer} />
        </div>
    );
}
