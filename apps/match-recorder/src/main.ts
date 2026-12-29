import {
  createDatabase,
  createLogger,
  FirebaseIdentityVerifier,
} from "../../../packages/infrastructure/src/index.js";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const logger = createLogger("match-recorder");
const database = createDatabase(config.databaseUrl, logger);
const app = createApp({
  verifier: new FirebaseIdentityVerifier(),
  ping: { ping: () => database.ping() },
  logger,
});

app.listen(config.port, (err) => {
  if (err) {
    logger.error({ err: String(err), port: config.port }, "failed to listen");
    process.exit(1);
  }
  logger.info({ port: config.port }, "listening");
});
