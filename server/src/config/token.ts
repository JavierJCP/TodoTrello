import jwt from "jsonwebtoken";
import { envs } from "./envs.js";

export const tokenAdapter = {
  generate: (payload: object) => {
    return jwt.sign(payload, envs.JWT_SECRET, { expiresIn: "2h" });
  },
  verify: (token: string) => {
    return jwt.verify(token, envs.JWT_SECRET);
  },
};
