import type { Request, Response } from "express";
import { db } from "../db.ts";
import { AppError } from "../errors/app-error.ts";
import type { TicketStatus } from "../generated/prisma/client.ts";
import { TRANSACTION_OPTIONS, lockClinic, parseId, today } from "../utils/queue.ts";

// which status a ticket may move to from its current one
const ALLOWED: Record<TicketStatus, TicketStatus[]> = {
  WAITING: ["SKIPPED", "REMOVED"],
  SERVING: ["DONE", "SKIPPED", "REMOVED"],
  SKIPPED: ["WAITING", "REMOVED"],
  DONE: [],
  REMOVED: [],
};

const FIELDS = {
  id: true,
  tokenNumber: true,
  patientName: true,
  phone: true,
  lookupCode: true,
  note: true,
  status: true,
} as const;

// today's queue by default; ?date=YYYY-MM-DD and ?status=DONE filter older tickets
export const listTickets = async (req: Request, res: Response) => {
  const { date, status } = req.query;

  let queueDate = today();
  if (date !== undefined) {
    queueDate = new Date(String(date));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || Number.isNaN(queueDate.getTime())) {
      throw new AppError(400, "Date must look like YYYY-MM-DD");
    }
  }

  const wanted = Object.keys(ALLOWED).find((s) => s === status) as TicketStatus | undefined;
  if (status !== undefined && !wanted) throw new AppError(400, "Unknown status");

  const tickets = await db.ticket.findMany({
    where: { clinicId: res.locals.clinicId, queueDate, ...(wanted && { status: wanted }) },
    orderBy: { position: "asc" },
    select: FIELDS,
  });
  res.json(tickets);
};

// finishes the current patient and starts the first one waiting
export const callNext = async (req: Request, res: Response) => {
  const clinicId: number = res.locals.clinicId;

  const ticket = await db.$transaction(async (tx) => {
    await lockClinic(tx, clinicId);
    const queueDate = today();

    const next = await tx.ticket.findFirst({
      where: { clinicId, queueDate, status: "WAITING" },
      orderBy: { position: "asc" },
    });
    if (!next) throw new AppError(409, "No patients are waiting");

    await tx.ticket.updateMany({
      where: { clinicId, queueDate, status: "SERVING" },
      data: { status: "DONE" },
    });
    return tx.ticket.update({ where: { id: next.id }, data: { status: "SERVING" }, select: FIELDS });
  }, TRANSACTION_OPTIONS);

  res.json(ticket);
};

export const updateTicket = async (req: Request, res: Response) => {
  const clinicId: number = res.locals.clinicId;
  const id = parseId(req.params.id, "Ticket not found");
  const status: unknown = req.body?.status;

  const ticket = await db.$transaction(async (tx) => {
    await lockClinic(tx, clinicId);
    const queueDate = today();

    // clinicId in the filter stops one clinic changing another's tickets
    const current = await tx.ticket.findFirst({ where: { id, clinicId, queueDate } });
    if (!current) throw new AppError(404, "Ticket not found");

    const next = ALLOWED[current.status].find((s) => s === status);
    if (!next) throw new AppError(409, "That change is not allowed for this ticket");

    // a returned patient goes to the back of the queue
    let position = current.position;
    if (next === "WAITING") {
      const last = await tx.ticket.aggregate({ where: { clinicId, queueDate }, _max: { position: true } });
      position = (last._max.position ?? 0) + 1;
    }

    return tx.ticket.update({ where: { id }, data: { status: next, position }, select: FIELDS });
  }, TRANSACTION_OPTIONS);

  res.json(ticket);
};

export const updateNote = async (req: Request, res: Response) => {
  const id = parseId(req.params.id, "Ticket not found");
  const note: unknown = req.body?.note;

  if (typeof note !== "string" || note.trim().length > 500) {
    throw new AppError(400, "Note must be text, up to 500 characters");
  }

  // clinicId in the filter stops one clinic writing on another's tickets
  const { count } = await db.ticket.updateMany({
    where: { id, clinicId: res.locals.clinicId },
    data: { note: note.trim() || null },
  });
  if (count === 0) throw new AppError(404, "Ticket not found");

  res.json({ id, note: note.trim() || null });
};
