import { describe, expect, it } from "vitest";
import { hasRole, type Principal, type Role } from "../src/index.js";

describe("hasRole", () => {
  it.each([
    { roles: ["match-recorder"], role: "match-recorder", expected: true },
    { roles: ["match-recorder"], role: "spectator", expected: false },
    { roles: ["spectator"], role: "spectator", expected: true },
    { roles: ["spectator"], role: "match-recorder", expected: false },
    { roles: ["match-recorder", "spectator"], role: "match-recorder", expected: true },
    { roles: ["match-recorder", "spectator"], role: "spectator", expected: true },
    { roles: [], role: "match-recorder", expected: false },
    { roles: [], role: "spectator", expected: false },
  ] as { roles: Role[]; role: Role; expected: boolean }[])(
    "roles=$roles で $role を持つかは $expected",
    ({ roles, role, expected }) => {
      const principal: Principal = { userId: "u1", roles };
      expect(hasRole(principal, role)).toBe(expected);
    },
  );
});
