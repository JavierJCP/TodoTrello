import nodemailer from "nodemailer";
import { envs } from "./envs.js";

const transporter = nodemailer.createTransport({
  host: envs.SMTP_HOST,
  port: envs.SMTP_PORT,
  secure: true,
  auth: {
    user: envs.SMTP_USER,
    pass: envs.SMTP_PASS,
  },
});

export const mailerAdapter = {
  sendVerificationEmail: (email: string, name: string, token: string) => {
    const link = `${envs.FRONTEND_URL}/verify-email?token=${token}`;
    return transporter.sendMail({
      from: `"Trello App" <${envs.SMTP_USER}>`,
      to: email,
      subject: "Please verify your email",
      html: `
        <h1>Hi ${name}</h1>
        <p>Click <a href="${link}">here</a> to verify your email</p>
      `,
    });
  },
};
