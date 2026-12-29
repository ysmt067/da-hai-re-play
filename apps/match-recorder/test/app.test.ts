import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { withServer } from "./helper.js";

const logger = {
  info() {},
  warn() {},
  error() {},
  child() {
    return this;
  },
};
const okPing = { ping: async () => {} };
const verifier = {
  verify: async (credential: string) =>
    credential === "valid" ? { userId: "u1", roles: ["match-recorder"] as const } : null,
};

describe("match-recorder", () => {
  it("認証なしで書き込みAPIを叩くと401で弾かれる", async () => {
    const app = createApp({ verifier, ping: okPing, logger });
    await withServer(app, async (base) => {
      const res = await fetch(`${base}/matches/events`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ matchId: "m1", type: "match-started", idempotencyKey: "k1" }),
      });
      expect(res.status).toBe(401);
    });
  });

  it("対局記録者ロールがあれば202で受理する", async () => {
    const app = createApp({ verifier, ping: okPing, logger });
    await withServer(app, async (base) => {
      const res = await fetch(`${base}/matches/events`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer valid" },
        body: JSON.stringify({ matchId: "m1", type: "match-started", idempotencyKey: "k1" }),
      });
      expect(res.status).toBe(202);
    });
  });

  it("不正なJSONは400、過大な本文は413", async () => {
    const app = createApp({ verifier, ping: okPing, logger });
    await withServer(app, async (base) => {
      const bad = await fetch(`${base}/matches/events`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer valid" },
        body: "{invalid",
      });
      expect(bad.status).toBe(400);
      const large = await fetch(`${base}/matches/events`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer valid" },
        body: JSON.stringify({
          matchId: "m1",
          type: "x",
          idempotencyKey: "k",
          payload: { pad: "a".repeat(200_000) },
        }),
      });
      expect(large.status).toBe(413);
    });
  });

  it("Authorization の scheme は大文字小文字・複数空白を許容する", async () => {
    const app = createApp({ verifier, ping: okPing, logger });
    await withServer(app, async (base) => {
      for (const authorization of ["bearer valid", "BEARER   valid"]) {
        const res = await fetch(`${base}/matches/events`, {
          method: "POST",
          headers: { "content-type": "application/json", authorization },
          body: JSON.stringify({ matchId: "m1", type: "match-started", idempotencyKey: "k1" }),
        });
        expect(res.status).toBe(202);
      }
    });
  });

  it("不正な charset は500ではなく415", async () => {
    const app = createApp({ verifier, ping: okPing, logger });
    await withServer(app, async (base) => {
      const res = await fetch(`${base}/matches/events`, {
        method: "POST",
        headers: { "content-type": "application/json; charset=foo", authorization: "Bearer valid" },
        body: "{}",
      });
      expect(res.status).toBe(415);
    });
  });

  it("/healthz はDBなしでも200、/readyz はDB障害で503", async () => {
    const app = createApp({
      verifier,
      ping: {
        ping: async () => {
          throw new Error("down");
        },
      },
      logger,
    });
    await withServer(app, async (base) => {
      expect((await fetch(`${base}/healthz`)).status).toBe(200);
      expect((await fetch(`${base}/readyz`)).status).toBe(503);
    });
  });

  it("必須環境変数が空なら起動失敗（loadConfig が例外）", () => {
    expect(() => loadConfig({ DATABASE_URL: "" })).toThrow();
    expect(() => loadConfig({})).toThrow();
  });
});
