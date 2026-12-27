import type { ErrorRequestHandler } from "express";
import type { ErrorResponse } from "@da-hai-re-play/contracts";
import { DomainError } from "@da-hai-re-play/domain";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof DomainError) {
    const status = error.code === "forbidden" ? 403 : 422;
    const body: ErrorResponse = { error: { code: error.code, message: error.message } };
    res.status(status).json(body);
    return;
  }
  const body: ErrorResponse = {
    error: { code: "internal", message: "internal server error" },
  };
  res.status(500).json(body);
};
