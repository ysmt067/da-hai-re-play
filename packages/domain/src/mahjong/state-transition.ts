import type { MatchEvent } from "./events.js";
import type { MatchState } from "./match.js";
import { InvalidTransitionError } from "../shared/errors.js";

/** Pure state transition. Detailed mahjong rules land here later. */
export function applyEvent(state: MatchState, event: MatchEvent): MatchState {
  if (event.matchId !== state.matchId) {
    throw new InvalidTransitionError("event belongs to a different match");
  }
  if (event.seq !== state.lastSeq + 1) {
    throw new InvalidTransitionError(`expected seq ${state.lastSeq + 1}, got ${event.seq}`);
  }
  switch (event.type) {
    case "match-started":
      if (state.status !== "scheduled") {
        throw new InvalidTransitionError("match already started");
      }
      return { ...state, status: "in-progress", lastSeq: event.seq };
    case "score-recorded":
    case "event-corrected":
      if (state.status !== "in-progress") {
        throw new InvalidTransitionError("match is not in progress");
      }
      return { ...state, lastSeq: event.seq };
  }
}
