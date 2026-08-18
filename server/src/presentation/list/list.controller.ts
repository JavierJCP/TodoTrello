import type { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error.js";
import {
  validateCreateList,
  type CreateListSchema,
} from "../../domain/dtos/list/create-list.js";
import {
  validateUpdateList,
  type UpdateListSchema,
} from "../../domain/dtos/list/update-list.js";
import type { ListService } from "./service/list.service.js";

export class ListController {
  constructor(public readonly listService: ListService) {}
  private handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  };
  public createListController = (req: Request, res: Response) => {
    const result = validateCreateList(req.body as CreateListSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(
        result.error.issues.map((i) => i.message).join(", "),
      );
      return this.handleError(newError, res);
    }
    const userId = (req as any).user.id;
    const boardId = req.params.boardId as string;
    this.listService
      .createList(result.data as CreateListSchema, boardId, userId)
      .then((list) => res.status(201).json(list))
      .catch((error) => this.handleError(error, res));
  };
  public getListsController = (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const boardId = req.params.boardId as string;
    this.listService
      .getListsByBoard(boardId, userId)
      .then((lists) => res.status(200).json(lists))
      .catch((error) => this.handleError(error, res));
  };
  public updateListController = (req: Request, res: Response) => {
    const result = validateUpdateList(req.body as UpdateListSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(
        result.error.issues.map((i) => i.message).join(", "),
      );
      return this.handleError(newError, res);
    }
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.listService
      .updateList(id, result.data as UpdateListSchema, userId)
      .then((list) => res.status(200).json(list))
      .catch((error) => this.handleError(error, res));
  };
  public deleteListController = (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.listService
      .deleteList(id, userId)
      .then(() => res.status(200).json({ message: "List deleted" }))
      .catch((error) => this.handleError(error, res));
  };
}
