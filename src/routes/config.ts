import { Hono } from "hono";
import type { AppEnv } from "../env";
import { requireAuth } from "../middleware/requireAuth";
import { getConfig, putConfig } from "../storage/config";

export const configRoutes = new Hono<AppEnv>();
configRoutes.use("*", requireAuth);

const HEX = /^#?([0-9A-Fa-f]{6})$/;

function normalizeHex(input: string): string {
  const m = input.match(HEX);
  return m ? `#${m[1]!.toUpperCase()}` : "#0F172A";
}

configRoutes.get("/api/config", async (c) => {
  const config = await getConfig(c.env);
  return c.json(config);
});

configRoutes.post("/api/config", async (c) => {
  const form = await c.req.formData();
  const utilityName = String(form.get("utilityName") ?? "").trim();
  const brandColor = normalizeHex(String(form.get("brandColor") ?? "").trim());
  const logoUrl = String(form.get("logoUrl") ?? "").trim();

  if (!utilityName || !logoUrl) {
    return c.json({ error: "utilityName and logoUrl are required" }, 400);
  }

  await putConfig(c.env, { utilityName, brandColor, logoUrl });
  return c.redirect("/", 303);
});
