import { randomInt } from "node:crypto";
import { AppError } from "../errors/app-error.ts";
import type { Prisma } from "../generated/prisma/client.ts";

export const MINUTES_PER_PATIENT = 5; // used for the wait estimate

const TIMEZONE = process.env.CLINIC_TIMEZONE ?? "Asia/Kolkata";

// today's date where the clinic is, so token numbers restart at local midnight
export const today = () =>
  new Date(new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(new Date()));

// no 0/O or 1/I, so the code is easy to read and type
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newLookupCode = () =>
  Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export const parseId = (value: unknown, notFound: string) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2_147_483_647) throw new AppError(404, notFound);
  return id;
};

// makes changes to one clinic's queue happen one at a time,
// so two patients can never get the same token
export const lockClinic = async (tx: Prisma.TransactionClient, clinicId: number) => {
  const rows = await tx.$queryRaw<{ id: number }[]>`
    SELECT id FROM "Clinic" WHERE id = ${clinicId} FOR UPDATE`;
  if (rows.length === 0) throw new AppError(404, "Clinic not found");
};

export const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 10_000 };
