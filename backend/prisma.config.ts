import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// .env exists only on your machine; in Docker the variables come from the server
if (existsSync(".env")) process.loadEnvFile();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DB ?? "" },
});
