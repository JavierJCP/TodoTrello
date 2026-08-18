import { Router } from "express";
import { CardController } from "./card.controller.js";
import { CardService } from "./service/card.service.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

export class CardRoutes {
  static get listRoutes(): Router {
    const router = Router();
    const cardController = new CardController(new CardService());
    router.use(authMiddleware);
    router.post("/:listId/cards", cardController.createCardController);
    router.get("/:listId/cards", cardController.getCardsController);
    return router;
  }
  static get itemRoutes(): Router {
    const router = Router();
    const cardController = new CardController(new CardService());
    router.use(authMiddleware);
    router.patch("/:id", cardController.updateCardController);
    router.delete("/:id", cardController.deleteCardController);
    router.post("/:id/move", cardController.moveCardController);
    return router;
  }
}
