import { Router } from "express";
import type { HealthResponse } from "@da-hai-re-play/contracts";

export function healthRoute(): Router {
  const router = Router();
  router.get("/health", (_req, res) => {
    const body: HealthResponse = { status: "ok", service: "da-hai-re-play-api" };
    res.json(body);
  });
  return router;
}
