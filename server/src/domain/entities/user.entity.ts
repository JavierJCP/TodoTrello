import type { User } from "../../generated/prisma/client.js";
import { CustomError } from "../errors/custom.error.js";

export enum Role {
  USER = "user",
  ADMIN = "admin",
}

export interface UserOptions {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  role: Role;
}

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly password: string,
    public readonly createdAt: Date,
    public readonly role: Role,
  ) {}
  static create(user: UserOptions): UserEntity {
    const { id, name, email, password, createdAt, role } = user;
    if (!id) throw CustomError.badRequest("Id is required");
    if (!name) throw CustomError.badRequest("Name is required");
    if (!email) throw CustomError.badRequest("Email is required");
    if (!password) throw CustomError.badRequest("Password is required");
    if (!createdAt) throw CustomError.badRequest("CreatedAt is required");
    if (!role) throw CustomError.badRequest("Role is required");
    return new UserEntity(id, name, email, password, createdAt, role);
  }
}
