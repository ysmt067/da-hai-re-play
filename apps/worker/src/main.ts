import { createServer } from "node:http";
import { loadConfig } from "./config.js";
import { composeWorker } from "./composition.js";

const config = loadConfig();
const worker = composeWorker(config);

// Cloud Run service placeholder: health endpoint + background loop.
const server = createServer((_req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ status: "ok", service: "da-hai-re-play-worker" }));
});
server.listen(config.PORT, () => {
  worker.logger.info({ port: config.PORT }, "worker listening");
});
void worker.runOnce();
