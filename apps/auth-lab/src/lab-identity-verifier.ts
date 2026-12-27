import type { IdentityVerifier, VerifiedIdentity } from "@da-hai-re-play/domain";

/**
 * Learning-only verifier for the self-built auth experiment.
 * Never handles real user credentials; not deployed.
 */
export class LabIdentityVerifier implements IdentityVerifier {
  async verify(credential: string): Promise<VerifiedIdentity> {
    if (!credential.startsWith("lab:")) {
      throw new Error("invalid lab credential");
    }
    return { provider: "auth-lab", subject: credential.slice("lab:".length) };
  }
}
