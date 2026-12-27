import type { UserId } from "../shared/ids.js";

export type Role = "operator" | "viewer" | "admin";

/** Authenticated actor inside the system. Provider UIDs never appear here. */
export interface Principal {
  readonly userId: UserId;
  readonly roles: readonly Role[];
}

/** Identity as verified by an external provider (e.g. Firebase Authentication). */
export interface VerifiedIdentity {
  readonly provider: string;
  readonly subject: string;
}
