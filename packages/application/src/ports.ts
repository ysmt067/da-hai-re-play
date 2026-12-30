/** ログ出力の port。実装（pino）は infrastructure / apps 側に置く。 */
export interface Logger {
  info(obj: Record<string, unknown>, msg?: string): void;
  warn(obj: Record<string, unknown>, msg?: string): void;
  error(obj: Record<string, unknown>, msg?: string): void;
  child(bindings: Record<string, unknown>): Logger;
}

/** DB へ到達できるかの確認。/readyz 用。 */
export interface DatabasePing {
  ping(): Promise<void>;
}
