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
import { startKafka } from "./services/workflow.services";
import workflowRoutes from "./routes/workflow.routes";

const PORT = env.WORKFLOW_PORT || 3004;

const app = express();

app.use(httpLogger);
app.use(express.json());

app.get("/health", (_req, res) => {
  sucessResponse(res, { service: "workflow-service" });
});

app.use("/flow", requireGatewaySecret, workflowRoutes);

app.use((_req, _res, next) => {
  next(new AppError(404, "Route Not Found"));
});

app.use(errorHandler);

async function initStartUp() {
  try {
    await startKafka();
  } catch (error) {
    logger.error({ error }, "kafka consumer init failed");
  }

  app.listen(PORT, () => {
    logger.info(`WorkFlow service is now running on Port : ${PORT}`);
  });
}

initStartUp();
