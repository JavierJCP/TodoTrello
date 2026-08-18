import { config } from "dotenv";
import { cleanEnv, port, str } from "envalid";

config();

export const envs = cleanEnv(process.env, {
  PORT: port(),
  DATABASE_URL: str(),
  POSTGRES_USER: str(),
  POSTGRES_PASSWORD: str(),
  POSTGRES_DB: str(),
  JWT_SECRET: str(),
  SMTP_HOST: str(),
  SMTP_PORT: port(),
  SMTP_USER: str(),
  SMTP_PASS: str(),
  FRONTEND_URL: str(),
});
