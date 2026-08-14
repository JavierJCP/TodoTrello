import { Router } from "express";
import { AuthRoutes } from "./auth/auth.routes.js";

export class AppRoutes {
  static get rotues(): Router {
    const router = Router();
    router.use("/users", AuthRoutes.rotues);
    return router;
  }
}
