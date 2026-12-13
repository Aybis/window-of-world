import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

function readLocalDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!existsSync(".env.local")) return undefined;
  const line = readFileSync(".env.local", "utf8")
    .split("\n")
    .find((entry) => entry.trim().startsWith("DATABASE_URL="));
  if (!line) return undefined;
  return line.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "");
}

export default defineConfig({
  out: "./drizzle",
  schema: "./db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: readLocalDatabaseUrl() ?? "postgresql://postgres:postgres@127.0.0.1:54322/window_of_world",
  },
});
