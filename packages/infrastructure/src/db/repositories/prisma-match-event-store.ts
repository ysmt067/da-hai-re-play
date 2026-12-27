import type { MatchEvent, MatchEventStore, MatchId } from "@da-hai-re-play/domain";
import type { PrismaClient } from "../client.js";

/** Placeholder adapter. Ordering: unique(match_id, seq) + idempotency key. */
export class PrismaMatchEventStore implements MatchEventStore {
  constructor(private readonly prisma: PrismaClient) {}

  async append(_event: MatchEvent, _idempotencyKey: string): Promise<void> {
    void this.prisma;
    throw new Error("PrismaMatchEventStore.append: not implemented yet");
  }

  async load(_matchId: MatchId): Promise<readonly MatchEvent[]> {
    throw new Error("PrismaMatchEventStore.load: not implemented yet");
  }
}
