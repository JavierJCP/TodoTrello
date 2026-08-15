import { CustomError } from "../errors/custom.error.js";

interface BoardOptions {
  id: string;
  title: string;
  isPublic: boolean;
  ownerId: string;
  createdAt: Date;
}

export class BoardEntity {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly isPublic: boolean,
    public readonly ownerId: string,
    public readonly createdAt: Date,
  ) {}

  static create(board: BoardOptions): BoardEntity {
    const { id, title, isPublic, ownerId, createdAt } = board;
    if (!id) throw CustomError.badRequest("Id is required");
    if (!title) throw CustomError.badRequest("Title is required");
    if (!isPublic) throw CustomError.badRequest("IsPublic is required");
    if (!ownerId) throw CustomError.badRequest("OwnerId is required");
    if (!createdAt) throw CustomError.badRequest("CreatedAt is required");
    return new BoardEntity(id, title, isPublic, ownerId, createdAt);
  }
}
