import { Hono } from "hono";

const app = new Hono();

app.get("/api/v1/health", (c) => {
  c.header("Cache-Control", "no-store");
  return c.json({ status: "ok" });
});

export default app;
