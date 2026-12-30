import type { RuleSetId } from "./ruleset.js";

export type MatchId = string;
export type PlayerId = string;
export type EventId = string;

/**
 * 牌表記は m/p/s/z 記法。
 * 数牌は 0m-9m / 0p-9p / 0s-9s（0 は赤牌）、字牌は 1z-7z。
 */
export type Tile =
  `${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}${"m" | "p" | "s"}` | `${1 | 2 | 3 | 4 | 5 | 6 | 7}z`;

interface MatchEventBase {
  readonly eventId: EventId;
  readonly matchId: MatchId;
}

export interface MatchStartedEvent extends MatchEventBase {
  readonly type: "match-started";
  /** 対局で使うルールセット。初期点数はルールセットから導く。 */
  readonly ruleSetId: RuleSetId;
  /** 四麻のみ対応する。 */
  readonly players: readonly [PlayerId, PlayerId, PlayerId, PlayerId];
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
