import { defineConfig } from "prisma/config";

// Migrations / CLI use the direct (or session-pooler) connection.
// Runtime traffic uses DATABASE_URL (transaction pooler) via the adapter.
// The fallback keeps `prisma validate` / `prisma generate` usable offline.
export default defineConfig({
  schema: "src/db/prisma/schema.prisma",
  migrations: {
    path: "src/db/prisma/migrations",
  },
  datasource: {
    url:
      process.env.DIRECT_URL ??
      "postgresql://da_hai_re_play:da_hai_re_play@localhost:5432/da_hai_re_play",
  },
});
