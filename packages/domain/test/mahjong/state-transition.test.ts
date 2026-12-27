import { describe, expect, it } from "vitest";
import { applyEvent, asEventId, asMatchId, initialMatchState } from "../../src/index.js";

const matchId = asMatchId("m1");

describe("applyEvent", () => {
  it("starts a scheduled match", () => {
    const next = applyEvent(initialMatchState(matchId), {
      type: "match-started",
      eventId: asEventId("e1"),
      matchId,
      seq: 1,
      occurredAt: "2026-12-28T00:00:00.000Z",
    });
    expect(next.status).toBe("in-progress");
    expect(next.lastSeq).toBe(1);
  });

  it("rejects out-of-order seq", () => {
    expect(() =>
      applyEvent(initialMatchState(matchId), {
        type: "match-started",
        eventId: asEventId("e1"),
        matchId,
        seq: 2,
        occurredAt: "2026-12-28T00:00:00.000Z",
      }),
    ).toThrow(/expected seq 1/);
  });
});
