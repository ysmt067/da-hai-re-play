import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/client.js";

/**
 * Runtime client. Pass the transaction-pooler DATABASE_URL
 * (Supabase shared pooler, prepared statements disabled by the pooler mode).
 * Migrations use DIRECT_URL via prisma.config.ts instead.
 */
export function createPrismaClient(databaseUrl: string): PrismaClient {
  const adapter = new PrismaPg({ connectionString: databaseUrl });
  return new PrismaClient({ adapter });
}

export type { PrismaClient };
