import { sql } from "drizzle-orm";
import { Hono } from "hono";
import { createDb } from "./db";

type Bindings = { DATABASE_URL: string };

const app = new Hono<{ Bindings: Bindings }>();

app.get("/api/v1/health", async (c) => {
  c.header("Cache-Control", "no-store");
  try {
    const db = createDb(c.env.DATABASE_URL, AbortSignal.timeout(5000));
    await db.execute(sql`select 1`);
    return c.json({ status: "ok" });
  } catch {
    return c.json({ status: "unavailable" }, 503);
  }
});

export default app;
