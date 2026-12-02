import { Link } from "@tanstack/react-router";

export function NotFound() {
    return (
        <main className="grid min-h-svh place-items-center p-6 text-center">
            <div className="space-y-4">
                <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">404</p>
                <h1 className="text-3xl font-bold">Page not found</h1>
                <p className="text-muted-foreground">The page you're looking for doesn't exist or has moved.</p>
                <Link to="/" className="inline-block text-primary underline-offset-4 hover:underline">
                    Back to home
                </Link>
            </div>
        </main>
    );
}
