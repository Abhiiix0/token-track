import { Router } from "express";
import { createUser } from "../controller/user.controller.ts";
const route = Router()

route.post("/user", createUser)

export default route