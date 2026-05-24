import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { verifySession } from "../auth";
import { SESSION_COOKIE } from "../middleware/requireAuth";

function form(fields: Record<string, string>): URLSearchParams {
  return new URLSearchParams(fields);
}

function extractSessionCookie(setCookie: string | null): string | null {
  if (!setCookie) return null;
  const m = setCookie.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  return m ? m[1]! : null;
}

describe("GET /login", () => {
  it("renders the password form", async () => {
    const res = await SELF.fetch("http://example.com/login");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toMatch(/text\/html/);
    const html = await res.text();
    expect(html).toContain('name="password"');
    expect(html).toContain('action="/login"');
  });

  it("shows the error message when ?error=1", async () => {
    const res = await SELF.fetch("http://example.com/login?error=1");
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Incorrect password.");
  });
});

describe("POST /login", () => {
  it("sets a signed session cookie on the correct password and redirects to /", async () => {
    const res = await SELF.fetch("http://example.com/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form({ password: env.SHARED_PASSWORD }),
      redirect: "manual",
    });

    expect(res.status).toBe(303);
    expect(res.headers.get("Location")).toBe("/");

    const setCookie = res.headers.get("Set-Cookie");
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/Secure/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
    expect(setCookie).toMatch(/Path=\//);

    const token = extractSessionCookie(setCookie);
    expect(token).not.toBeNull();
    const session = await verifySession(token!, env.AUTH_SECRET);
    expect(session).not.toBeNull();
  });

  it("returns 401 on the wrong password", async () => {
    const res = await SELF.fetch("http://example.com/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form({ password: "definitely-wrong" }),
      redirect: "manual",
    });
    expect(res.status).toBe(401);
    expect(res.headers.get("Set-Cookie")).toBeNull();
    expect(await res.text()).toContain("Incorrect password.");
  });

  it("returns 401 on an empty password", async () => {
    const res = await SELF.fetch("http://example.com/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form({ password: "" }),
      redirect: "manual",
    });
    expect(res.status).toBe(401);
    expect(res.headers.get("Set-Cookie")).toBeNull();
  });
});
