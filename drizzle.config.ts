import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./api/_schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
