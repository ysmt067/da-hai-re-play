import type { IdentityVerifier, Principal } from "../../../domain/src/index.js";

/**
 * TODO: Firebase Authentication による検証のプレースホルダ。
 * 認証の本実装は認証・認可の回で行う。初期骨組みでは常に弾く。
 */
export class FirebaseIdentityVerifier implements IdentityVerifier {
  async verify(_credential: string): Promise<Principal | null> {
    return null;
  }
}
