import { z } from "zod";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6).max(10),
});
export type LoginSchema = z.infer<typeof loginSchema>;

export const validateLogin = (data: LoginSchema) => {
  return loginSchema.safeParse(data);
};
