import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// POSTGRES_URL (DATABASE_URL as a fallback). Unset: the app serves the built-in preview catalog.
const connectionString = (
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  ""
).trim();

export const db = connectionString
  ? drizzle(postgres(connectionString, { max: 5, prepare: false }), { schema })
  : null;
