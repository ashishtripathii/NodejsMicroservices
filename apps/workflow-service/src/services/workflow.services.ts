import { AppError, createConsumer, logger, runConsumer, TOPICS } from "shared";
import { DomainEvent } from "../types/types";
import * as workflowRepo from "../repositories/workflow.repositories";
import { convertToPublicWorkflow } from "../utils/workflow.utils";

async function handleDomainEvent(rawData: DomainEvent) {
  if (!rawData.eventType || !rawData.taskId || !rawData.userId) {
    logger.warn({ rawData }, "Invalid domain event");
    return;
  }

  const workflow = await workflowRepo.createWorkflow({
    taskId: rawData.taskId,
    eventType: rawData.eventType,
    message: rawData.message || rawData.eventType,
    createdBy: rawData.userId,
  });

  logger.info(
    { workflowId: workflow.id, eventType: workflow.event_type },
    "Workflow row created",
  );
}

export async function startKafka() {
  const consumer = await createConsumer(
    "workflow-service",
    "workflow-service-group",
  );

  void runConsumer(
    consumer,
    [TOPICS.MEDIA_EVENTS, TOPICS.TASK_EVENTS],
    async ({ message }) => {
      const value = message.value?.toString();
      if (!value) return;

      try {
        await handleDomainEvent(JSON.parse(value) as DomainEvent);
      } catch (error) {
        logger.error({ error }, "WorkFlow consumer failed");
      }
    },
  );
}

export async function listWorkflowsByTaskId(
  taskId: string,
  userId: string,
  role: string,
) {
  const task = await workflowRepo.findTaskOwner(taskId);
  if (!task) {
    throw new AppError(404, "Task not found");
  }
  if (role !== "ADMIN" && task.created_by !== userId) {
    throw new AppError(403, "Forbidden");
  }
  const rows = await workflowRepo.listWorkflowsByTaskId(taskId);
  return rows.map(convertToPublicWorkflow);
}
