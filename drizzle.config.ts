import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Runtime reads DATABASE_URL (src/db/index.ts); drizzle-kit must read the same value,
// so a generate/push can never silently target a different database than the app.
const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error(
    "DATABASE_URL is not set. drizzle-kit needs a real database to generate or push schema. " +
      "Copy .env.example to .env and point it at your Postgres instance.",
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./migrations",
  dbCredentials: { url },
});
