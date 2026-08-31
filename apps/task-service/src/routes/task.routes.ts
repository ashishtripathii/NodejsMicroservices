import { Router } from "express";
import * as taskController from "../controllers/task.controllers";
import { validateBody } from "shared";
import { createTaskSchema, updateTaskSchema } from "../schema/task.schemas";

const taskRouter = Router();

taskRouter.post("/", validateBody(createTaskSchema), taskController.createTask);
taskRouter.get("/", taskController.listTasks);
taskRouter.get("/:id", taskController.getSingleTask);
taskRouter.patch(
  "/:id",
  validateBody(updateTaskSchema),
  taskController.updateTask,
);
taskRouter.delete("/:id", taskController.deleteSingleTask);

export default taskRouter;
