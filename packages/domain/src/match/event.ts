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

/** 場風。東南戦のみを対象とする。 */
export type RoundWind = "east" | "south";

/** 局。東1局〜南4局を表す。本場数は状態側で別に持つ。 */
export interface Round {
  readonly wind: RoundWind;
  readonly handNumber: 1 | 2 | 3 | 4;
}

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
  readonly round: Round;
  readonly honba: number;
  readonly dealer: PlayerId;
  /** 局開始時点のドラ表示牌。ドラ牌への変換は表示・計算側で行う。 */
  readonly doraIndicators: readonly Tile[];
}

/**
 * 手番は状態に持たず、イベント列から導出する。
 * tile-drawn / tile-discarded / meld-declared の playerId が手番の根拠になる。
 */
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

export type MeldKind = "chi" | "pon" | "kan";

/** カンの種別。暗槓・明槓（大明槓）・加槓。 */
export type KanKind = "ankan" | "minkan" | "kakan";

export interface MeldDeclaredEvent extends MatchEventBase {
  readonly type: "meld-declared";
  readonly playerId: PlayerId;
  readonly kind: MeldKind;
  /** kind が kan のときだけ持つ。 */
  readonly kanKind?: KanKind;
  readonly tiles: readonly Tile[];
  /** 鳴いた相手。暗槓では null。 */
  readonly fromPlayerId: PlayerId | null;
  /** 相手から取った牌。暗槓では null。 */
  readonly calledTile: Tile | null;
}

export interface RiichiDeclaredEvent extends MatchEventBase {
  readonly type: "riichi-declared";
  readonly playerId: PlayerId;
}

/** 槓ドラ表示牌の公開。表示牌そのものを記録する。 */
export interface DoraIndicatorRevealedEvent extends MatchEventBase {
  readonly type: "dora-indicator-revealed";
  readonly tile: Tile;
}

export interface HandWin {
  readonly playerId: PlayerId;
  /** 放銃者。ツモ和了では null。 */
  readonly fromPlayerId: PlayerId | null;
}

/**
 * 局の結果。和了と流局を区別する。
 * ダブロンの可否はルールセットで管理し、和了者は複数持てる形にする。
 */
export type HandResult =
  | { readonly kind: "win"; readonly wins: readonly HandWin[] }
  | { readonly kind: "draw"; readonly tenpaiPlayerIds: readonly PlayerId[] };

export interface HandEndedEvent extends MatchEventBase {
  readonly type: "hand-ended";
  readonly result: HandResult;
  /** 点数計算は対象外とし、結果の増減だけを記録する。 */
  readonly scoreDeltas: readonly {
    readonly playerId: PlayerId;
    readonly delta: number;
  }[];
}

export interface MatchEndedEvent extends MatchEventBase {
  readonly type: "match-ended";
}

/** 訂正の対象にできるイベント。訂正イベント自体は対象にしない。 */
export type CorrectableMatchEvent = Exclude<MatchEvent, EventCorrectedEvent>;

export interface EventCorrectedEvent extends MatchEventBase {
  readonly type: "event-corrected";
  readonly targetEventId: EventId;
  /**
   * 訂正後のイベント全体。差分ではなく全体を持ち、再計算は
   * 対象イベントをこれで置き換えてイベント列を回し直す想定。
   * eventId は targetEventId と同じものを入れる。
   */
  readonly correctedEvent: CorrectableMatchEvent;
}

export type MatchEvent =
  | MatchStartedEvent
  | HandStartedEvent
  | TileDrawnEvent
  | TileDiscardedEvent
  | MeldDeclaredEvent
  | RiichiDeclaredEvent
  | DoraIndicatorRevealedEvent
  | HandEndedEvent
  | MatchEndedEvent
  | EventCorrectedEvent;

export type MatchEventType = MatchEvent["type"];
