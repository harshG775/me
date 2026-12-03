import { createFileRoute } from "@tanstack/react-router";
import { sql } from "drizzle-orm";

import { db } from "#/lib/db";

export const Route = createFileRoute("/api/health")({
    server: {
        handlers: {
            GET: async () => {
                const startedAt = Date.now();
                try {
                    await db.run(sql`select 1`);
                    return Response.json({ status: "ok", db: "ok", dbLatencyMs: Date.now() - startedAt });
                } catch (error) {
                    console.error("health: db check failed", error);
                    return Response.json({ status: "error", db: "unreachable" }, { status: 503 });
                }
            },
        },
    },
});
