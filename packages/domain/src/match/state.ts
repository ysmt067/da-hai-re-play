import type { MatchId, PlayerId, Tile } from "./event.js";
import type { RuleSetId } from "./ruleset.js";

export interface PlayerState {
  readonly playerId: PlayerId;
  readonly score: number;
  readonly hand: readonly Tile[];
  readonly discards: readonly Tile[];
  readonly melds: readonly (readonly Tile[])[];
  readonly riichi: boolean;
}

export interface HandState {
  readonly dealer: PlayerId;
}

export interface MatchState {
  readonly matchId: MatchId;
  readonly ruleSetId: RuleSetId;
  readonly status: "in-progress" | "finished";
  /** 四麻のみ対応する。 */
  readonly players: readonly [PlayerState, PlayerState, PlayerState, PlayerState];
  /** 局の進行中だけ存在する。 */
  readonly currentHand: HandState | null;
  /** 本場数。1本場あたりの点数はルールセットで管理する。 */
  readonly honba: number;
  /** 供託の本数。1本あたりの点数と終局時の帰属はルールセットで管理する。 */
  readonly deposits: number;
}
