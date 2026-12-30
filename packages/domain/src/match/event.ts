import type { RuleSetId } from "./ruleset.js";

export type MatchId = string;
export type PlayerId = string;
export type EventId = string;

/** 牌の表記は未定のため、現時点では不透明な文字列として扱う。 */
export type Tile = string;

interface MatchEventBase {
  readonly eventId: EventId;
  readonly matchId: MatchId;
}

export interface MatchStartedEvent extends MatchEventBase {
  readonly type: "match-started";
  /** 対局で使うルールセット。初期点数はルールセットから導く。 */
  readonly ruleSetId: RuleSetId;
  readonly players: readonly PlayerId[];
}

export interface HandStartedEvent extends MatchEventBase {
  readonly type: "hand-started";
  readonly dealer: PlayerId;
}

export interface TileDrawnEvent extends MatchEventBase {
  readonly type: "tile-drawn";
  readonly playerId: PlayerId;
  readonly tile: Tile;
}

export interface TileDiscardedEvent extends MatchEventBase {
  readonly type: "tile-discarded";
  readonly playerId: PlayerId;
  readonly tile: Tile;
}

export interface MeldDeclaredEvent extends MatchEventBase {
  readonly type: "meld-declared";
  readonly playerId: PlayerId;
  readonly tiles: readonly Tile[];
}

export interface RiichiDeclaredEvent extends MatchEventBase {
  readonly type: "riichi-declared";
  readonly playerId: PlayerId;
}

export interface HandEndedEvent extends MatchEventBase {
  readonly type: "hand-ended";
  /** 点数計算は対象外とし、結果の増減だけを記録する。 */
  readonly scoreDeltas: readonly {
    readonly playerId: PlayerId;
    readonly delta: number;
  }[];
}

export interface MatchEndedEvent extends MatchEventBase {
  readonly type: "match-ended";
}

export interface EventCorrectedEvent extends MatchEventBase {
  readonly type: "event-corrected";
  readonly targetEventId: EventId;
}

export type MatchEvent =
  | MatchStartedEvent
  | HandStartedEvent
  | TileDrawnEvent
  | TileDiscardedEvent
  | MeldDeclaredEvent
  | RiichiDeclaredEvent
  | HandEndedEvent
  | MatchEndedEvent
  | EventCorrectedEvent;

export type MatchEventType = MatchEvent["type"];
