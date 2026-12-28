import type { Principal } from "./principal.js";

/** 資格情報を検証して Principal を返す port。実装は infrastructure。 */
export interface IdentityVerifier {
  verify(credential: string): Promise<Principal | null>;
}
