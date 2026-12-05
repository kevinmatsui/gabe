import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./env";

describe("parseServerEnv", () => {
  it("accepts a postgres DATABASE_URL and applies defaults", () => {
    const env = parseServerEnv({
      DATABASE_URL: "postgres://playforge:playforge@localhost:5432/playforge",
    });
    expect(env.DATABASE_URL).toBe(
      "postgres://playforge:playforge@localhost:5432/playforge",
    );
    expect(env.NODE_ENV).toBe("development");
    expect(env.PLATFORM_NAME).toBe("PlayForge");
  });

  it("accepts the postgresql:// scheme", () => {
    const env = parseServerEnv({
      DATABASE_URL: "postgresql://u:p@db.example.test:5432/app",
    });
    expect(env.DATABASE_URL).toMatch(/^postgresql:\/\//);
  });

  it("rejects a missing DATABASE_URL", () => {
    expect(() => parseServerEnv({})).toThrow(/DATABASE_URL/);
  });

  it("rejects a non-postgres DATABASE_URL", () => {
    expect(() =>
      parseServerEnv({ DATABASE_URL: "mysql://u:p@localhost/app" }),
    ).toThrow(/DATABASE_URL/);
  });

  it("does not echo secret values in validation errors", () => {
    const secret = "mysql://user:sup3r-s3cret@localhost/app";
    try {
      parseServerEnv({ DATABASE_URL: secret });
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(String(err)).not.toContain("sup3r-s3cret");
    }
  });

  it("rejects an unknown NODE_ENV", () => {
    expect(() =>
      parseServerEnv({
        DATABASE_URL: "postgres://u:p@localhost/app",
        NODE_ENV: "staging",
      }),
    ).toThrow(/NODE_ENV/);
  });
});
