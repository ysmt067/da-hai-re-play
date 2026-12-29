import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// ルートの .env を読み込む（README の cp .env.example .env に対応）。
// 既に設定済みの環境変数が優先される。
const envFile = new URL("../../.env", import.meta.url);
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env at the repository root, or export DATABASE_URL.",
  );
}

export default defineConfig({
  schema: "src/db/prisma/schema.prisma",
  migrations: { path: "src/db/prisma/migrations" },
  datasource: { url: databaseUrl },
});
