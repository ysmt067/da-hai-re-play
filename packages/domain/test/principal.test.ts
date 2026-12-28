import { describe, expect, it } from "vitest";
import { hasRole } from "../src/index.js";

describe("hasRole", () => {
  it("ロールを持つ場合だけ true", () => {
    const p = { userId: "u1", roles: ["match-recorder"] as const };
    expect(hasRole(p, "match-recorder")).toBe(true);
    expect(hasRole(p, "spectator")).toBe(false);
  });
});
