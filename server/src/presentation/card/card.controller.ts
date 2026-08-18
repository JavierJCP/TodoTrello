import type { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error.js";
import {
  validateCreateCard,
  type CreateCardSchema,
} from "../../domain/dtos/card/create-card.js";
import {
  validateUpdateCard,
  type UpdateCardSchema,
} from "../../domain/dtos/card/update-card.js";
import {
  validateMoveCard,
  type MoveCardSchema,
} from "../../domain/dtos/card/move-card.js";
import type { CardService } from "./service/card.service.js";

export class CardController {
  constructor(public readonly cardService: CardService) {}
  private handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  };
  public createCardController = (req: Request, res: Response) => {
    const result = validateCreateCard(req.body as CreateCardSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(
        result.error.issues.map((i) => i.message).join(", "),
      );
      return this.handleError(newError, res);
    }
    const userId = (req as any).user.id;
    const listId = req.params.listId as string;
    this.cardService
      .createCard(result.data as CreateCardSchema, listId, userId)
      .then((card) => res.status(201).json(card))
      .catch((error) => this.handleError(error, res));
  };
  public getCardsController = (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const listId = req.params.listId as string;
    this.cardService
      .getCardsByList(listId, userId)
      .then((cards) => res.status(200).json(cards))
      .catch((error) => this.handleError(error, res));
  };
  public updateCardController = (req: Request, res: Response) => {
    const result = validateUpdateCard(req.body as UpdateCardSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(
        result.error.issues.map((i) => i.message).join(", "),
      );
      return this.handleError(newError, res);
    }
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.cardService
      .updateCard(id, result.data as UpdateCardSchema, userId)
      .then((card) => res.status(200).json(card))
      .catch((error) => this.handleError(error, res));
  };
  public deleteCardController = (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.cardService
      .deleteCard(id, userId)
      .then(() => res.status(200).json({ message: "Card deleted" }))
      .catch((error) => this.handleError(error, res));
  };
  public moveCardController = (req: Request, res: Response) => {
    const result = validateMoveCard(req.body as MoveCardSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(
        result.error.issues.map((i) => i.message).join(", "),
      );
      return this.handleError(newError, res);
    }
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.cardService
      .moveCard(id, result.data.targetListId, userId)
      .then((card) => res.status(200).json(card))
      .catch((error) => this.handleError(error, res));
  };
}
