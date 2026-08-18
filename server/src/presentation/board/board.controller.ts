import type { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error.js";
import {
  validateCreateBoard,
  type CreateBoardSchema,
} from "../../domain/dtos/board/create-board.js";
import {
  validateUpdateBoard,
  type UpdateBoardSchema,
} from "../../domain/dtos/board/update-board.js";
import type { BoardService } from "./service/board.service.js";

export class BoardController {
  constructor(public readonly boardService: BoardService) {}
  private handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  };
  public createBoardController = (req: Request, res: Response) => {
    const result = validateCreateBoard(req.body as CreateBoardSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(
        result.error.issues.map((i) => i.message).join(", "),
      );
      return this.handleError(newError, res);
    }
    const userId = (req as any).user.id;
    this.boardService
      .createBoard(result.data as CreateBoardSchema, userId)
      .then((board) => res.status(201).json(board))
      .catch((error) => this.handleError(error, res));
  };
  public getBoardsController = (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    this.boardService
      .getBoards(userId)
      .then((boards) => res.status(200).json(boards))
      .catch((error) => this.handleError(error, res));
  };
  public getBoardByIdController = (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.boardService
      .getBoardById(id, userId)
      .then((board) => res.status(200).json(board))
      .catch((error) => this.handleError(error, res));
  };
  public updateBoardController = (req: Request, res: Response) => {
    const result = validateUpdateBoard(req.body as UpdateBoardSchema);
    if (!result.success) {
      const newError = CustomError.badRequest(
        result.error.issues.map((i) => i.message).join(", "),
      );
      return this.handleError(newError, res);
    }
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.boardService
      .updateBoard(id, result.data as UpdateBoardSchema, userId)
      .then((board) => res.status(200).json(board))
      .catch((error) => this.handleError(error, res));
  };
  public deleteBoardController = (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    this.boardService
      .deleteBoard(id, userId)
      .then(() => res.status(200).json({ message: "Board deleted" }))
      .catch((error) => this.handleError(error, res));
  };
}
