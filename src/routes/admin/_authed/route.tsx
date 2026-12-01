import { Outlet, createFileRoute, redirect, useNavigate } from "@tanstack/react-router";

import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth/auth-client";
import { getSession } from "#/lib/auth/session.functions";

export const Route = createFileRoute("/admin/_authed")({
    beforeLoad: async () => {
        const session = await getSession();
        if (!session) throw redirect({ to: "/admin/login" });
        return { session };
    },
    head: () => ({ meta: [{ title: "Admin" }, { name: "robots", content: "noindex" }] }),
    component: AdminLayout,
});

function AdminLayout() {
    const { session } = Route.useRouteContext();
    const navigate = useNavigate();

    async function signOut() {
        await authClient.signOut();
        await navigate({ to: "/admin/login" });
    }

    return (
        <div className="min-h-svh">
            <header className="flex items-center justify-between border-b px-6 py-3">
                <span className="font-semibold">Admin</span>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">{session.user.email}</span>
                    <Button variant="outline" size="sm" onClick={signOut}>
                        Sign out
                    </Button>
                </div>
            </header>
            <main className="mx-auto max-w-5xl p-6">
                <Outlet />
            </main>
        </div>
    );
}
