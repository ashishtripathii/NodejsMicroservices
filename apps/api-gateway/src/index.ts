import { env } from "./config/env";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import {
  AppError,
  errorHandler,
  httpLogger,
  logger,
  sucessResponse,
} from "shared";
import { createProxyMiddleware } from "http-proxy-middleware";
import { gatewayAuth } from "./middleware/gatewayAuth";

const PORT = env.API_GATEWAY_PORT || 3000;
const AUTH_SERVICE_URL = env.AUTH_SERVICE_URL || "http://localhost:3001";
const TASK_SERVICE_URL = env.TASK_SERVICE_URL || "http://localhost:3002";
const MEDIA_SERVICE_URL = env.MEDIA_SERVICE_URL || "http://localhost:3003";
const WORKFLOW_SERVICE_URL =
  env.WORKFLOW_SERVICE_URL || "http://localhost:3004";

const app = express();

app.use(helmet());
app.use(cors());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 60,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.use(httpLogger);

app.use("/health", (_req, res) => {
  sucessResponse(res, { service: "API-GATEWAY-SERVICE" });
});

// create proxy starts

app.use(
  "/auth",
  gatewayAuth,
  createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/auth${path}`,
  }),
);

app.use(
  "/tasks",
  gatewayAuth,
  createProxyMiddleware({
    target: TASK_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/tasks${path}`,
  }),
);

app.use(
  "/media",
  gatewayAuth,
  createProxyMiddleware({
    target: MEDIA_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/media${path}`,
  }),
);

app.use(
  "/flow",
  gatewayAuth,
  createProxyMiddleware({
    target: WORKFLOW_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/flow${path}`,
  }),
);

app.use((_req, _res, next) => {
  next(new AppError(404, "Route Not Found"));
});

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Gateway  service is now running on Port : ${PORT}`);
});
