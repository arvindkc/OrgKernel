import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/orgkernel";

export const pool = connectionString
  ? new Pool({
      connectionString
    })
  : null;

export const db = pool ? drizzle(pool) : null;
