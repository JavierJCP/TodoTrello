import { prisma } from "../../../data/init.js";
import type { CreateListSchema } from "../../../domain/dtos/list/create-list.js";
import type { UpdateListSchema } from "../../../domain/dtos/list/update-list.js";
import { CustomError } from "../../../domain/errors/custom.error.js";

export class ListService {
  async createList(schema: CreateListSchema, boardId: string, userId: string) {
    const board = await prisma.board.findFirst({
      where: { id: boardId, ownerId: userId },
    });
    if (!board) throw CustomError.notFound("Board not found");
    const count = await prisma.list.count({ where: { boardId } });
    return prisma.list.create({
      data: { title: schema.title, boardId, position: count + 1 },
    });
  }

  async getListsByBoard(boardId: string, userId: string) {
    const board = await prisma.board.findFirst({
      where: { id: boardId, ownerId: userId },
    });
    if (!board) throw CustomError.notFound("Board not found");
    return prisma.list.findMany({
      where: { boardId },
      orderBy: { position: "asc" },
      include: { cards: { orderBy: { position: "asc" } } },
    });
  }

  async updateList(id: string, schema: UpdateListSchema, userId: string) {
    const list = await prisma.list.findFirst({
      where: { id, board: { ownerId: userId } },
    });
    if (!list) throw CustomError.notFound("List not found");
    const data = {
      ...(schema.title !== undefined && { title: schema.title }),
      ...(schema.position !== undefined && { position: schema.position }),
    };
    return prisma.list.update({ where: { id }, data });
  }

  async deleteList(id: string, userId: string) {
    const list = await prisma.list.findFirst({
      where: { id, board: { ownerId: userId } },
    });
    if (!list) throw CustomError.notFound("List not found");
    return prisma.list.delete({ where: { id } });
  }
}
