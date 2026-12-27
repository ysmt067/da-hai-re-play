import pino, { type Logger } from "pino";
import type { WorkerConfig } from "./config.js";

export interface WorkerComposition {
  readonly logger: Logger;
  /** One unit of work; Pub/Sub subscription wiring lands here. */
  runOnce(): Promise<void>;
}

export function composeWorker(config: WorkerConfig): WorkerComposition {
  const logger = pino({ level: config.NODE_ENV === "production" ? "info" : "debug" });
  return {
    logger,
    async runOnce() {
      logger.info({ topic: config.PUBSUB_TOPIC_MATCH_EVENTS }, "worker smoke tick");
    },
  };
}
