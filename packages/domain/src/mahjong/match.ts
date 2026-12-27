import type { MatchId } from "../shared/ids.js";

export type MatchStatus = "scheduled" | "in-progress" | "finished";

export interface MatchState {
  readonly matchId: MatchId;
  readonly status: MatchStatus;
  /** Sequence number of the last applied event (0 = none). */
  readonly lastSeq: number;
}

export function initialMatchState(matchId: MatchId): MatchState {
  return { matchId, status: "scheduled", lastSeq: 0 };
}
