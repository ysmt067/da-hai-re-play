import type { MatchId, Meld, PlayerId, Round, Tile } from "./event.js";
import type { RuleSetId } from "./ruleset.js";

/** 鳴きの状態。イベント側と同じ判別共用体を使う。 */
export type MeldState = Meld;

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

interface MatchStateBase {
  readonly matchId: MatchId;
  readonly ruleSetId: RuleSetId;
  /** 四麻のみ対応する。 */
  readonly players: readonly [PlayerState, PlayerState, PlayerState, PlayerState];
  /** 本場数。1本場あたりの点数はルールセットで管理する。 */
  readonly honba: number;
  /** 供託の本数。1本あたりの点数と終局時の帰属はルールセットで管理する。 */
  readonly deposits: number;
}

/**
 * 対局の現在状態。手番は持たず、イベント列から導出する。
 * 局間／局中／終了を判別共用体で分け、終了なのに局が進行中、
 * 局の前なのに手牌の局がある、といった形を型で閉じる。
 * 対局未開始は状態自体を null で表す（遷移関数の型を参照）。
 */
export type MatchState =
  | (MatchStateBase & {
      readonly status: "between-hands";
      /** 直前に終わった局。最初の局が始まる前は null。 */
      readonly round: Round | null;
      readonly currentHand: null;
    })
  | (MatchStateBase & {
      readonly status: "in-hand";
      /** 現在の局（東1局〜南4局）。 */
      readonly round: Round;
      readonly currentHand: HandState;
    })
  | (MatchStateBase & {
      readonly status: "finished";
      /** 最終局。 */
      readonly round: Round;
      readonly currentHand: null;
    });
