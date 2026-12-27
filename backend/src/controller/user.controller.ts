import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import { db } from "../db.ts";
import { AppError } from "../errors/app-error.ts";
import { Prisma } from "../generated/prisma/client.ts";
import { slugify, withSuffix } from "../utils/slug.ts";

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

  const cleanEmail = email.trim().toLowerCase();
  const base = slugify(name);

  // two clinics can share a name, so try again with a number if the slug is taken
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const user = await db.clinic.create({
        data: {
          name: name.trim(),
          slug: attempt === 0 ? base : withSuffix(base),
          email: cleanEmail,
          passwordHash,
        },
        select: { id: true, name: true, slug: true, email: true, createdAt: true }, // never return the hash
      });
      res.status(201).json(user);
      return;
    } catch (err) {
      // P2002 = unique constraint failed: either the email or the slug
      if (!(err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002")) throw err;
      if (await db.clinic.findUnique({ where: { email: cleanEmail }, select: { id: true } })) {
        throw new AppError(409, "Email is already registered");
      }
    }
  }
  throw new AppError(409, "Could not create a link for this name, please try again");
};
