import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { getSession } from "#/lib/auth/session.functions";
import { PROFILE_MISSING_MESSAGE } from "#/lib/portfolio/constants";

/** True when the site can't render because the profile row hasn't been created yet. */
export function isProfileMissing(error: unknown) {
    return error instanceof Error && error.message.includes(PROFILE_MISSING_MESSAGE);
}

/**
 * Shown instead of an error when the site has no content yet. Visitors get a friendly placeholder;
 * the signed-in owner is sent straight to the profile form to finish setting up.
 */
export function SetupPending() {
    const navigate = useNavigate();

    useEffect(() => {
        void getSession().then((session) => {
            if (session) void navigate({ to: "/admin/profile", replace: true });
        });
    }, [navigate]);

    return (
        <main className="grid min-h-svh place-items-center p-6 text-center">
            <div className="space-y-4">
                <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">Coming soon</p>
                <h1 className="font-serif text-3xl font-semibold">This site is being set up</h1>
                <p className="text-muted-foreground">Check back shortly.</p>
                <Link
                    to="/admin/login"
                    className="inline-block text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                    Owner sign in
                </Link>
            </div>
        </main>
    );
}
