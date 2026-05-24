import { Hono } from "hono";
import type { AppEnv } from "../env";
import { isDeviceTypeId } from "../lib/deviceTypes";
import { requireAuth } from "../middleware/requireAuth";
import { getConfig, putConfig } from "../storage/config";
import {
  ALLOWED_LOGO_TYPES,
  MAX_LOGO_BYTES,
  isAllowedLogoType,
  newLogoKey,
  putLogo,
} from "../storage/logos";

export const configRoutes = new Hono<AppEnv>();
configRoutes.use("*", requireAuth);

const HEX = /^#?([0-9A-Fa-f]{6})$/;

function parseHex(input: string): string | null {
  const m = input.match(HEX);
  return m ? `#${m[1]!.toUpperCase()}` : null;
}

configRoutes.get("/api/config", async (c) => {
  const config = await getConfig(c.env);
  return c.json(config);
});

configRoutes.post("/api/config", async (c) => {
  const form = await c.req.formData();
  const utilityName = String(form.get("utilityName") ?? "").trim();
  const brandColor = parseHex(String(form.get("brandColor") ?? "").trim());
  const deviceType = String(form.get("deviceType") ?? "").trim();
  const logo = form.get("logo");

  if (!utilityName) {
    return c.json({ error: "utilityName is required" }, 400);
  }
  if (!brandColor) {
    return c.json(
      { error: "brandColor must be a 6-digit hex (e.g. #1E3A8A)" },
      400,
    );
  }
  if (!isDeviceTypeId(deviceType)) {
    return c.json({ error: "deviceType is not in the allowlist" }, 400);
  }

  let logoKey: string;
  if (logo instanceof File && logo.size > 0) {
    if (logo.size > MAX_LOGO_BYTES) {
      return c.json(
        { error: `Logo must be ${MAX_LOGO_BYTES} bytes or smaller.` },
        400,
      );
    }
    if (!isAllowedLogoType(logo.type)) {
      return c.json(
        {
          error: `Logo must be one of: ${ALLOWED_LOGO_TYPES.join(", ")}.`,
        },
        400,
      );
    }
    logoKey = newLogoKey();
    await putLogo(c.env, logoKey, logo.stream(), logo.type);
  } else {
    const existing = await getConfig(c.env);
    if (!existing) {
      return c.json({ error: "logo is required" }, 400);
    }
    logoKey = existing.logoKey;
  }

  await putConfig(c.env, { utilityName, brandColor, deviceType, logoKey });
  return c.redirect("/", 303);
});
