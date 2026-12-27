import { loadConfig } from "./config.js";
import { composeApi } from "./composition.js";

const config = loadConfig();
const { app, logger } = composeApi(config);

app.listen(config.PORT, () => {
  logger.info({ port: config.PORT }, "api listening");
});
