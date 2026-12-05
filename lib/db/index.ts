import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { parseServerEnv, serverEnv } from "../env";
import * as schema from "./schema";

export function createDb(databaseUrl: string, options?: { max?: number }) {
  // Validate the URL shape without leaking its value on failure.
  parseServerEnv({ DATABASE_URL: databaseUrl });
  const client = postgres(databaseUrl, { max: options?.max ?? 10 });
  const db = drizzle(client, { schema });
  return { db, client };
}

export type Db = ReturnType<typeof createDb>["db"];

// Reuse one pool across hot reloads in development.
const globalForDb = globalThis as unknown as {
  __playforgeDb?: ReturnType<typeof createDb>;
};

/** Shared app database client. Server-only. */
export function getDb(): Db {
  globalForDb.__playforgeDb ??= createDb(serverEnv().DATABASE_URL);
  return globalForDb.__playforgeDb.db;
}
