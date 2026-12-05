import { defineConfig } from "drizzle-kit";

// drizzle-kit does not load .env itself; pick it up when present.
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: rely on the process environment (e.g. CI).
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgres://playforge:playforge@localhost:5432/playforge",
  },
  strict: true,
  verbose: true,
});
