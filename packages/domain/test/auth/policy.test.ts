import { describe, expect, it } from "vitest";
import { asUserId, canOperateMatch } from "../../src/index.js";

describe("canOperateMatch", () => {
  it("allows operators and admins, not viewers", () => {
    expect(canOperateMatch({ userId: asUserId("u1"), roles: ["operator"] })).toBe(true);
    expect(canOperateMatch({ userId: asUserId("u2"), roles: ["admin"] })).toBe(true);
    expect(canOperateMatch({ userId: asUserId("u3"), roles: ["viewer"] })).toBe(false);
  });
});
