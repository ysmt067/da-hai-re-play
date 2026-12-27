import type { MatchEvent } from "../events.js";
import type { MatchId } from "../../shared/ids.js";

/** Port: append-only event store. Ordering/idempotency enforced by the adapter. */
export interface MatchEventStore {
  append(event: MatchEvent, idempotencyKey: string): Promise<void>;
  load(matchId: MatchId): Promise<readonly MatchEvent[]>;
}
