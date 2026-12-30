import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// ルートの .env を読み込む（README の cp .env.example .env に対応）。
// 既に設定済みの環境変数が優先される。
const envFile = new URL("../../.env", import.meta.url);
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

// generate / validate は DB 接続が不要なので、未設定でも読み込みを失敗させない。
// migrate 時の未設定は db:migrate スクリプト側で明示エラーにする。
const databaseUrl = process.env.DATABASE_URL;

export default defineConfig({
  schema: "src/db/prisma/schema.prisma",
  migrations: { path: "src/db/prisma/migrations" },
  ...(databaseUrl ? { datasource: { url: databaseUrl } } : {}),
});
