import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
    loadAboutPage,
    loadHomePage,
    loadProjectPage,
    loadProjects,
    loadSiteChrome,
} from "#/lib/portfolio/portfolio.server";

export const getSiteChrome = createServerFn({ method: "GET" }).handler(() => loadSiteChrome());

export const getHomePage = createServerFn({ method: "GET" }).handler(() => loadHomePage());

export const getProjects = createServerFn({ method: "GET" }).handler(() => loadProjects());

export const getProjectPage = createServerFn({ method: "GET" })
    .validator(z.object({ slug: z.string().min(1).max(120) }))
    .handler(({ data }) => loadProjectPage(data.slug));

export const getAboutPage = createServerFn({ method: "GET" }).handler(() => loadAboutPage());
