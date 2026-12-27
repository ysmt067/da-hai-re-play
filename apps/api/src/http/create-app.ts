import express, { type Express } from "express";
import { healthRoute } from "../health/health-route.js";
import { errorHandler } from "./middleware/error-handler.js";
import { requestId } from "./middleware/request-id.js";

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestId);
  app.use(express.json());
  app.use(healthRoute());
  app.use(errorHandler);
  return app;
}
