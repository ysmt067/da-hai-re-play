import { describe, expect, it } from "vitest";
import { AppendMatchEventBody } from "../src/index.js";

describe("AppendMatchEventBody", () => {
  it("未知のパラメータは捨てる", () => {
    const parsed = AppendMatchEventBody.parse({
      matchId: "m1",
      type: "match-started",
      idempotencyKey: "k1",
      futureParameter: "x",
    });
    expect(parsed).toEqual({ matchId: "m1", type: "match-started", idempotencyKey: "k1" });
  });
});
