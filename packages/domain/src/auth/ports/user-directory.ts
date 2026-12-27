import type { Principal, VerifiedIdentity } from "../principal.js";

/** Port: map a verified external identity to the internal Principal. */
export interface UserDirectory {
  findPrincipal(identity: VerifiedIdentity): Promise<Principal | null>;
}
