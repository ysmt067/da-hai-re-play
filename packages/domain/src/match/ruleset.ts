/**
 * 四麻のみを対象とする麻雀ルールの切り替え単位。
 * Mリーグ・最高位戦・最強戦の差異をパラメータで表現する。
 * 最強戦は2026年からのWRC準拠版を基準とし、2025年以前の最強戦
 * （25,000持ち・順位点10-30・オカあり）は別プリセットとして持たない。
 * 一部のプリセット値は公式規定での最終確認が未了（別issueで確認する）。
 */
export type RuleSetId = "m-league" | "saikouisen" | "saikyosen";

export interface RuleSet {
  readonly id: RuleSetId;
  /** 持ち点。 */
  readonly startingScore: number;
  /** 返し点（原点）。持ち点との差がオカになる。 */
  readonly returnScore: number;
  /** 順位点（1着〜4着、1,000点=1ポイント換算）。オカ込みの値。 */
  readonly placementPoints: readonly [number, number, number, number];
  /** 赤ドラの有無。 */
  readonly redDora: boolean;
  readonly ippatsu: boolean;
  readonly uraDora: boolean;
  readonly kanDora: boolean;
  readonly kanUraDora: boolean;
  /** 途中流局（九種九牌・四風連打など）の有無。 */
  readonly abortiveDraws: boolean;
  /** トビ（ハコ割れ）で対局を終了するか。 */
  readonly bankruptcyEndsMatch: boolean;
  /** 切り上げ満貫の有無。 */
  readonly kiriageMangan: boolean;
  /** オーラスの親のアガリ止めの有無。 */
  readonly dealerWinStop: boolean;
  /** オーラスの親のテンパイ止めの有無。 */
  readonly dealerTenpaiStop: boolean;
  /** ノーテン罰符（場に置く合計点）。 */
  readonly notenPenalty: number;
  /** 1本場あたり和了点に加算する点数。 */
  readonly honbaPoints: number;
  /** リーチ供託1本あたりの点数。 */
  readonly riichiDepositPoints: number;
  /** 終局時に残った供託の帰属。excluded は計算から除外する。 */
  readonly remainingDepositsAtMatchEnd: "top-player" | "excluded";
  /** 責任払い（パオ）の有無。公式規定での最終確認は未了。 */
  readonly pao: boolean;
  /** 数え役満の有無。公式規定での最終確認は未了。 */
  readonly countedYakuman: boolean;
  /** ダブロン（2人同時和了）の可否。公式規定での最終確認は未了。 */
  readonly doubleRon: boolean;
}

export const M_LEAGUE_RULE_SET: RuleSet = {
  id: "m-league",
  startingScore: 25000,
  returnScore: 30000,
  placementPoints: [50, 10, -10, -30],
  redDora: true,
  ippatsu: true,
  uraDora: true,
  kanDora: true,
  kanUraDora: true,
  abortiveDraws: false,
  bankruptcyEndsMatch: false,
  kiriageMangan: true,
  dealerWinStop: false,
  dealerTenpaiStop: false,
  notenPenalty: 3000,
  honbaPoints: 300,
  riichiDepositPoints: 1000,
  remainingDepositsAtMatchEnd: "top-player",
  pao: true,
  countedYakuman: true,
  doubleRon: true,
};

export const SAIKOUISEN_RULE_SET: RuleSet = {
  id: "saikouisen",
  startingScore: 30000,
  returnScore: 30000,
  placementPoints: [30, 10, -10, -30],
  redDora: false,
  ippatsu: true,
  uraDora: true,
  kanDora: true,
  kanUraDora: true,
  abortiveDraws: false,
  bankruptcyEndsMatch: false,
  kiriageMangan: true,
  dealerWinStop: false,
  dealerTenpaiStop: false,
  notenPenalty: 3000,
  honbaPoints: 300,
  riichiDepositPoints: 1000,
  remainingDepositsAtMatchEnd: "excluded",
  pao: false,
  countedYakuman: false,
  doubleRon: true,
};

/** 最強戦2026年版（WRC準拠）を基準とする。 */
export const SAIKYOSEN_RULE_SET: RuleSet = {
  id: "saikyosen",
  startingScore: 30000,
  returnScore: 30000,
  placementPoints: [15, 5, -5, -15],
  redDora: false,
  ippatsu: true,
  uraDora: true,
  kanDora: true,
  kanUraDora: true,
  abortiveDraws: false,
  bankruptcyEndsMatch: false,
  kiriageMangan: true,
  dealerWinStop: false,
  dealerTenpaiStop: false,
  notenPenalty: 3000,
  honbaPoints: 300,
  riichiDepositPoints: 1000,
  remainingDepositsAtMatchEnd: "top-player",
  pao: true,
  countedYakuman: true,
  doubleRon: false,
};

export const RULE_SETS: Readonly<Record<RuleSetId, RuleSet>> = {
  "m-league": M_LEAGUE_RULE_SET,
  saikouisen: SAIKOUISEN_RULE_SET,
  saikyosen: SAIKYOSEN_RULE_SET,
};
