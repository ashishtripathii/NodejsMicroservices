import express from "express";
import { env } from "./config/env";
import {
  AppError,
  errorHandler,
  httpLogger,
  logger,
  requireGatewaySecret,
  sucessResponse,
} from "shared";

import mediaRoutes from "./routes/media.routes";
import { initKafka } from "./kafka";

const PORT = env.MEDIA_PORT || 3003;

const app = express();

app.use(httpLogger);

app.get("/health", (_req, res) => {
  sucessResponse(res, { service: "media-service" });
});

app.use("/media", requireGatewaySecret, mediaRoutes);

app.use((_req, _res, next) => {
  next(new AppError(404, "Route Not Found"));
});

app.use(errorHandler);

async function initStartUp() {
  try {
    await initKafka();
  } catch (error) {
    logger.error({}, "kafka producer init failed");
  }
}

app.listen(PORT, () => {
  logger.info(`Media service is now running on Port : ${PORT}`);
});

initStartUp();
