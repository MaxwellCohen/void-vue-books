import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// POSTGRES_URL (DATABASE_URL as a fallback). Unset: the app serves the built-in preview catalog.
// Neon's HTTP driver opens no socket, so it works on Cloudflare Workers, where a TCP pool
// cannot be shared between requests.
const connectionString = (
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  ""
).trim();

export const db = connectionString ? drizzle(neon(connectionString), { schema }) : null;
