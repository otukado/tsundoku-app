import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

export function createDb(databaseUrl: string, signal?: AbortSignal) {
  return drizzle(neon(databaseUrl, { fetchOptions: { signal } }));
}
