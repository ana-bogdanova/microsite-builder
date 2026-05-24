import { Hono } from "hono";
import { setCookie } from "hono/cookie";
import { constantTimeEqual, signSession } from "../auth";
import { Layout } from "../components/Layout";
import { PasswordGate } from "../components/PasswordGate";
import type { AppEnv } from "../env";
import { SESSION_COOKIE } from "../middleware/requireAuth";

export const loginRoutes = new Hono<AppEnv>();

loginRoutes.get("/login", (c) => {
  const showError = c.req.query("error") === "1";
  return c.html(
    <Layout title="Sign in — Microsite Builder">
      <PasswordGate error={showError ? "Incorrect password." : undefined} />
    </Layout>,
  );
});

loginRoutes.post("/login", async (c) => {
  const form = await c.req.formData();
  const submitted = String(form.get("password") ?? "");
  const expected = c.env.SHARED_PASSWORD;

  if (!constantTimeEqual(submitted, expected)) {
    c.status(401);
    return c.html(
      <Layout title="Sign in — Microsite Builder">
        <PasswordGate error="Incorrect password." />
      </Layout>,
    );
  }

  const token = await signSession(c.env.AUTH_SECRET);
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return c.redirect("/", 303);
});
