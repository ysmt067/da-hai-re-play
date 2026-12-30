import pino from "pino";
import type { Logger } from "../../application/src/index.js";

export function createLogger(name: string): Logger {
  const base = pino({
    name,
    redact: ["req.headers.authorization", "authorization", "password"],
    formatters: {
      level: (label) => ({ severity: label.toUpperCase(), level: label }),
    },
  });
  const wrap = (logger: pino.Logger): Logger => ({
    info: (obj, msg) => logger.info(obj, msg),
    warn: (obj, msg) => logger.warn(obj, msg),
    error: (obj, msg) => logger.error(obj, msg),
    child: (bindings) => wrap(logger.child(bindings)),
  });
  return wrap(base);
}
