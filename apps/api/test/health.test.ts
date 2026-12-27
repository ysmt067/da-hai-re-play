import { describe, expect, it } from "vitest";
import { createApp } from "../src/http/create-app.js";

describe("GET /health", () => {
  it("returns ok", async () => {
    const server = createApp().listen(0);
    try {
      const address = server.address();
      if (!address || typeof address === "string") throw new Error("no address");
      const res = await fetch(`http://127.0.0.1:${address.port}/health`);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ status: "ok", service: "da-hai-re-play-api" });
      expect(res.headers.get("x-request-id")).toBeTruthy();
    } finally {
      server.close();
    }
  });
});
