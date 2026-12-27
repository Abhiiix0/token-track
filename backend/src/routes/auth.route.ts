import { Router } from "express";
import { login, me } from "../controller/auth.controller.ts";
import { requireAuth } from "../middleware/require-auth.ts";

const route = Router();

route.post("/login", login);
route.get("/me", requireAuth, me);

export default route;
