import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z
    .string({ error: "DATABASE_URL is required" })
    .regex(/^postgres(ql)?:\/\//, {
      error: "DATABASE_URL must be a postgres:// or postgresql:// URL",
    }),
  PLATFORM_NAME: z.string().min(1).default("PlayForge"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Validates server-side environment variables.
 * Error messages name the offending variable but never include its value,
 * so secrets cannot leak into logs.
 */
export function parseServerEnv(
  source: Record<string, string | undefined>,
): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment: ${issues}`);
  }
  return result.data;
}

let cached: ServerEnv | undefined;

/** Lazily validated server env. Only import from server code. */
export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}
