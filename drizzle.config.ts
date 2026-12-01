import { defineConfig } from "drizzle-kit";

export default defineConfig({
    out: "./drizzle",
    schema: "./src/lib/db/schema/index.ts",
    dialect: "sqlite",
});
