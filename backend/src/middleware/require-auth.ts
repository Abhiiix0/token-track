import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/app-error.ts";

export const requireAuth: RequestHandler = (req, res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) throw new AppError(401, "Please log in");

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { clinicId: number };
    res.locals.clinicId = payload.clinicId;
  } catch {
    throw new AppError(401, "Session expired, please log in again");
  }
  next();
};
