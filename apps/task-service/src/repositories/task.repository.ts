import { getPool } from "shared";
import { Task } from "../types/types";

export async function createTask(input: {
  title: string;
  createdBy: string;
}): Promise<Task> {
  const result = await getPool().query<Task>(
    `
        INSERT INTO tasks  ( title,created_by)
        VALUES ($1,$2)
        RETURNING id,title,status,created_by,created_at, updated_at
        `,
    [input.title, input.createdBy],
  );

  return result.rows[0];
}

export async function listTasks(input: {
  userId: string;
  role: string;
}): Promise<Task[]> {
  if (input.role === "ADMIN") {
    const result = await getPool().query<Task>(
      `
        SELECT id, title, status, created_by,created_at,updated_at
        FROM tasks
        ORDER BY Created_at DESC
        `,
    );
    return result.rows;
  }
  const result = await getPool().query<Task>(
    `
        SELECT id, title, status, created_by,created_at,updated_at
        FROM tasks
        WHERE created_by = $1
        ORDER BY Created_at DESC
        `,
    [input.userId],
  );

  return result.rows;
}

export async function findSingleTasksById(id: string): Promise<Task | null> {
  const result = await getPool().query<Task>(
    `
    SELECT id, title,status,created_by,created_at,updated_at
    FROM tasks
    WHERE id= $1
    `,
    [id],
  );

  return result.rows[0] ?? null;
}

export async function deleteSingleTaskById(id: string): Promise<boolean> {
  const result = await getPool().query(
    `
        DELETE FROM tasks 
        WHERE id=$1::uuid
        `,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function updateTask(input: {
  id: string;
  title?: string;
  status?: string;
}): Promise<Task> {
  const result = await getPool().query<Task>(
    `
    UPDATE tasks
    SET 
        title = COALESCE($1, title),
        status = COALESCE($2, status),
        updated_at = NOW()
    WHERE id = $3::uuid 
    RETURNING *;
    `,
    [
      input.title ?? null, // $1: Fallback to null if undefined so COALESCE ignores it
      input.status ?? null, // $2: Fallback to null if undefined so COALESCE ignores it
      input.id, // $3
    ],
  );

  if (!result.rows || result.rows.length === 0) {
    console.error(`Repository Error: No task found matching ID ${input.id}`);
    throw new Error("Task updating failed: Target row not found.");
  }
  return result.rows[0];
}
