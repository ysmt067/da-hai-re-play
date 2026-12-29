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

describe("spectator", () => {
  it("/healthz と /matches/current が応答し、書き込みルートはない", async () => {
    const app = createApp({ ping: { ping: async () => {} }, logger });
    await withServer(app, async (base) => {
      expect((await fetch(`${base}/healthz`)).status).toBe(200);
      expect((await fetch(`${base}/readyz`)).status).toBe(200);
      const current = await fetch(`${base}/matches/current`);
      expect(current.status).toBe(200);
      const write = await fetch(`${base}/matches/events`, { method: "POST" });
      expect(write.status).toBe(404);
    });
  });

  it("不正な charset は500ではなく415", async () => {
    const app = createApp({ ping: { ping: async () => {} }, logger });
    await withServer(app, async (base) => {
      const res = await fetch(`${base}/matches/current`, {
        method: "POST",
        headers: { "content-type": "application/json; charset=foo" },
        body: "{}",
      });
      expect(res.status).toBe(415);
    });
  });

  it("必須環境変数が空なら起動失敗（loadConfig が例外）", () => {
    expect(() => loadConfig({ DATABASE_URL: "" })).toThrow();
  });
});
