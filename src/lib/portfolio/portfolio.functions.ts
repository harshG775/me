import { createServerFn } from "@tanstack/react-start";

import { loadPortfolio } from "#/lib/portfolio/portfolio.server";

export const getPortfolio = createServerFn({ method: "GET" }).handler(() => loadPortfolio());
