import type { EventId, MatchId, Principal } from "@da-hai-re-play/domain";

export interface CorrectMatchEventCommand {
  readonly principal: Principal;
  readonly matchId: MatchId;
  readonly correctsEventId: EventId;
  readonly reason: string;
  readonly idempotencyKey: string;
}

/** Placeholder: correction appends an event-corrected event and recomputes. */
export async function correctMatchEvent(_command: CorrectMatchEventCommand): Promise<never> {
  throw new Error("correctMatchEvent: not implemented yet");
}
