import type { VerifiedIdentity } from "../principal.js";

/**
 * Port: verify a credential presented by a client.
 * Implemented by infrastructure/firebase (and later by the self-built auth lab).
 */
export interface IdentityVerifier {
  verify(credential: string): Promise<VerifiedIdentity>;
}
