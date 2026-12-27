import type { Express } from "express";
import pino, { type Logger } from "pino";
import type { ApiConfig } from "./config.js";
import { createApp } from "./http/create-app.js";

/**
 * Composition root: infrastructure adapters are created here and injected
 * into application use cases. Route handlers never see Prisma/Firebase.
 */
export interface ApiComposition {
  readonly app: Express;
  readonly logger: Logger;
}

export function composeApi(config: ApiConfig): ApiComposition {
  const logger = pino({ level: config.NODE_ENV === "production" ? "info" : "debug" });
  // Adapters (Prisma repositories, Firebase verifier) are wired here once
  // the corresponding use cases land.
  return { app: createApp(), logger };
}
