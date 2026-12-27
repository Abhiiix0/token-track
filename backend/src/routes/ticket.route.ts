import { Router } from "express";
import { getClinic, getTicket, joinQueue } from "../controller/ticket.controller.ts";

// public routes for patients
const route = Router();

route.get("/clinic", getClinic);
route.post("/clinics/:clinicId/tickets", joinQueue);
route.get("/tickets/:lookupCode", getTicket);

export default route;
