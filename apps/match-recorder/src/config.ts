import { validation } from "../../../packages/contracts/src/index.js";

const configSchema = validation.object({
  DATABASE_URL: validation.requiredString("DATABASE_URL is required"),
  MATCH_RECORDER_PORT: validation.port(3001),
});

export interface Config {
  databaseUrl: string;
  port: number;
}

/** 環境変数を検証する。必須変数が空・欠落なら例外。利用側は起動時に呼ぶ想定。 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`invalid environment: ${issues}`);
  }
  return { databaseUrl: parsed.data.DATABASE_URL, port: parsed.data.MATCH_RECORDER_PORT };
}
