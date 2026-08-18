import { prisma } from "../../../data/init.js";
import type { CreateBoardSchema } from "../../../domain/dtos/board/create-board.js";
import type { UpdateBoardSchema } from "../../../domain/dtos/board/update-board.js";
import { CustomError } from "../../../domain/errors/custom.error.js";

export class BoardService {
  async createBoard(schema: CreateBoardSchema, userId: string) {
    const board = await prisma.board.create({
      data: {
        title: schema.title,
        isPublic: schema.isPublic || false,
        ownerId: userId,
      },
    });
    return board;
  }
  async getBoards(userId: string) {
    const boards = await prisma.board.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    });
    return boards;
  }
  async getBoardById(id: string, userId: string) {
    const board = await prisma.board.findFirst({
      where: { id, ownerId: userId },
      include: {
        lists: {
          orderBy: { position: "asc" },
          include: { cards: { orderBy: { position: "asc" } } },
        },
      },
    });
    if (!board) throw CustomError.notFound("Board not found");
    return board;
  }
  async updateBoard(id: string, schema: UpdateBoardSchema, userId: string) {
    const board = await prisma.board.findFirst({
      where: { id, ownerId: userId },
    });
    if (!board) throw CustomError.notFound("Board not found");
    const data = {
      ...(schema.title !== undefined && { title: schema.title }),
      ...(schema.isPublic !== undefined && { isPublic: schema.isPublic }),
    };
    return prisma.board.update({ where: { id }, data });
  }
  async deleteBoard(id: string, userId: string) {
    const board = await prisma.board.findFirst({
      where: { id, ownerId: userId },
    });
    if (!board) throw CustomError.notFound("Board not found");
    return prisma.board.delete({ where: { id } });
  }
}
