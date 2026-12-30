import type { Principal } from "./principal.js";

export interface IdentityVerifier {
  verify(credential: string): Promise<Principal | null>;
}
