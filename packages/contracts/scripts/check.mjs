// Regenerate types to a temp file and fail if committed output differs.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tmp = join(mkdtempSync(join(tmpdir(), "contracts-")), "api.ts");
execFileSync("pnpm", ["exec", "openapi-typescript", "openapi.yaml", "-o", tmp], {
  stdio: "inherit",
});
const generated = readFileSync(tmp, "utf8");
const committed = readFileSync("src/generated/api.ts", "utf8");
if (generated !== committed) {
  console.error(
    "contracts:check failed: src/generated/api.ts is stale. Run `pnpm contracts:generate`.",
  );
  process.exit(1);
}
console.log("contracts:check OK");
