import express, { type NextFunction, type Request, type Response } from "express";
import type { DatabasePing, Logger } from "../../../packages/application/src/index.js";
import { AppendMatchEventBody } from "../../../packages/contracts/src/index.js";
import { hasRole, type IdentityVerifier } from "../../../packages/domain/src/index.js";

export interface AppDeps {
  verifier: IdentityVerifier;
  ping: DatabasePing;
  logger: Logger;
}

/** 対局記録者向け入口。書き込みは認証・認可を通った場合だけ受理する。 */
export function createApp(deps: AppDeps) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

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

  app.post("/matches/events", async (req, res) => {
    const auth = req.header("authorization") ?? "";
    // scheme 名は大文字小文字を区別せず、区切りの空白は複数許容する（RFC 9110）。
    const credential = /^Bearer[ \t]+(.+)$/i.exec(auth)?.[1]?.trim() ?? "";
    const principal = credential ? await deps.verifier.verify(credential) : null;
    if (!principal) {
      res.status(401).json({ error: { code: "unauthorized", message: "authentication required" } });
      return;
    }
    if (!hasRole(principal, "match-recorder")) {
      res
        .status(403)
        .json({ error: { code: "forbidden", message: "match-recorder role required" } });
      return;
    }
    const body = AppendMatchEventBody.safeParse(req.body);
    if (!body.success) {
      res
        .status(400)
        .json({ error: { code: "invalid_request", message: "request body is invalid" } });
      return;
    }
    // イベント保存の本実装はドメイン設計の回で行う。
    res.status(202).json({ accepted: true });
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
