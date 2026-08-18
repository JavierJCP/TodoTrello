import { z } from "zod";

const createListSchema = z.object({
  title: z.string().min(3).max(50),
});
export type CreateListSchema = z.infer<typeof createListSchema>;

export const validateCreateList = (data: CreateListSchema) => {
  return createListSchema.safeParse(data);
};
