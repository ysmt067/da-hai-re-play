export type { IdentityVerifier } from "./auth/ports.js";
export type { Principal, Role } from "./auth/principal.js";
export { hasRole } from "./auth/principal.js";
export type {
  CorrectableMatchEvent,
  DoraIndicatorRevealedEvent,
  EventCorrectedEvent,
  EventId,
  HandEndedEvent,
  HandResult,
  HandStartedEvent,
  HandWin,
  KanKind,
  MatchEndedEvent,
  MatchEvent,
  MatchEventType,
  MatchId,
  MatchStartedEvent,
  Meld,
  MeldDeclaredEvent,
  MeldKind,
  PlayerId,
  RiichiDeclaredEvent,
  Round,
  RoundWind,
  Tile,
  TileDiscardedEvent,
  TileDrawnEvent,
} from "./match/event.js";
export type { RuleSet, RuleSetId } from "./match/ruleset.js";
export {
  M_LEAGUE_RULE_SET,
  RULE_SETS,
  SAIKOUISEN_RULE_SET,
  SAIKYOSEN_RULE_SET,
} from "./match/ruleset.js";
export type { HandState, MatchState, MeldState, PlayerState } from "./match/state.js";
export type {
  ApplyMatchEvent,
  TransitionError,
  TransitionErrorCode,
  TransitionResult,
} from "./match/transition.js";
