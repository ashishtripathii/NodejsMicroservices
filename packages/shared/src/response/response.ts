import type { Response } from "express";

export function sucessResponse(
  res: Response,
  data: unknown,
  statusCode: number = 200,
) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

export function failureResponse(
  res: Response,
  message: string,
  statusCode: number = 400,
) {
  return res.status(statusCode).json({
    success: false,
    message,
  });
}
