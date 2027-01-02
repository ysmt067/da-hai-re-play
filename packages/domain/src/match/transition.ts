import type { MatchEvent } from "./event.js";
import type { MatchState } from "./state.js";

export type TransitionErrorCode =
  | "match-not-started"
  | "match-already-started"
  | "match-finished"
  | "unknown-player"
  | "invalid-transition";

export interface TransitionError {
  readonly code: TransitionErrorCode;
  readonly message: string;
}

export type TransitionResult =
  | { readonly ok: true; readonly state: MatchState }
  | { readonly ok: false; readonly error: TransitionError };

/**
 * 状態遷移の型。実装は別 issue で行う。
 * state が null の場合は対局未開始を表し、受け付けるのは
 * match-started だけとする想定。
 */
export type ApplyMatchEvent = (state: MatchState | null, event: MatchEvent) => TransitionResult;
