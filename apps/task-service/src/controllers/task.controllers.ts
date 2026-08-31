import type { Request, Response, NextFunction } from "express";
import * as taskService from "../services/task.services";
import { AppError, logger, sucessResponse } from "shared";

function requireIdentity(req: Request) {
  const userId = req.header("x-user-id");
  const role = req.header("x-user-role");
  if (!role || !userId) {
    throw new AppError(401, "Missing user identity");
  }
  return { userId, role };
}

export async function createTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId } = requireIdentity(req);
    const task = await taskService.createTask(req.body, userId);
    sucessResponse(res, { task }, 201);
  } catch (error) {
    logger.error(`Error while creating task : ${error}`);
    next(error);
  }
}

export async function listTasks(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId, role } = requireIdentity(req);
    const tasks = await taskService.listTasks(userId, role);
    sucessResponse(res, { tasks });
  } catch (error) {
    logger.error(`Error while fetchings tasks : ${error}`);
    next(error);
  }
}

export async function getSingleTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId, role } = requireIdentity(req);
    const id = String(req.params.id);
    const task = await taskService.getSingleTask(id, userId, role);

    sucessResponse(res, { task });
  } catch (error) {
    logger.error(`Error while fetching task by id : ${error}`);
    next(error);
  }
}

export async function deleteSingleTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { role } = requireIdentity(req);
    const id = String(req.params.id);
    const deleteResult = await taskService.deleteSingleTask(id, role);
    sucessResponse(res, deleteResult);
  } catch (error) {
    next(error);
  }
}

export async function updateTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId, role } = requireIdentity(req);
    const id = String(req.params.id);

    const updatedTask = await taskService.updateTask(
      id,
      userId,
      role,
      req.body,
    );
    sucessResponse(res, { updatedTask });
  } catch (error) {
    logger.error(`Error while updating task : ${error}`);
    next(error);
  }
}
