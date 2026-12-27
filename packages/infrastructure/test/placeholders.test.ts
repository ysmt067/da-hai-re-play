import { describe, expect, it } from "vitest";
import { FirebaseIdentityVerifier } from "../src/index.js";

describe("infrastructure placeholders", () => {
  it("firebase verifier is wired but not implemented", async () => {
    const verifier = new FirebaseIdentityVerifier({ projectId: "demo" });
    await expect(verifier.verify("token")).rejects.toThrow(/not implemented/);
  });
});
