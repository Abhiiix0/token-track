import cors from "cors";
import Express from "express";
import route from "./src/routes/user.route.ts"
import authRoute from "./src/routes/auth.route.ts";
import ticketRoute from "./src/routes/ticket.route.ts";
import adminRoute from "./src/routes/admin.route.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { connectDb } from "./src/db.ts";
const app = Express()
const PORT = 8010
// frontend addresses allowed to call the API, comma separated.
// Not needed locally, where the Angular proxy makes it the same origin
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(",") ?? false }))
app.use(Express.json())

app.get('/', (req, res) => {
  res.json({ ok: true });
});
app.use("/api", route)
app.use("/api/auth", authRoute)
app.use("/api/admin", adminRoute)
app.use("/api", ticketRoute)

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use(errorHandler); // after all routes

await connectDb() // stops here if the database is unreachable

app.listen(PORT, () => {
    console.log("server running on port", PORT)
})