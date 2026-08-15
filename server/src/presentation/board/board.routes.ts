import { Router } from "express";
import { BoardController } from "./board.controller.js";
import { BoardService } from "./service/board.service.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

export class BoardRoutes {
  static get routes(): Router {
    const router = Router();
    const boardController = new BoardController(new BoardService());
    router.use(authMiddleware);
    router.post("/", boardController.createBoardController);
    router.get("/", boardController.getBoardsController);
    return router;
  }
}
