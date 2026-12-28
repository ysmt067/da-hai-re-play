import {
  createLogger,
  createPrismaClient,
  pingDatabase,
} from "../../../packages/infrastructure/src/index.js";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const logger = createLogger("spectator");
const prisma = createPrismaClient(config.databaseUrl);
const app = createApp({
  ping: { ping: () => pingDatabase(prisma) },
  logger,
});

app.listen(config.port, () => {
  logger.info({ port: config.port }, "listening");
});
