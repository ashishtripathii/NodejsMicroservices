import { getPool } from "shared";
import { User, UserRole } from "../types/auth.types";

export async function findUserByEmail(email: string): Promise<User | null> {
  const result = await getPool().query<User>(
    `
    SELECT id ,name,email,password_hash,role,created_at
     FROM users
      where email = $1
    `,
    [email],
  );

  return result.rows[0] ?? null;
}

export async function createUser(input: {
  name: string;
  email: string;
  password_hash: string;
  role?: UserRole;
}): Promise<User> {
  const result = await getPool().query<User>(
    `INSERT INTO users (name,email,password_hash,role)
    VALUES ($1,$2,$3,$4)
    RETURNING id,name,email,role,password_hash,created_at
    `,
    [input.name, input.email, input.password_hash, input.role ?? "USER"],
  );

  return result.rows[0];
}

export async function findUserById(userId: string) {
  const result = await getPool().query<User>(
    `
        SELECT id ,name,email,password_hash,role,created_at 
        FROM users
        where id=$1
        `,
    [userId],
  );
  return result.rows[0] ?? null;
}
