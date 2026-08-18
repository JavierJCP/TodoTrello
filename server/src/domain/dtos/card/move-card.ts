import { z } from "zod";

const moveCardSchema = z.object({
  targetListId: z.string().uuid(),
});
export type MoveCardSchema = z.infer<typeof moveCardSchema>;

export const validateMoveCard = (data: MoveCardSchema) => {
  return moveCardSchema.safeParse(data);
};
