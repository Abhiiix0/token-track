import { Router } from "express";
import { callNext, listTickets, updateNote, updateTicket } from "../controller/admin.controller.ts";
import { requireAuth } from "../middleware/require-auth.ts";

const route = Router();
route.use(requireAuth); // every route below needs a valid token

route.get("/tickets", listTickets);
route.post("/queue/next", callNext);
route.patch("/tickets/:id", updateTicket);
route.patch("/tickets/:id/note", updateNote);

export default route;
