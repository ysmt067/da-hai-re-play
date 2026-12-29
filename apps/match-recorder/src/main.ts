import {
  createLogger,
  createPrismaClient,
  FirebaseIdentityVerifier,
  pingDatabase,
} from "../../../packages/infrastructure/src/index.js";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const logger = createLogger("match-recorder");
const prisma = createPrismaClient(config.databaseUrl);
const app = createApp({
  verifier: new FirebaseIdentityVerifier(),
  ping: { ping: () => pingDatabase(prisma) },
  logger,
});

app.listen(config.port, (err) => {
  if (err) {
    logger.error({ err: String(err), port: config.port }, "failed to listen");
    process.exit(1);
  }
  logger.info({ port: config.port }, "listening");
});
