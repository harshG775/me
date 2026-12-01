import { Outlet, createFileRoute } from "@tanstack/react-router";

import { getPortfolio } from "#/lib/portfolio/portfolio.functions";

import { Footer } from "./-components/footer";
import { Header } from "./-components/header";

export const Route = createFileRoute("/_site")({
    loader: () => getPortfolio(),
    component: SiteLayout,
});

function SiteLayout() {
    const { header, footer } = Route.useLoaderData();

    return (
        <>
            <Header header={header} />
            <Outlet />
            <Footer footer={footer} />
        </>
    );
}
