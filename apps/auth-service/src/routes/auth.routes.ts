import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { validateBody } from "shared";
import { loginSchema, registerSchema } from "../schemas/auth.schema";
const authRouter = Router();

authRouter.post(
  "/register",
  validateBody(registerSchema),
  authController.register,
);

authRouter.post("/login", validateBody(loginSchema), authController.login);
authRouter.get("/myProfile", authController.getMe);


export default authRouter;
