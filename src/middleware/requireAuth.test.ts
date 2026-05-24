import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { signSession } from "../auth";
import { SESSION_COOKIE } from "./requireAuth";

describe("requireAuth", () => {
  it("redirects unauthenticated GET / to /login", async () => {
    const res = await SELF.fetch("http://example.com/", { redirect: "manual" });
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe("/login");
  });

  it("redirects when the session cookie is invalid", async () => {
    const res = await SELF.fetch("http://example.com/", {
      redirect: "manual",
      headers: { Cookie: `${SESSION_COOKIE}=not-a-valid-token` },
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe("/login");
  });

  it("redirects when the session is signed with the wrong secret", async () => {
    const token = await signSession("a-different-secret");
    const res = await SELF.fetch("http://example.com/", {
      redirect: "manual",
      headers: { Cookie: `${SESSION_COOKIE}=${token}` },
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe("/login");
  });

  it("lets the request through when the cookie is valid", async () => {
    const token = await signSession(env.AUTH_SECRET);
    const res = await SELF.fetch("http://example.com/", {
      redirect: "manual",
      headers: { Cookie: `${SESSION_COOKIE}=${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toMatch(/text\/html/);
  });
});
