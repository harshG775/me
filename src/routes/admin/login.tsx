import { useForm } from "@tanstack/react-form";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { authClient } from "#/lib/auth/auth-client";
import { getSession } from "#/lib/auth/session.functions";

export const Route = createFileRoute("/admin/login")({
    beforeLoad: async () => {
        if (await getSession()) throw redirect({ to: "/admin" });
    },
    head: () => ({ meta: [{ title: "Sign in" }, { name: "robots", content: "noindex" }] }),
    component: LoginPage,
});

function LoginPage() {
    const [email, setEmail] = useState<string>();

    return (
        <main className="grid min-h-svh place-items-center p-6">
            <div className="w-full max-w-sm space-y-6">
                {email ? (
                    <CodeStep email={email} onBack={() => setEmail(undefined)} />
                ) : (
                    <EmailStep onSent={setEmail} />
                )}
            </div>
        </main>
    );
}

function EmailStep({ onSent }: { onSent: (email: string) => void }) {
    const [error, setError] = useState<string>();

    const form = useForm({
        defaultValues: { email: "" },
        validators: { onSubmit: z.object({ email: z.email("Enter a valid email address") }) },
        onSubmit: async ({ value }) => {
            setError(undefined);
            const result = await authClient.emailOtp.sendVerificationOtp({ email: value.email, type: "sign-in" });
            if (result.error) {
                setError(result.error.message ?? "Could not send the code. Try again.");
                return;
            }
            onSent(value.email);
        },
    });

    return (
        <>
            <header className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">Admin sign in</h1>
                <p className="text-sm text-muted-foreground">We'll email a one-time code to the admin address.</p>
            </header>
            <form
                className="space-y-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void form.handleSubmit();
                }}
            >
                <form.Field name="email">
                    {(field) => (
                        <div className="space-y-2">
                            <label htmlFor={field.name} className="text-sm font-medium">
                                Email
                            </label>
                            <Input
                                id={field.name}
                                type="email"
                                autoComplete="email"
                                autoFocus
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) => field.handleChange(event.target.value)}
                                aria-invalid={field.state.meta.errors.length > 0}
                            />
                            <FieldError message={field.state.meta.errors[0]?.message} />
                        </div>
                    )}
                </form.Field>
                <FieldError message={error} />
                <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? "Sending…" : "Send code"}
                        </Button>
                    )}
                </form.Subscribe>
            </form>
        </>
    );
}

function CodeStep({ email, onBack }: { email: string; onBack: () => void }) {
    const navigate = useNavigate();
    const [error, setError] = useState<string>();

    const form = useForm({
        defaultValues: { otp: "" },
        validators: { onSubmit: z.object({ otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code") }) },
        onSubmit: async ({ value }) => {
            setError(undefined);
            const result = await authClient.signIn.emailOtp({ email, otp: value.otp });
            if (result.error) {
                setError(result.error.message ?? "That code didn't work. Try again.");
                return;
            }
            await navigate({ to: "/admin" });
        },
    });

    return (
        <>
            <header className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
                <p className="text-sm text-muted-foreground">If {email} is the admin address, a code is on its way.</p>
            </header>
            <form
                className="space-y-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void form.handleSubmit();
                }}
            >
                <form.Field name="otp">
                    {(field) => (
                        <div className="space-y-2">
                            <label htmlFor={field.name} className="text-sm font-medium">
                                6-digit code
                            </label>
                            <Input
                                id={field.name}
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                autoFocus
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) => field.handleChange(event.target.value)}
                                aria-invalid={field.state.meta.errors.length > 0}
                            />
                            <FieldError message={field.state.meta.errors[0]?.message} />
                        </div>
                    )}
                </form.Field>
                <FieldError message={error} />
                <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? "Signing in…" : "Sign in"}
                        </Button>
                    )}
                </form.Subscribe>
                <Button type="button" variant="ghost" className="w-full" onClick={onBack}>
                    Use a different email
                </Button>
            </form>
        </>
    );
}

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <p role="alert" className="text-sm text-destructive">
            {message}
        </p>
    );
}
