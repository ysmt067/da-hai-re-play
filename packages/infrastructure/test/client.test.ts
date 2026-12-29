import { describe, expect, it } from "vitest";
import { pingDatabase } from "../src/db/client.js";
import type { PrismaClient } from "../src/generated/prisma/client.js";

describe("pingDatabase", () => {
  it("DBが無応答ならタイムアウトで失敗する", async () => {
    const hanging = { $queryRaw: () => new Promise(() => {}) } as unknown as PrismaClient;
    await expect(pingDatabase(hanging, 50)).rejects.toThrow("timed out");
  });

  it("応答すれば成功する", async () => {
    const ok = { $queryRaw: async () => [{ "?column?": 1 }] } as unknown as PrismaClient;
    await expect(pingDatabase(ok, 1000)).resolves.toBeUndefined();
  });
});
