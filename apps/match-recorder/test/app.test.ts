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
const downPing = {
  ping: async () => {
    throw new Error("down");
  },
};
const verifier = {
  verify: async (credential: string) => {
    if (credential === "valid") return { userId: "u1", roles: ["match-recorder"] as const };
    if (credential === "spectator") return { userId: "u2", roles: ["spectator"] as const };
    return null;
  },
};
const validBody = { matchId: "m1", type: "match-started", idempotencyKey: "k1" };

function post(
  base: string,
  init: { authorization?: string; body?: unknown; contentType?: string },
) {
  return fetch(`${base}/matches/events`, {
    method: "POST",
    headers: {
      "content-type": init.contentType ?? "application/json",
      ...(init.authorization ? { authorization: init.authorization } : {}),
    },
    body: typeof init.body === "string" ? init.body : JSON.stringify(init.body ?? validBody),
  });
}

describe("match-recorder", () => {
  describe("起動", () => {
    it("必須環境変数が設定されていないと起動に失敗する", () => {
      expect(() => loadConfig({ DATABASE_URL: "" })).toThrow();
      expect(() => loadConfig({})).toThrow();
    });

    it("必須環境変数が設定されていれば設定を返す", () => {
      const config = loadConfig({ DATABASE_URL: "postgresql://example.invalid/db" });
      expect(config.port).toBe(3001);
    });
  });

  describe("ヘルスチェック", () => {
    it("DBとの疎通に成功した場合、/healthz は200、/readyz は200", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        expect((await fetch(`${base}/healthz`)).status).toBe(200);
        expect((await fetch(`${base}/readyz`)).status).toBe(200);
      });
    });

    it("DBとの疎通に失敗した場合、/healthz は200、/readyz は503", async () => {
      const app = createApp({ verifier, ping: downPing, logger });
      await withServer(app, async (base) => {
        expect((await fetch(`${base}/healthz`)).status).toBe(200);
        expect((await fetch(`${base}/readyz`)).status).toBe(503);
      });
    });
  });

  describe("リクエスト認証", () => {
    it("認証なしで書き込みAPIを叩くと401で弾かれる", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        expect((await post(base, {})).status).toBe(401);
      });
    });

    it("認証なしではヘルスチェック以外すべて401で弾かれる（存在しないパス含む）", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        expect((await fetch(`${base}/healthz`)).status).toBe(200);
        expect((await fetch(`${base}/readyz`)).status).toBe(200);
        expect((await fetch(`${base}/matches/current`)).status).toBe(401);
        expect((await fetch(`${base}/no-such-path`)).status).toBe(401);
        expect(
          (await fetch(`${base}/no-such-path`, { headers: { authorization: "Bearer valid" } }))
            .status,
        ).toBe(404);
      });
    });

    it("対局記録者ロールがなければ403で弾かれる", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        expect((await post(base, { authorization: "Bearer spectator" })).status).toBe(403);
      });
    });

    it("対局記録者ロールがあれば202で受理する", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        expect((await post(base, { authorization: "Bearer valid" })).status).toBe(202);
      });
    });

    it.each(["bearer valid", "BEARER valid", "Bearer  valid", "Bearer\tvalid", "valid"])(
      "Authorization が厳密な形でなければ401で弾かれる: %s",
      async (authorization) => {
        const app = createApp({ verifier, ping: okPing, logger });
        await withServer(app, async (base) => {
          expect((await post(base, { authorization })).status).toBe(401);
        });
      },
    );
  });

  describe("入力検証", () => {
    it("未知のパラメータは捨てて受理する", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        const res = await post(base, {
          authorization: "Bearer valid",
          body: { ...validBody, futureParameter: "x" },
        });
        expect(res.status).toBe(202);
      });
    });

    it("不正なJSONは400、過大な本文は413", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        const bad = await post(base, { authorization: "Bearer valid", body: "{invalid" });
        expect(bad.status).toBe(400);
        const large = await post(base, {
          authorization: "Bearer valid",
          body: { ...validBody, payload: { pad: "a".repeat(200_000) } },
        });
        expect(large.status).toBe(413);
      });
    });

    it("不正な charset は500ではなく415", async () => {
      const app = createApp({ verifier, ping: okPing, logger });
      await withServer(app, async (base) => {
        const res = await post(base, {
          authorization: "Bearer valid",
          contentType: "application/json; charset=foo",
          body: "{}",
        });
        expect(res.status).toBe(415);
      });
    });
  });
});
