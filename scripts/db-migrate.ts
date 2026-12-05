import { existsSync } from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDb } from "../lib/db";
import { serverEnv } from "../lib/env";

const migrationsFolder = path.resolve(import.meta.dirname, "../drizzle");

async function main() {
  const { db, client } = createDb(serverEnv().DATABASE_URL, { max: 1 });
  try {
    // Fail fast (and visibly in CI) if the database is unreachable.
    await db.execute(sql`select 1`);

    if (!existsSync(path.join(migrationsFolder, "meta", "_journal.json"))) {
      console.log(
        "db:migrate: database reachable; no migrations generated yet (T02 adds the schema).",
      );
      return;
    }

    await migrate(db, { migrationsFolder });
    console.log("db:migrate: migrations applied.");
  } finally {
    await client.end({ timeout: 5 });
  }
}

// Report the error chain (e.g. ECONNREFUSED, "relation already exists")
// without printing the connection string.
function describe(err: unknown): string {
  const parts: string[] = [];
  let current: unknown = err;
  while (current instanceof Error && parts.length < 5) {
    const code = (current as { code?: unknown }).code;
    parts.push(typeof code === "string" ? `${code}: ${current.message}` : current.message);
    current = current.cause;
  }
  return parts.length ? parts.join(" <- ") : "unknown error";
}

main().catch((err: unknown) => {
  console.error("db:migrate failed:", describe(err));
  process.exit(1);
});
