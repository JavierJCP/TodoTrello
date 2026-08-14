import { z } from "zod";
import { Role } from "../entities/user.entity.js";

const registerSchema = z.object({
  name: z.string().min(3).max(50),
  email: z.email(),
  password: z.string().min(6).max(10),
  role: z.literal(Role.USER).default(Role.USER),
});
export type RegisterSchema = z.infer<typeof registerSchema>;

export const validateRegister = (data: RegisterSchema) => {
  return registerSchema.safeParse(data);
};
