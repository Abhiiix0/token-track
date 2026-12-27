import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import { db } from "../db.ts";
import { AppError } from "../errors/app-error.ts";
import { Prisma } from "../generated/prisma/client.ts";

export const createUser = async (req: Request, res: Response) => {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    throw new AppError(400, "Name is required");
  }
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    throw new AppError(400, "A valid email is required");
  }
  // bcrypt only reads the first 72 bytes
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new AppError(400, "Password must be 8 to 72 characters");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await db.clinic.create({
      data: { name: name.trim(), email: email.trim().toLowerCase(), passwordHash },
      select: { id: true, name: true, email: true, createdAt: true }, // never return the hash
    });
    res.status(201).json(user);
  } catch (err) {
    // P2002 = unique constraint failed
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new AppError(409, "Email is already registered");
    }
    throw err;
  }
};
