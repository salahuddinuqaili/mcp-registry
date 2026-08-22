import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// drizzle-kit has no --env-file flag, and unlike the tsx-based db scripts it never
// loads .env on its own — without this, `pnpm db:push` fails on a fresh clone.
if (!process.env.DATABASE_URL && existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
