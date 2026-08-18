import { z } from "zod";

const verifiEmailSchema = z.object({
  token: z.string().min(1),
});

export type VerifyEmailSchema = z.infer<typeof verifiEmailSchema>;

export const validateVerifyEmail = (data: VerifyEmailSchema) => {
  return verifiEmailSchema.safeParse(data);
};
