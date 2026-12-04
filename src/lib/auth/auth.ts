import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { emailOTP } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";

import { db } from "#/lib/db";
import * as schema from "#/lib/db/schema";

/** Single-admin site: only ADMIN_EMAIL may sign in. Unset means nobody can. */
function isAdminEmail(email: string) {
    const adminEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
    return Boolean(adminEmail) && email.trim().toLowerCase() === adminEmail;
}

/**
 * Hosts the site may be served from. Better Auth works out the base URL from each request's Host header and only
 * accepts hosts on this list, so both the bare and www domains (and workers.dev preview URLs) sign in without any
 * per-environment URL setting. Every entry here is also trusted as an origin, which is what stops "Invalid origin".
 */
const ALLOWED_HOSTS = [
    "harshgaur.in",
    "www.harshgaur.in",
    "*.hgaur491.workers.dev",
    // Local development.
    "localhost:*",
];

export const auth = betterAuth({
    baseURL: { allowedHosts: ALLOWED_HOSTS },
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    advanced: {
        ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    if (!isAdminEmail(user.email)) {
                        throw new APIError("FORBIDDEN", { message: "Sign-up is disabled" });
                    }
                },
            },
        },
    },
    plugins: [
        emailOTP({
            otpLength: 6,
            expiresIn: 300,
            async sendVerificationOTP({ email, otp }) {
                // Respond identically for everyone so the form never reveals the admin address.
                if (!isAdminEmail(email)) return;

                await env.EMAIL.send({
                    to: email,
                    from: env.EMAIL_FROM,
                    subject: `Your sign-in code: ${otp}`,
                    text: `Your sign-in code is ${otp}. It expires in 5 minutes.`,
                    html: `<p>Your sign-in code is <strong>${otp}</strong>.</p><p>It expires in 5 minutes.</p>`,
                });
            },
        }),
        // Must stay the last plugin.
        tanstackStartCookies(),
    ],
});
