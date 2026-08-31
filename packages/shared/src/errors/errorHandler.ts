import { Request, Response, NextFunction } from "express";
import { AppError } from "./AppError";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      sucess: false,
      message: err.message,
    });
  }

  // logger

  return res.status(500).json({
    sucess: false,
    message: "Internal server Error",
  });
}
