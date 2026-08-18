import { z } from "zod";

const updateListSchema = z.object({
  title: z.string().min(3).max(50).optional(),
  position: z.number().int().nonnegative().optional(),
});
export type UpdateListSchema = z.infer<typeof updateListSchema>;

export const validateUpdateList = (data: UpdateListSchema) => {
  return updateListSchema.safeParse(data);
};
