import { describe, expect, it } from "vitest";
import { LabIdentityVerifier } from "../src/lab-identity-verifier.js";

describe("LabIdentityVerifier", () => {
  it("accepts lab credentials", async () => {
    await expect(new LabIdentityVerifier().verify("lab:alice")).resolves.toEqual({
      provider: "auth-lab",
      subject: "alice",
    });
  });
});
