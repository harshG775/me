import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "#/components/ui/button";

/** True when a thrown value means the admin session is missing or has expired. */
function isUnauthorized(error: unknown) {
    if (error instanceof Response) return error.status === 401;
    return error instanceof Error && /unauthori[sz]ed|401/i.test(error.message);
}

/** Default route error screen: explains what happened and offers a retry. */
export function ErrorFallback({ error, reset }: ErrorComponentProps) {
    const router = useRouter();

    if (isUnauthorized(error)) {
        return (
            <div role="alert" className="space-y-3 p-6">
                <h1 className="text-xl font-semibold">Your session has expired</h1>
                <p className="text-sm text-muted-foreground">Sign in again to continue.</p>
                <Button nativeButton={false} render={<Link to="/admin/login" />}>
                    Sign in
                </Button>
            </div>
        );
    }

    return (
        <div role="alert" className="space-y-3 p-6">
            <h1 className="text-xl font-semibold">Something went wrong</h1>
            <p className="text-sm text-muted-foreground">
                We couldn't load this page. Check your connection and try again.
            </p>
            {import.meta.env.DEV && error instanceof Error && (
                <pre className="max-w-full overflow-x-auto rounded-md bg-muted p-3 text-xs">{error.message}</pre>
            )}
            <Button
                variant="outline"
                onClick={() => {
                    reset();
                    void router.invalidate();
                }}
            >
                Try again
            </Button>
        </div>
    );
}
