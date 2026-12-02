import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

export const hasDatabase = Boolean(databaseUrl);

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool = databaseUrl
  ? (globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    }))
  : null;

if (pool && process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

/** Thrown when a code path reaches the database while running without one. */
export class DatabaseUnavailableError extends Error {
  constructor() {
    super(
      "DATABASE_URL is not set, so this code path has no database. Guard it with " +
        "`hasDatabase` and provide an in-memory branch in src/lib/data.ts.",
    );
    this.name = "DatabaseUnavailableError";
  }
}

const database = pool ? drizzle(pool) : null;

/**
 * The Drizzle handle, or a thrown `DatabaseUnavailableError`.
 *
 * This used to be exported as `db` with a cast — `(pool ? drizzle(pool) : null) as
 * ReturnType<typeof drizzle>` — which told TypeScript a null was a live connection. Any
 * missed `hasDatabase` guard then became an undebuggable runtime null dereference instead of
 * a type error. Calling this makes the dependency explicit and fails with a named error that
 * says what to do about it.
 */
export function requireDb(): NodePgDatabase {
  if (!database) throw new DatabaseUnavailableError();
  return database;
}
