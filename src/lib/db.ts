import { Pool, type QueryResult, type QueryResultRow } from "pg";
import { getRequiredEnv } from "@/lib/env";

declare global {
  var __fit4uPgPool: Pool | undefined;
}

/**
 * Returns a singleton PostgreSQL connection pool (works with Neon and any Postgres DB).
 * Cached on globalThis in dev so Next.js hot reloads don't exhaust connections.
 */
export function getPool(): Pool {
  if (typeof window !== "undefined") {
    throw new Error("getPool() must only be called on the server.");
  }

  if (!globalThis.__fit4uPgPool) {
    globalThis.__fit4uPgPool = new Pool({
      connectionString: getRequiredEnv("DATABASE_URL"),
      ssl: process.env.DATABASE_URL?.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30_000,
    });
  }

  return globalThis.__fit4uPgPool;
}

/**
 * Convenience helper for parameterized queries ($1, $2, ...).
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}
