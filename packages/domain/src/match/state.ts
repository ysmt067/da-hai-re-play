import type { KanKind, MatchId, MeldKind, PlayerId, Round, Tile } from "./event.js";
import type { RuleSetId } from "./ruleset.js";

export interface MeldState {
  readonly kind: MeldKind;
  /** kind が kan のときだけ持つ。 */
  readonly kanKind?: KanKind;
  readonly tiles: readonly Tile[];
  /** 鳴いた相手。暗槓では null。 */
  readonly fromPlayerId: PlayerId | null;
  /** 相手から取った牌。暗槓では null。 */
  readonly calledTile: Tile | null;
}

export interface PlayerState {
  readonly playerId: PlayerId;
  readonly score: number;
  readonly hand: readonly Tile[];
  readonly discards: readonly Tile[];
  readonly melds: readonly MeldState[];
  readonly riichi: boolean;
}

export interface HandState {
  readonly dealer: PlayerId;
  /** 公開済みのドラ表示牌。表示牌そのものを持ち、ドラ牌へは変換しない。 */
  readonly doraIndicators: readonly Tile[];
}

/**
 * 対局の現在状態。手番は持たず、イベント列から導出する。
 */
export interface MatchState {
  readonly matchId: MatchId;
  readonly ruleSetId: RuleSetId;
  readonly status: "in-progress" | "finished";
  /** 四麻のみ対応する。 */
  readonly players: readonly [PlayerState, PlayerState, PlayerState, PlayerState];
  /** 現在の局（東1局〜南4局）。最初の局が始まる前は null。 */
  readonly round: Round | null;
  /** 局の進行中だけ存在する。 */
  readonly currentHand: HandState | null;
  /** 本場数。1本場あたりの点数はルールセットで管理する。 */
  readonly honba: number;
  /** 供託の本数。1本あたりの点数と終局時の帰属はルールセットで管理する。 */
  readonly deposits: number;
}
