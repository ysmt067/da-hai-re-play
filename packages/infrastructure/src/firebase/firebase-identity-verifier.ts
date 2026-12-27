import type { IdentityVerifier, VerifiedIdentity } from "@da-hai-re-play/domain";

export interface FirebaseIdentityVerifierConfig {
  readonly projectId: string;
}

/**
 * Placeholder adapter for Firebase Authentication ID-token verification.
 * The Firebase Admin SDK will be added here; its types must not leak
 * outside this directory.
 */
export class FirebaseIdentityVerifier implements IdentityVerifier {
  constructor(private readonly config: FirebaseIdentityVerifierConfig) {}

  async verify(_credential: string): Promise<VerifiedIdentity> {
    void this.config;
    throw new Error("FirebaseIdentityVerifier.verify: not implemented yet");
  }
}
