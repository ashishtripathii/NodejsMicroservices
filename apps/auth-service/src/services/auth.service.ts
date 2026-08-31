import { LoginInput, RegisterInput } from "../schemas/auth.schema";
import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../repositories/user.repository";
import { AppError } from "shared";
import bcryptjs from "bcryptjs";
import { convertToPublicUser } from "../utils/auth.utils";
import { signToken } from "shared";

export async function register(input: RegisterInput) {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email already exists");
  }
  const passwordHash = await bcryptjs.hash(input.password, 10);
  const user = await createUser({
    name: input.name,
    email: input.email,
    password_hash: passwordHash,
    role: "USER",
  });
  return convertToPublicUser(user);
}

export async function login(input: LoginInput) {
  const user = await findUserByEmail(input.email);
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }
  const isValid = await bcryptjs.compare(input.password, user.password_hash);
  if (!isValid) {
    throw new AppError(401, "Invalid email or password");
  }
  const token = await signToken({ userId: user.id, role: user.role });
  return {
    token,
    user: convertToPublicUser(user),
  };
}

export async function getMe(userId: string) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError(401, "User not found");
  }
  return convertToPublicUser(user);
}
