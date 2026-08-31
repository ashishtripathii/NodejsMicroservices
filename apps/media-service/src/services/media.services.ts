import { AppError } from "shared";
import * as mediaRepo from "../repositories/media.repositories";
import { deleteObject, uploadBuffer } from "../utils/storage";
import { convertToPublicAttachment } from "../utils/media.utils";
import { publishAttachmentEvent } from "../kafka";

async function assertTaskAccess(taskId: string, userId: string, role: string) {
  const task = await mediaRepo.findTaskAccess(taskId);
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  if (role !== "ADMIN" && task.created_by !== userId) {
    throw new AppError(403, "Forbidden");
  }
}

export async function uploadAttachment(input: {
  taskId: string;
  userId: string;
  role: string;
  file?: Express.Multer.File;
}) {
  if (!input.file) {
    throw new AppError(400, "Image file is required");
  }

  await assertTaskAccess(input.taskId, input.userId, input.role);

  const uploaded = await uploadBuffer(
    input.file.buffer,
    input.file.mimetype || "image/jpeg",
  );

  const attachment = await mediaRepo.createAttachment({
    taskId: input.taskId,
    imageUrl: uploaded.imageUrl,
    publicId: uploaded.publicId,
    uploadedBy: input.userId,
  });

  await publishAttachmentEvent(input.taskId, input.userId);

  return convertToPublicAttachment(attachment);
}

export async function listAttachments(
  taskId: string,
  userId: string,
  role: string,
) {
  await assertTaskAccess(taskId, userId, role);
  const rows = await mediaRepo.listAttachments(taskId);
  return rows.map(convertToPublicAttachment);
}

export async function deleteAttachment(
  id: string,
  userId: string,
  role: string,
): Promise<{ id: string }> {
  console.log("DELETE SERVICE:", {
    id,
    userId,
    role,
  });
  const attachment = await mediaRepo.findAttachmentById(id);

  if (!attachment) {
    throw new AppError(404, "Attachment not found");
  }

  // ADMIN can delete any attachment.
  // Other users can delete only their own attachment.
  if (role !== "ADMIN" && attachment.uploaded_by !== userId) {
    throw new AppError(403, "Forbidden");
  }

  await deleteObject(attachment.public_id);

  const deleted = await mediaRepo.deleteAttachmentById(id);

  if (!deleted) {
    throw new AppError(404, "Attachment not found");
  }

  return { id };
}
