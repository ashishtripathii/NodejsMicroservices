import { Router } from "express";
import * as workflowController from "../controllers/workflow.controller";
const workflowRouter = Router();

workflowRouter.get(
  `/tasks/:taskId/workflows`,
  workflowController.listWorkflowsByTaskId,
);

export default workflowRouter;
