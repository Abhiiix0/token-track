import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.ts";

if (!process.env.DB) throw new Error("DB is missing in .env");

const adapter = new PrismaPg({ connectionString: process.env.DB, connectionTimeoutMillis: 5000 });
export const db = new PrismaClient({ adapter });

export const connectDb = async () => {
  await db.$queryRaw`SELECT 1`;
  console.log("db is connected");
};
