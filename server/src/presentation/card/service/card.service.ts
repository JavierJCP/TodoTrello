import { prisma } from "../../../data/init.js";
import type { CreateCardSchema } from "../../../domain/dtos/card/create-card.js";
import type { UpdateCardSchema } from "../../../domain/dtos/card/update-card.js";
import { CustomError } from "../../../domain/errors/custom.error.js";

export class CardService {
  async createCard(schema: CreateCardSchema, listId: string, userId: string) {
    const list = await prisma.list.findFirst({
      where: { id: listId, board: { ownerId: userId } },
    });
    if (!list) throw CustomError.notFound("List not found");
    const count = await prisma.card.count({ where: { listId } });
    return prisma.card.create({
      data: {
        title: schema.title,
        ...(schema.description !== undefined && {
          description: schema.description,
        }),
        listId,
        boardId: list.boardId,
        position: count + 1,
      },
    });
  }

  async getCardsByList(listId: string, userId: string) {
    const list = await prisma.list.findFirst({
      where: { id: listId, board: { ownerId: userId } },
    });
    if (!list) throw CustomError.notFound("List not found");
    return prisma.card.findMany({
      where: { listId },
      orderBy: { position: "asc" },
    });
  }

  async updateCard(id: string, schema: UpdateCardSchema, userId: string) {
    const card = await prisma.card.findFirst({
      where: { id, list: { board: { ownerId: userId } } },
    });
    if (!card) throw CustomError.notFound("Card not found");
    const data = {
      ...(schema.title !== undefined && { title: schema.title }),
      ...(schema.description !== undefined && {
        description: schema.description,
      }),
    };
    return prisma.card.update({ where: { id }, data });
  }

  async deleteCard(id: string, userId: string) {
    const card = await prisma.card.findFirst({
      where: { id, list: { board: { ownerId: userId } } },
    });
    if (!card) throw CustomError.notFound("Card not found");
    return prisma.card.delete({ where: { id } });
  }

  async moveCard(id: string, targetListId: string, userId: string) {
    const card = await prisma.card.findFirst({
      where: { id, list: { board: { ownerId: userId } } },
    });
    if (!card) throw CustomError.notFound("Card not found");
    const targetList = await prisma.list.findFirst({
      where: {
        id: targetListId,
        boardId: card.boardId,
        board: { ownerId: userId },
      },
    });
    if (!targetList) throw CustomError.notFound("Target list not found");
    const count = await prisma.card.count({ where: { listId: targetListId } });
    return prisma.card.update({
      where: { id },
      data: { listId: targetListId, position: count + 1 },
    });
  }
}
