import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { db } from "../db.ts";
import { AppError } from "../errors/app-error.ts";

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in .env");
const JWT_SECRET = process.env.JWT_SECRET;

// compared against when the email is unknown, so both failures take the same time
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await db.clinic.findUnique({ where: { email: email.trim().toLowerCase() } });
  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  // same message for both, so nobody can find out which emails exist
  if (!user || !passwordOk) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ clinicId: user.id }, JWT_SECRET, { expiresIn: "1d" });

  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
};

// the logged-in user; requireAuth has already set clinicId
export const me = async (req: Request, res: Response) => {
  const user = await db.clinic.findUnique({
    where: { id: res.locals.clinicId },
    select: { id: true, name: true, slug: true, email: true },
  });
  if (!user) throw new AppError(401, "Please log in");

  res.json(user);
};
