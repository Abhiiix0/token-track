import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app-error.ts";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  // errors from express itself, such as malformed JSON
  if (err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ message: "Bad request" });
    return;
  }

  console.error(err); // full details stay on the server
  res.status(500).json({ message: "Something went wrong" });
};