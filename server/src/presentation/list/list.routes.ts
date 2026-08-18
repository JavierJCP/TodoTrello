import { Router } from "express";
import { ListController } from "./list.controller.js";
import { ListService } from "./service/list.service.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

export class ListRoutes {
  static get boardRoutes(): Router {
    const router = Router();
    const listController = new ListController(new ListService());
    router.use(authMiddleware);
    router.post("/:boardId/lists", listController.createListController);
    router.get("/:boardId/lists", listController.getListsController);
    return router;
  }
  static get itemRoutes(): Router {
    const router = Router();
    const listController = new ListController(new ListService());
    router.use(authMiddleware);
    router.patch("/:id", listController.updateListController);
    router.delete("/:id", listController.deleteListController);
    return router;
  }
}
