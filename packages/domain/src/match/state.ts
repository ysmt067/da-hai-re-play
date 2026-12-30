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
  readonly players: readonly PlayerState[];
  /** 局の進行中だけ存在する。 */
  readonly currentHand: HandState | null;
  /** 供託の本数。 */
  readonly deposits: number;
}
