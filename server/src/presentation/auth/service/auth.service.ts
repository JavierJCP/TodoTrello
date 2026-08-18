import { randomBytes } from "node:crypto";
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
import { mailerAdapter } from "../../../config/mailer.js";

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
    const token = randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { id: newUser.id },
      data: {
        verificationToken: token,
        verificationExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await mailerAdapter.sendVerificationEmail(
      registerSchema.email,
      registerSchema.name,
      token,
    );

    return { message: "Revisa tu email para verificar tu cuenta" };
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

  async verifyEmail(token: string) {
    const user = await prisma.user.findUnique({
      where: { verificationToken: token },
    });
    if (!user) throw CustomError.badRequest("Invalid token");
    if (user.verificationExpiresAt && user.verificationExpiresAt < new Date())
      throw CustomError.badRequest("Token expired");
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationToken: null,
        verificationExpiresAt: null,
      },
    });
  }

  async deleteUser(email: string) {
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (!userExists) throw CustomError.notFound("User not found");
    await prisma.user.delete({ where: { email } });
  }
}
