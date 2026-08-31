import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env";
import { AppError, verifyToken } from "shared";
import { getAllowedRoles, isPublicRoute } from "../utils/rbac";

const IDENTITY_HEADERS = [
  "x-user-id",
  "x-user-role",
  "x-gateway-secret",
] as const;

function stripIdentityHeaders(req: Request) {
  for (const header of IDENTITY_HEADERS) {
    delete req.headers[header];
  }
}

function attachGateSecret(req: Request) {
  const secret = env.GATEWAY_SECRET;

  if (!secret) {
    throw new AppError(500, "GATEWAY_SECRET is missing ");
  }

  req.headers["x-gateway-secret"] = secret;
}

function getRequestPath(req: Request) {
  const combined = `${req.baseUrl}${req.path}`;
  if (combined.length > 1 && combined.endsWith("/"))
    return combined.slice(0, -1);
  return combined || "/";
}

function attachUserHeaders(req: Request, userId: string, role: string) {
  req.headers["x-user-id"] = userId;
  req.headers["x-user-role"] = role;
}

export function gatewayAuth(req: Request, res: Response, next: NextFunction) {
  try {
    stripIdentityHeaders(req);
    attachGateSecret(req);
    const path = getRequestPath(req);
    if (isPublicRoute(req.method, path)) {
      return next();
    }
    const authHeader = req.header("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError(401, "Missing or Invalid auth token");
    }
    const token = authHeader.slice("Bearer ".length).trim();
    const payload = verifyToken(token);
    // RBAC -> is this role allowed on this method + on this path
    const allowedRoles = getAllowedRoles(req.method, path);
    if (!allowedRoles) {
      throw new AppError(404, "Route not found");
    }
    if (!allowedRoles.includes(payload.role)) {
      throw new AppError(
        403,
        "Forbidden you don't have access of this service",
      );
    }
    attachUserHeaders(req, payload.userId, payload.role);
    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    return next(new AppError(401, "Invalid or expired Token"));
  }
}
