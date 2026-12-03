import { createFileRoute } from "@tanstack/react-router";

import { loadProjects } from "#/lib/portfolio/portfolio.server";

const escapeXml = (value: string) =>
    value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export const Route = createFileRoute("/sitemap.xml")({
    server: {
        handlers: {
            GET: async ({ request }) => {
                const origin = new URL(request.url).origin;
                const projects = await loadProjects();

                const paths = [
                    "/",
                    "/projects",
                    "/about",
                    "/resume",
                    ...projects.filter((project) => project.slug).map((project) => `/projects/${project.slug}`),
                ];

                const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${escapeXml(origin + path)}</loc></url>`).join("\n")}
</urlset>
`;

                return new Response(body, {
                    headers: { "Content-Type": "application/xml; charset=utf-8" },
                });
            },
        },
    },
});
