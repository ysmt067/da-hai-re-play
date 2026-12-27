import { describe, expect, it, vi } from "vitest";
import { asEventId, asMatchId, asUserId } from "@da-hai-re-play/domain";
import { appendMatchEvent } from "../src/index.js";

const event = {
  type: "match-started" as const,
  eventId: asEventId("e1"),
  matchId: asMatchId("m1"),
  seq: 1,
  occurredAt: "2026-12-28T00:00:00.000Z",
};

function fakeDeps() {
  const append = vi.fn(async () => {});
  const enqueue = vi.fn(async () => {});
  return {
    append,
    enqueue,
    deps: {
      transactions: {
        run: async <T>(work: (p: never) => Promise<T>) =>
          work({ events: { append, load: async () => [] }, outbox: { enqueue } } as never),
      },
    },
  };
}

describe("appendMatchEvent", () => {
  it("appends the event and enqueues outbox in one transaction", async () => {
    const { deps, append, enqueue } = fakeDeps();
    await appendMatchEvent(deps, {
      principal: { userId: asUserId("u1"), roles: ["operator"] },
      event,
      idempotencyKey: "k1",
    });
    expect(append).toHaveBeenCalledWith(event, "k1");
    expect(enqueue).toHaveBeenCalledWith(event);
  });

  it("rejects viewers", async () => {
    const { deps } = fakeDeps();
    await expect(
      appendMatchEvent(deps, {
        principal: { userId: asUserId("u2"), roles: ["viewer"] },
        event,
        idempotencyKey: "k2",
      }),
    ).rejects.toThrow(/only operators/);
  });
});
