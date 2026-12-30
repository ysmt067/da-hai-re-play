import { defineConfig } from "orval";

export default defineConfig({
  matchRecorder: {
    input: "./openapi/match-recorder.yaml",
    output: {
      mode: "single",
      target: "./src/generated/match-recorder.ts",
      client: "zod",
      clean: false,
    },
  },
  spectator: {
    input: "./openapi/spectator.yaml",
    output: {
      mode: "single",
      target: "./src/generated/spectator.ts",
      client: "zod",
      clean: false,
    },
  },
});
