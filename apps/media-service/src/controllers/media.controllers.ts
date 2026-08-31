import type { Request, Response, NextFunction } from "express";
import { AppError, logger, sucessResponse } from "shared";
import * as mediaService from "../services/media.services";

function requireIdentity(req: Request) {
  const userId = req.header("x-user-id");
  const role = req.header("x-user-role");
  if (!role || !userId) {
    throw new AppError(401, "Missing user identity");
  }
  return { userId, role };
}
export async function uploadAttachment(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId, role } = requireIdentity(req);
    const taskId = String(req.params.taskId);

    const attachment = await mediaService.uploadAttachment({
      taskId,
      userId,
      role,
      file: req.file,
    });

    sucessResponse(res, { attachment }, 201);
  } catch (error) {
    logger.error(`Error while uploading attachment :${error}`);
    next(error);
  }
}

export async function listAttachments(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId, role } = requireIdentity(req);
    const taskId = String(req.params.taskId);
    const extractAttachments = await mediaService.listAttachments(
      taskId,
      userId,
      role,
    );
    sucessResponse(res, { extractAttachments });
  } catch (error) {
    next(error);
  }
}

export async function deleteAttachment(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { userId, role } = requireIdentity(req);
    console.log("DELETE ATTACHMENT:", {
      id: req.params.id,
      userId,
      role,
    });

    const id = String(req.params.id);

    const result = await mediaService.deleteAttachment(id, userId, role);

    sucessResponse(res, result);
  } catch (error) {
    next(error);
  }
}
