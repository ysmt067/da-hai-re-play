import { describe, expect, it } from "vitest";
import { composeWorker } from "../src/composition.js";
import { loadConfig } from "../src/config.js";

describe("worker smoke", () => {
  it("runOnce completes", async () => {
    const worker = composeWorker(loadConfig({ NODE_ENV: "test" }));
    await expect(worker.runOnce()).resolves.toBeUndefined();
  });
});
