import { Workflow } from "../types/types";

export function convertToPublicWorkflow(workflow: Workflow) {
  return {
    id: workflow.id,
    taskId: workflow.task_id,
    eventType: workflow.event_type,
    createdBy: workflow.created_by,
    message: workflow.message,
    createdAt: workflow.created_at,
  };
}
