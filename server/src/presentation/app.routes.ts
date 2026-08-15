import { Router } from "express";
import { AuthRoutes } from "./auth/auth.routes.js";
import { BoardRoutes } from "./board/board.routes.js";

export class AppRoutes {
  static get rotues(): Router {
    const router = Router();
    router.use("/users", AuthRoutes.rotues);
    router.use("/boards", BoardRoutes.routes);
    return router;
  }
}
