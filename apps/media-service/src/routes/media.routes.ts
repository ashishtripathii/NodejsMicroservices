import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import * as mediaController from "../controllers/media.controllers";
import { uploadImage } from "../middleware/upload.middleware";
import { AppError } from "shared";
const mediaRouter = Router();

function handleUpload(req: Request, res: Response, next: NextFunction) {
  uploadImage(req, res, (err: unknown) => {
    if (!err) {
      return next();
    }

    if (err instanceof AppError) {
      return next(err);
    }

    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === "LIMIT_FILE_SIZE"
    ) {
      return next(new AppError(400, "Image must be 10mb or smaller"));
    }

    return next(new AppError(400, "Invalid Image Upload"));
  });
}
mediaRouter.post(
  "/:taskId/attachments",
  handleUpload,
  mediaController.uploadAttachment,
);

mediaRouter.get("/:taskId/attachments", mediaController.listAttachments);

mediaRouter.delete("/:id/attachments", mediaController.deleteAttachment);

export default mediaRouter;
