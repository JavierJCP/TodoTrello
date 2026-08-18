import { z } from "zod";

const createCardSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});
export type CreateCardSchema = z.infer<typeof createCardSchema>;

export const validateCreateCard = (data: CreateCardSchema) => {
  return createCardSchema.safeParse(data);
};
