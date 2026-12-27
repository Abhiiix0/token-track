import type { Request, Response } from "express";
import { db } from "../db.ts";
import { AppError } from "../errors/app-error.ts";
import {
  MINUTES_PER_PATIENT,
  TRANSACTION_OPTIONS,
  lockClinic,
  newLookupCode,
  parseId,
  today,
} from "../utils/queue.ts";

// public: the join page finds the clinic from the slug in its link
export const getClinic = async (req: Request, res: Response) => {
  const clinic = await db.clinic.findUnique({
    where: { slug: String(req.params.slug).toLowerCase() },
    select: { id: true, name: true },
  });
  if (!clinic) throw new AppError(404, "Clinic not found");
  res.json(clinic);
};

// public: join the queue
export const joinQueue = async (req: Request, res: Response) => {
  const clinicId = parseId(req.params.clinicId, "Clinic not found");
  const { name, phone } = req.body ?? {};

  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
    throw new AppError(400, "Name is required (up to 80 characters)");
  }
  const digits = typeof phone === "string" ? phone.replace(/[\s()+-]/g, "") : "";
  if (!/^\d{7,15}$/.test(digits)) {
    throw new AppError(400, "A valid phone number is required");
  }

  const ticket = await db.$transaction(async (tx) => {
    await lockClinic(tx, clinicId);
    const queueDate = today();

    const last = await tx.ticket.aggregate({
      where: { clinicId, queueDate },
      _max: { tokenNumber: true, position: true },
    });

    return tx.ticket.create({
      data: {
        clinicId,
        queueDate,
        patientName: name.trim(),
        phone: digits,
        tokenNumber: (last._max.tokenNumber ?? 0) + 1,
        position: (last._max.position ?? 0) + 1,
        lookupCode: newLookupCode(),
      },
      select: { tokenNumber: true, lookupCode: true },
    });
  }, TRANSACTION_OPTIONS);

  res.status(201).json(ticket);
};

// public: a patient checks their turn (never returns the phone number)
export const getTicket = async (req: Request, res: Response) => {
  const lookupCode = String(req.params.lookupCode).toUpperCase();

  const ticket = await db.ticket.findUnique({
    where: { lookupCode },
    include: { clinic: { select: { id: true, name: true, slug: true } } },
  });
  if (!ticket) throw new AppError(404, "Ticket not found");

  const { clinicId, queueDate } = ticket;
  const expired = queueDate.getTime() !== today().getTime();

  const serving = await db.ticket.findFirst({
    where: { clinicId, queueDate, status: "SERVING" },
    select: { tokenNumber: true },
  });
  const peopleAhead =
    ticket.status === "WAITING"
      ? await db.ticket.count({
          where: { clinicId, queueDate, status: "WAITING", position: { lt: ticket.position } },
        })
      : 0;

  res.json({
    lookupCode,
    tokenNumber: ticket.tokenNumber,
    patientName: ticket.patientName,
    status: ticket.status,
    expired,
    clinic: ticket.clinic,
    nowServing: serving?.tokenNumber ?? null,
    peopleAhead,
    estimatedMinutes: (peopleAhead + (serving ? 1 : 0)) * MINUTES_PER_PATIENT,
  });
};
