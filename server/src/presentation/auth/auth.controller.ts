import type { Request, Response } from "express";
import {
  validateRegister,
  type RegisterSchema,
} from "../../domain/dtos/register.dto.js";
import { CustomError } from "../../domain/errors/custom.error.js";
import type { AuthService } from "./service/auth.service.js";
import {
  validateLogin,
  type LoginSchema,
} from "../../domain/dtos/login.dto.js";
import {
  validateVerifyEmail,
  type VerifyEmailSchema,
} from "../../domain/dtos/verify-email.dto.js";

export class AuthController {
  constructor(public readonly authService: AuthService) {}
  private handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  };
  public registerUserController = (req: Request, res: Response) => {
    const result = validateRegister(req.body as RegisterSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(JSON.parse(result.error.message));
      return this.handleError(newError, res);
    }
    this.authService
      .registerUser(result.data as RegisterSchema)
      .then((user) => res.status(201).json(user))
      .catch((error) => this.handleError(error, res));
  };
  public loginUserController = (req: Request, res: Response) => {
    const result = validateLogin(req.body as LoginSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(JSON.parse(result.error.message));
      return this.handleError(newError, res);
    }
    this.authService
      .loginUser(result.data as LoginSchema)
      .then((user) => res.status(200).json(user))
      .catch((error) => this.handleError(error, res));
  };
  public deleteUserController = (req: Request, res: Response) => {
    const { email } = req.params as { email: string };
    this.authService
      .deleteUser(email)
      .then(() => res.status(200).json({ message: "User deleted" }))
      .catch((error) => this.handleError(error, res));
  };
  public getMeController = (req: Request, res: Response) => {
    const user = (req as any).user;
    return res.status(200).json({ user });
  };

  public verifyEmailController = (req: Request, res: Response) => {
    const result = validateVerifyEmail(req.body as VerifyEmailSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(JSON.parse(result.error.message));
      return this.handleError(newError, res);
    }
    this.authService
      .verifyEmail(result.data.token)
      .then(() =>
        res.status(200).json({ message: "Email verified successfully" }),
      )
      .catch((error) => this.handleError(error, res));
  };
}
