import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const src = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@da-hai-re-play/contracts": src("./packages/contracts/src/index.ts"),
      "@da-hai-re-play/domain": src("./packages/domain/src/index.ts"),
      "@da-hai-re-play/application": src("./packages/application/src/index.ts"),
      "@da-hai-re-play/infrastructure": src("./packages/infrastructure/src/index.ts"),
    },
  },
  test: {
    include: ["apps/*/test/**/*.test.ts", "packages/*/test/**/*.test.ts"],
  },
});
