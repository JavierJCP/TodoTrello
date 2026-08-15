import { bcryptAdapter } from "../../../config/bcrypt.js";
import { tokenAdapter } from "../../../config/token.js";
import { prisma } from "../../../data/init.js";
import type { LoginSchema } from "../../../domain/dtos/login.dto.js";
import type { RegisterSchema } from "../../../domain/dtos/register.dto.js";
import {
  UserEntity,
  type UserOptions,
} from "../../../domain/entities/user.entity.js";
import { CustomError } from "../../../domain/errors/custom.error.js";

export class AuthService {
  async registerUser(registerSchema: RegisterSchema) {
    const userExists = await prisma.user.findUnique({
      where: { email: registerSchema.email },
    });
    if (userExists) throw CustomError.badRequest("User already exists");
    const hashedPassword = bcryptAdapter.hash(registerSchema.password);
    const newUser = await prisma.user.create({
      data: { ...registerSchema, password: hashedPassword },
    });
    const { password, ...user } = UserEntity.create(newUser as UserOptions);
    return user;
  }
  async loginUser(loginSchema: LoginSchema) {
    const userExists = await prisma.user.findUnique({
      where: { email: loginSchema.email },
    });
    if (!userExists) throw CustomError.notFound("User not found");
    const isValidPassword = bcryptAdapter.compare(
      loginSchema.password,
      userExists.password,
    );
    if (!isValidPassword) throw CustomError.badRequest("Invalid password");

    const token = tokenAdapter.generate({
      id: userExists.id,
      email: userExists.email,
      role: userExists.role,
    });
    const { password, ...user } = UserEntity.create(userExists as UserOptions);
    return { token, user };
  }
  async deleteUser(email: string) {
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (!userExists) throw CustomError.notFound("User not found");
    await prisma.user.delete({ where: { email } });
  }
}
