import { CreateTaskInput, UpdateTaskInput } from "../schema/task.schemas";
import * as taskRepo from "../repositories/task.repository";
import { convertToPublicTask } from "../utils/task.utils";
import { AppError } from "shared";
import { publishTaskEvent } from "../kafka";

export async function createTask(input: CreateTaskInput, userId: string) {
  const newlyCreatedTask = await taskRepo.createTask({
    title: input.title,
    createdBy: userId,
  });

  await publishTaskEvent(newlyCreatedTask.id, userId);
  
  return convertToPublicTask(newlyCreatedTask);
}

export async function listTasks(userId: string, role: string) {
  if (!userId || !role) {
    throw new AppError(401, "Missing user identity");
  }

  const tasks = await taskRepo.listTasks({ userId, role });

  return tasks.map(convertToPublicTask);
}

export async function getSingleTask(id: string, userId: string, role: string) {
  const task = await taskRepo.findSingleTasksById(id);
  if (!task) {
    throw new AppError(404, "Task not found");
  }
  if (role !== "ADMIN" && task.created_by !== userId) {
    throw new AppError(403, "Forbidden");
  }
  return convertToPublicTask(task);
}

export async function deleteSingleTask(id: string, role: string) {
  if (role !== "ADMIN") {
    throw new AppError(403, "Forbidden");
  }
  const isDeleted = await taskRepo.deleteSingleTaskById(id);

  if (!isDeleted) {
    throw new AppError(404, "Task not found");
  }
  return { id };
}

export async function updateTask(
  id: string,
  userId: string,
  role: string,
  input: UpdateTaskInput,
) {
  const task = await taskRepo.findSingleTasksById(id);

  if (!task) {
    throw new AppError(404, "Task not found");
  }

  const isFinalized = task.status === "RESOLVED" || task.status === "CLOSED";
  if (role !== "ADMIN" && isFinalized) {
    throw new AppError(
      403,
      "Cannot update a task that is already RESOLVED or CLOSED",
    );
  }

  if (role !== "ADMIN" && task.created_by !== userId) {
    throw new AppError(403, "Forbidden");
  }

  const updatedTask = await taskRepo.updateTask({
    id,
    title: input.title,
    status: input.status,
  });
  return convertToPublicTask(updatedTask);
}
