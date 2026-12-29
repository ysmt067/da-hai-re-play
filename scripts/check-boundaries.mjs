// Ports & Adapters の依存方向チェック。
// domain: 外部依存なし。application: domain のみ。
// contracts: zod のみ。infrastructure / apps: 上位を参照可。apps 同士は不可。
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const layers = [
  { name: "domain", dir: "packages/domain", allowedPackages: [], allowedExternal: [] },
  {
    name: "application",
    dir: "packages/application",
    allowedPackages: ["domain"],
    allowedExternal: [],
  },
  {
    name: "contracts",
    dir: "packages/contracts",
    allowedPackages: [],
    allowedExternal: ["zod", "orval"],
  },
  {
    name: "infrastructure",
    dir: "packages/infrastructure",
    allowedPackages: ["domain", "application", "contracts"],
    allowedExternal: null,
  },
  {
    name: "match-recorder",
    dir: "apps/match-recorder",
    allowedPackages: ["domain", "application", "contracts", "infrastructure"],
    allowedExternal: null,
  },
  {
    name: "spectator",
    dir: "apps/spectator",
    allowedPackages: ["domain", "application", "contracts", "infrastructure"],
    allowedExternal: null,
  },
];
const ownerOf = (abs) => layers.find((l) => abs.startsWith(`${join(root, l.dir)}/`));
// workspace パッケージ名 -> layer 名。外部依存と誤判定しないよう先に対応付ける。
const workspacePackages = new Map(layers.map((l) => [`@da-hai/${l.name}`, l.name]));
const importRe =
  /(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s+[\w*{}\s,]+\s*=\s*require\s*\(\s*|import\s+)["']([^"']+)["']/g;

function* tsFiles(dir) {
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === "dist" || e === "generated") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* tsFiles(p);
    else if (p.endsWith(".ts")) yield p;
  }
}

let failed = false;
for (const layer of layers) {
  for (const file of tsFiles(join(root, layer.dir))) {
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(importRe)) {
      const spec = m[1];
      if (spec.startsWith("node:")) continue;
      if (spec.startsWith(".")) {
        const target = resolve(dirname(file), spec.replace(/\.js$/, ".ts"));
        const owner = ownerOf(target);
        if (!owner) continue;
        if (owner.name !== layer.name && !layer.allowedPackages.includes(owner.name)) {
          console.error(
            `${relative(root, file)}: ${layer.name} -> ${owner.name} は許可されていない (${spec})`,
          );
          failed = true;
        }
      } else {
        const pkg = spec.startsWith("@")
          ? spec.split("/").slice(0, 2).join("/")
          : spec.split("/")[0];
        const workspaceTarget = workspacePackages.get(pkg);
        if (workspaceTarget !== undefined) {
          if (workspaceTarget !== layer.name && !layer.allowedPackages.includes(workspaceTarget)) {
            console.error(
              `${relative(root, file)}: ${layer.name} -> ${workspaceTarget} は許可されていない (${spec})`,
            );
            failed = true;
          }
          continue;
        }
        const testOnly = pkg === "vitest" && file.includes("/test/");
        if (!testOnly && layer.allowedExternal !== null && !layer.allowedExternal.includes(pkg)) {
          console.error(`${relative(root, file)}: ${layer.name} は外部依存 ${pkg} を持てない`);
          failed = true;
        }
      }
    }
  }
}
if (failed) process.exit(1);
console.log("check-boundaries: OK");
