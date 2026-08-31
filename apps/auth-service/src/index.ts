import { env } from "./config/env";
import express from "express";
import {
  AppError,
  errorHandler,
  httpLogger,
  logger,
  requireGatewaySecret,
  sucessResponse,
} from "shared";
import authRouter from "./routes/auth.routes";

// config({ path: resolve(process.cwd(), "../../.env") });

const PORT = env.AUTH_PORT || 3001;

const app = express();

app.use(httpLogger);
app.use(express.json());

app.get("/health", (_req, res) => {
  sucessResponse(res, { service: "auth-service" });
});

app.use("/auth", requireGatewaySecret, authRouter);

app.use((_req, _res, next) => {
  next(new AppError(404, "Route Not Found"));
});

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Auth service is now running on Port : ${PORT}`);
});
