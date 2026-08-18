import { Router } from "express";
import { AuthRoutes } from "./auth/auth.routes.js";
import { BoardRoutes } from "./board/board.routes.js";
import { ListRoutes } from "./list/list.routes.js";
import { CardRoutes } from "./card/card.routes.js";

export class AppRoutes {
  static get rotues(): Router {
    const router = Router();
    router.use("/users", AuthRoutes.rotues);
    router.use("/boards", BoardRoutes.routes);
    router.use("/boards", ListRoutes.boardRoutes);
    router.use("/lists", ListRoutes.itemRoutes);
    router.use("/lists", CardRoutes.listRoutes);
    router.use("/cards", CardRoutes.itemRoutes);
    return router;
  }
}
