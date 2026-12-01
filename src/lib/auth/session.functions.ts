import { createServerFn } from "@tanstack/react-start";

import { getSessionFromRequest } from "#/lib/auth/session.server";

export const getSession = createServerFn({ method: "GET" }).handler(() => getSessionFromRequest());
