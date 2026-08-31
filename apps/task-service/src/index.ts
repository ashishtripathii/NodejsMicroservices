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
import taskRouters from "./routes/task.routes";
import { initKafka } from "./kafka";

const PORT = env.TASK_PORT || 3002;

const app = express();

app.use(httpLogger);
app.use(express.json());

app.get("/health", (_req, res) => {
  sucessResponse(res, { service: "task-service" });
});

app.use("/tasks", requireGatewaySecret, taskRouters);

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
  logger.info(`Task service is now running on Port : ${PORT}`);
});

initStartUp();
