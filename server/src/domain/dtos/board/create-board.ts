import { z } from "zod";

const createBoardSchema = z.object({
  title: z.string().min(3).max(50),
  isPublic: z.boolean().optional(),
});
export type CreateBoardSchema = z.infer<typeof createBoardSchema>;

export const validateCreateBoard = (data: CreateBoardSchema) => {
  return createBoardSchema.safeParse(data);
};
