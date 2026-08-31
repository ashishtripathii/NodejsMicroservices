import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";
import { logger } from "../loggers/logger";

export function requireGatewaySecret(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const expected = process.env.GATEWAY_SECRET;
  const incoming = req.header("x-gateway-secret");

  logger.info(
    {
      method: req.method,
      url: req.originalUrl,
      hasExpectedSecret: Boolean(expected),
      hasIncomingSecret: Boolean(incoming),
      secretMatches: Boolean(expected && incoming === expected),
    },
    "Gateway secret validation",
  );

  if (!expected) {
    return next(new AppError(500, "GATEWAY_SECRET is not configured"));
  }

  if (!incoming || incoming !== expected) {
    return next(new AppError(403, "Forbidden"));
  }

  next();
}
