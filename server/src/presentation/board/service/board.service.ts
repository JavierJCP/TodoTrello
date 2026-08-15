import { prisma } from "../../../data/init.js";
import type { CreateBoardSchema } from "../../../domain/dtos/board/create-board.js";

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
}
