import { getRequest } from "@tanstack/react-start/server";

import { auth } from "#/lib/auth/auth";

export function getSessionFromRequest() {
    return auth.api.getSession({ headers: getRequest().headers });
}

/** Call at the top of every private server function; the only user that can exist is the admin. */
export async function requireSession() {
    const session = await getSessionFromRequest();
    if (!session) throw new Response("Unauthorized", { status: 401 });
    return session;
}
