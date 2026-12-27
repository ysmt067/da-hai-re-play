import { describe, expect, it } from "vitest";
import type { HealthResponse } from "../src/index.js";

describe("contracts", () => {
  it("health response shape is available as a generated type", () => {
    const body: HealthResponse = { status: "ok", service: "da-hai-re-play-api" };
    expect(body.status).toBe("ok");
  });
});
