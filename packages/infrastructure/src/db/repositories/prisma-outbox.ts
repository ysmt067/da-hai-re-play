import type { MatchEvent, Outbox } from "@da-hai-re-play/domain";
import type { PrismaClient } from "../client.js";

/** Transactional outbox: written in the same transaction as the event. */
export class PrismaOutbox implements Outbox {
  constructor(private readonly prisma: PrismaClient) {}

  async enqueue(_event: MatchEvent): Promise<void> {
    void this.prisma;
    throw new Error("PrismaOutbox.enqueue: not implemented yet");
  }
}
