import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(5, "title must be greater than 5 characters"),
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .min(5, "Title must be at least 5 characters long")
      .optional(),
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  })
  .refine((data) => data.title !== undefined || data.status !== undefined, {
    message: "At least one field (title or status) must be provided for update",
  });

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
