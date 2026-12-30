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

describe("spectator", () => {
  describe("起動", () => {
    it("必須環境変数が設定されていないと起動に失敗する", () => {
      expect(() => loadConfig({ DATABASE_URL: "" })).toThrow();
      expect(() => loadConfig({})).toThrow();
    });

    it("必須環境変数が設定されていれば設定を返す", () => {
      const config = loadConfig({ DATABASE_URL: "postgresql://example.invalid/db" });
      expect(config.port).toBe(3002);
    });
  });

  describe("ヘルスチェック", () => {
    it("DBとの疎通に成功した場合、/healthz は200、/readyz は200", async () => {
      const app = createApp({ ping: okPing, logger });
      await withServer(app, async (base) => {
        expect((await fetch(`${base}/healthz`)).status).toBe(200);
        expect((await fetch(`${base}/readyz`)).status).toBe(200);
      });
    });

    it("DBとの疎通に失敗した場合、/healthz は200、/readyz は503", async () => {
      const app = createApp({ ping: downPing, logger });
      await withServer(app, async (base) => {
        expect((await fetch(`${base}/healthz`)).status).toBe(200);
        expect((await fetch(`${base}/readyz`)).status).toBe(503);
      });
    });
  });

  describe("現在状態", () => {
    it("/matches/current が応答する", async () => {
      const app = createApp({ ping: okPing, logger });
      await withServer(app, async (base) => {
        const current = await fetch(`${base}/matches/current`);
        expect(current.status).toBe(200);
        expect(await current.json()).toEqual({ status: "not_started" });
      });
    });

    it("不正な charset は500ではなく415", async () => {
      const app = createApp({ ping: okPing, logger });
      await withServer(app, async (base) => {
        const res = await fetch(`${base}/matches/current`, {
          method: "POST",
          headers: { "content-type": "application/json; charset=foo" },
          body: "{}",
        });
        expect(res.status).toBe(415);
      });
    });
  });
});
