import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./service/auth.service.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

export class AuthRoutes {
  static get rotues(): Router {
    const router = Router();
    const authController = new AuthController(new AuthService());
    router.post("/register", authController.registerUserController);
    router.post("/login", authController.loginUserController);
    router.delete("/delete/:email", authController.deleteUserController);
    router.get("/me", authMiddleware, authController.getMeController);
    return router;
  }
}
