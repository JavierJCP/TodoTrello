import { z } from "zod";

const updateCardSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
});
export type UpdateCardSchema = z.infer<typeof updateCardSchema>;

export const validateUpdateCard = (data: UpdateCardSchema) => {
  return updateCardSchema.safeParse(data);
};
