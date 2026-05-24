import type { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import { verifySession } from "../auth";
import type { AppEnv } from "../env";

export const SESSION_COOKIE = "session";

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) return c.redirect("/login", 302);
  const session = await verifySession(token, c.env.AUTH_SECRET);
  if (!session) return c.redirect("/login", 302);
  await next();
};
