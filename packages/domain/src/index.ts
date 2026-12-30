export type { IdentityVerifier } from "./auth/ports.js";
export type { Principal, Role } from "./auth/principal.js";
export { hasRole } from "./auth/principal.js";
export type {
  EventCorrectedEvent,
  EventId,
  HandEndedEvent,
  HandStartedEvent,
  MatchEndedEvent,
  MatchEvent,
  MatchEventType,
  MatchId,
  MatchStartedEvent,
  MeldDeclaredEvent,
  PlayerId,
  RiichiDeclaredEvent,
  Tile,
  TileDiscardedEvent,
  TileDrawnEvent,
} from "./match/event.js";
export type { HandState, MatchState, PlayerState } from "./match/state.js";
export type {
  ApplyMatchEvent,
  TransitionError,
  TransitionErrorCode,
  TransitionResult,
} from "./match/transition.js";
