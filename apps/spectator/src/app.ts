import express, { type NextFunction, type Request, type Response } from "express";
import type { DatabasePing, Logger } from "../../../packages/application/src/index.js";

export interface AppDeps {
  ping: DatabasePing;
  logger: Logger;
}

/** 視聴者向け入口。 */
export function createApp(deps: AppDeps) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

  // TODO: ヘルスチェックはユーザーからのリクエストを拒否できる形が望ましい（現時点では未対応）。
  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.get("/readyz", async (_req, res) => {
    try {
      await deps.ping.ping();
      res.json({ status: "ok" });
    } catch {
      res.status(503).json({ status: "degraded" });
    }
  });

  app.get("/matches/current", (_req, res) => {
    // TODO: 公開用投影の本実装は投影設計の回で行う。
    res.json({ status: "not_started" });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const e = err as { type?: string; status?: number };
    if (e.type === "entity.too.large") {
      res
        .status(413)
        .json({ error: { code: "payload_too_large", message: "request body too large" } });
      return;
    }
    if (err instanceof SyntaxError || e.type === "entity.parse.failed") {
      res
        .status(400)
        .json({ error: { code: "invalid_json", message: "request body is not valid JSON" } });
      return;
    }
    const status = e.status;
    if (status !== undefined && status >= 400 && status <= 499) {
      res.status(status).json({ error: { code: "client_error", message: "request is invalid" } });
      return;
    }
    deps.logger.error({ err: String(err) }, "unhandled error");
    res.status(500).json({ error: { code: "internal", message: "internal error" } });
  });

  return app;
}
