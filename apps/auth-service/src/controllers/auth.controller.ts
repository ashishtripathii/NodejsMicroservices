import type { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import { AppError, sucessResponse } from "shared";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = await authService.register(req.body);
    sucessResponse(res, { user }, 201);
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.login(req.body);
    sucessResponse(res, result);
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.header("x-user-id");
    if (!userId) {
      throw new AppError(401, "Missing  x-user-id header");
    }

    const user = await authService.getMe(userId);
    sucessResponse(res, { user });
  } catch (error) {
    console.log("Profile fetching error :", error);
    next(error);
  }
}
