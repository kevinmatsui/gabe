import { describe, expect, it } from "vitest";
import { createDb } from "./index";

describe("createDb", () => {
  it("builds a Drizzle client without opening a connection", async () => {
    // postgres-js connects lazily, so this must not need a running server.
    const { db, client } = createDb("postgres://u:p@127.0.0.1:1/none");
    expect(typeof db.select).toBe("function");
    expect(typeof db.execute).toBe("function");
    await client.end({ timeout: 0 });
  });

  it("refuses a non-postgres connection string", () => {
    expect(() => createDb("mysql://u:p@localhost/app")).toThrow(
      /DATABASE_URL/,
    );
  });
});
