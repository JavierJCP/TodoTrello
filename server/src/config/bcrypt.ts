import { hashSync, genSaltSync, compareSync } from "bcryptjs";

export const bcryptAdapter = {
  hash: (password: string) => {
    return hashSync(password, genSaltSync(10));
  },
  compare: (password: string, hash: string) => {
    return compareSync(password, hash);
  },
};
