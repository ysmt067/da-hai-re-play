import type { MatchEvent } from "../events.js";

/** Port: transactional outbox, written in the same transaction as the event. */
export interface Outbox {
  enqueue(event: MatchEvent): Promise<void>;
}
