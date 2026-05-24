import { Hono } from "hono";
import type { AppEnv } from "../env";
import { requireAuth } from "../middleware/requireAuth";
import { getLogo } from "../storage/logos";

export const logoRoutes = new Hono<AppEnv>();
logoRoutes.use("*", requireAuth);

logoRoutes.get("/api/logo/:id", async (c) => {
  const id = c.req.param("id");
  const obj = await getLogo(c.env, `logos/${id}`);
  if (!obj) return c.notFound();
  return new Response(obj.body, {
    headers: {
      "Content-Type":
        obj.httpMetadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "private, max-age=60",
    },
  });
});
