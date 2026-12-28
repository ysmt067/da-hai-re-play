import { z } from "zod";

const configSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  MATCH_RECORDER_PORT: z.coerce.number().int().positive().default(3001),
});

export interface Config {
  databaseUrl: string;
  port: number;
}

/** 環境変数を起動時に検証する。必須変数が空・欠落なら起動失敗。 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`invalid environment: ${issues}`);
  }
  return { databaseUrl: parsed.data.DATABASE_URL, port: parsed.data.MATCH_RECORDER_PORT };
}
