import { z } from "zod";

const updateBoardSchema = z.object({
  title: z.string().min(3).max(50).optional(),
  isPublic: z.boolean().optional(),
});
export type UpdateBoardSchema = z.infer<typeof updateBoardSchema>;

export const validateUpdateBoard = (data: UpdateBoardSchema) => {
  return updateBoardSchema.safeParse(data);
};