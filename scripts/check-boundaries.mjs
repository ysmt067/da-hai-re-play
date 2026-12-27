// Dependency-direction checker (Ports & Adapters boundaries).
// Fails CI when an import crosses a forbidden boundary.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const WORKSPACE = {
  "@da-hai-re-play/contracts": "packages/contracts",
  "@da-hai-re-play/domain": "packages/domain",
  "@da-hai-re-play/application": "packages/application",
  "@da-hai-re-play/infrastructure": "packages/infrastructure",
};
// allowed workspace dependencies per owning directory
const ALLOWED = {
  "packages/domain": [],
  "packages/contracts": [],
  "packages/application": ["packages/domain"],
  "packages/infrastructure": ["packages/domain", "packages/application"],
  "apps/api": [
    "packages/domain",
    "packages/application",
    "packages/infrastructure",
    "packages/contracts",
  ],
  "apps/worker": ["packages/domain", "packages/application", "packages/infrastructure"],
  "apps/auth-lab": ["packages/domain", "packages/application"],
};
// external packages forbidden per layer
const FORBIDDEN_EXTERNAL = {
  "packages/domain": ["*"],
  "packages/contracts": [
    "express",
    "prisma",
    "@prisma/client",
    "firebase-admin",
    "@google-cloud/*",
  ],
  "packages/application": [
    "express",
    "prisma",
    "@prisma/client",
    "@prisma/adapter-pg",
    "firebase-admin",
    "@google-cloud/*",
    "pg",
  ],
};
const BUILTIN = new Set([
  "node:assert",
  "node:buffer",
  "node:crypto",
  "node:events",
  "node:fs",
  "node:http",
  "node:https",
  "node:os",
  "node:path",
  "node:process",
  "node:stream",
  "node:url",
  "node:util",
]);

function* walk(dir) {
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === "dist" || e === "generated") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(ts|mts|mjs)$/.test(e)) yield p;
  }
}
function ownerOf(rel) {
  for (const o of Object.keys(ALLOWED)) if (rel.startsWith(o + sep)) return o;
  return null;
}
const violations = [];
for (const base of ["apps", "packages"]) {
  for (const file of walk(join(root, base))) {
    const rel = relative(root, file);
    const owner = ownerOf(rel);
    if (!owner) continue;
    const text = readFileSync(file, "utf8");
    const specs = [...text.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g)].map(
      (m) => m[1],
    );
    for (const spec of specs) {
      if (spec.startsWith(".")) {
        // relative import must stay inside the owning package/app
        const target = relative(root, join(file, "..", spec));
        if (!target.startsWith(owner + sep) && target !== owner)
          violations.push(`${rel}: relative import "${spec}" escapes ${owner}`);
        continue;
      }
      const wsName = Object.keys(WORKSPACE).find((n) => spec === n || spec.startsWith(n + "/"));
      if (wsName) {
        if (spec !== wsName)
          violations.push(
            `${rel}: deep import "${spec}" (only package root "${wsName}" is public)`,
          );
        const target = WORKSPACE[wsName];
        if (target !== owner && !ALLOWED[owner].includes(target))
          violations.push(`${rel}: ${owner} must not depend on ${target} ("${spec}")`);
        continue;
      }
      if (BUILTIN.has(spec)) continue;
      if (spec === "vitest" && rel.includes(`${sep}test${sep}`)) continue;
      const forb = FORBIDDEN_EXTERNAL[owner] ?? [];
      if (forb.includes("*"))
        violations.push(`${rel}: ${owner} must not depend on external package "${spec}"`);
      else if (
        forb.some((f) =>
          f.endsWith("/*")
            ? spec.startsWith(f.slice(0, -1))
            : spec === f || spec.startsWith(f + "/"),
        )
      )
        violations.push(`${rel}: ${owner} must not depend on "${spec}"`);
    }
  }
}
if (violations.length) {
  console.error("Boundary violations:\n" + violations.map((v) => "  - " + v).join("\n"));
  process.exit(1);
}
console.log("check-boundaries: OK");
