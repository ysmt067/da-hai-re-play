import type { Principal, UserDirectory, VerifiedIdentity } from "@da-hai-re-play/domain";
import type { PrismaClient } from "../client.js";

/** Maps provider subject (e.g. Firebase UID) to the internal user_id. */
export class PrismaUserDirectory implements UserDirectory {
  constructor(private readonly prisma: PrismaClient) {}

  async findPrincipal(_identity: VerifiedIdentity): Promise<Principal | null> {
    void this.prisma;
    throw new Error("PrismaUserDirectory.findPrincipal: not implemented yet");
  }
}
