import { defineConfig, lazyPlugins } from "vite-plus";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

const config = defineConfig({
    staged: {
        "*": "vp check --fix",
    },
    fmt: {
        useTabs: false,
        tabWidth: 4,
        printWidth: 120,
        ignorePatterns: ["**/routeTree.gen.ts", "worker-configuration.d.ts", "drizzle/**"],
    },
    lint: {
        jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
        rules: { "vite-plus/prefer-vite-plus-imports": "error" },
        options: { typeAware: true, typeCheck: true },
    },
    resolve: { tsconfigPaths: true },
    plugins: lazyPlugins(() =>
        // The Cloudflare/TanStack Start plugins build a dev-server ssr environment and crash Vitest
        // ("depsOptimizer is required in dev mode"), so only load them outside of tests.
        process.env.VITEST
            ? [viteReact()]
            : [
                  devtools(),
                  cloudflare({ viteEnvironment: { name: "ssr" } }),
                  tailwindcss(),
                  tanstackStart(),
                  viteReact(),
                  babel({ presets: [reactCompilerPreset()] }),
              ],
    ),
});

export default config;
