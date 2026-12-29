import { EventEmitter } from "node:events";
import { describe, expect, it, vi } from "vitest";
import { attachPoolErrorLogger, type PingPool, pingPool } from "../src/db/client.js";

function fakePool(query: () => Promise<unknown>) {
  const release = vi.fn();
  const pool: PingPool = {
    connect: async () => ({ query, release }) as never,
  };
  return { pool, release };
}

describe("pingPool", () => {
  it("応答すれば接続をプールへ返す", async () => {
    const { pool, release } = fakePool(async () => ({ rows: [{ "?column?": 1 }] }));
    await expect(pingPool(pool, 1000)).resolves.toBeUndefined();
    expect(release).toHaveBeenCalledWith();
  });

  it("クエリが失敗したら接続を破棄する", async () => {
    const { pool, release } = fakePool(async () => {
      throw new Error("connection reset");
    });
    await expect(pingPool(pool, 50)).rejects.toThrow("connection reset");
    expect(release).toHaveBeenCalledWith(true);
  });

  it("クエリが無応答なら期限切れで接続を破棄する", async () => {
    const { pool, release } = fakePool(() => new Promise(() => {}));
    await expect(pingPool(pool, 50)).rejects.toThrow("timed out");
    expect(release).toHaveBeenCalledWith(true);
  });

  it("接続取得が滞留したら期限切れで失敗し、後から取れた接続は返す", async () => {
    const release = vi.fn();
    let resolveConnect: (client: never) => void = () => {};
    const pool: PingPool = {
      connect: () =>
        new Promise((resolve) => {
          resolveConnect = resolve;
        }),
    };
    await expect(pingPool(pool, 50)).rejects.toThrow("timed out");
    resolveConnect({ query: async () => ({}), release } as never);
    await vi.waitFor(() => expect(release).toHaveBeenCalledWith());
  });
});

describe("attachPoolErrorLogger", () => {
  it("待機中接続の切断（pool error）で落ちず、ログに残す", () => {
    const pool = new EventEmitter();
    const error = vi.fn();
    const logger = { info: vi.fn(), warn: vi.fn(), error, child: vi.fn() };
    attachPoolErrorLogger(pool as never, logger as never);
    // リスナーがなければ EventEmitter は error で例外を投げる（プロセス異常終了に相当）。
    expect(() => pool.emit("error", new Error("connection terminated"))).not.toThrow();
    expect(error).toHaveBeenCalledWith(
      { err: "Error: connection terminated" },
      "database pool error",
    );
  });

  it("借りている接続の切断（client error）で落ちず、warnに残す", () => {
    const pool = new EventEmitter();
    const warn = vi.fn();
    const logger = { info: vi.fn(), warn, error: vi.fn(), child: vi.fn() };
    attachPoolErrorLogger(pool as never, logger as never);
    const client = new EventEmitter();
    pool.emit("connect", client);
    // リスナーがなければ EventEmitter は error で例外を投げる（プロセス異常終了に相当）。
    expect(() => client.emit("error", new Error("connection terminated"))).not.toThrow();
    expect(warn).toHaveBeenCalledWith(
      { err: "Error: connection terminated" },
      "database client error",
    );
  });
});
