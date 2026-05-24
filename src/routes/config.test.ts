import { SELF, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { signSession } from "../auth";
import { SESSION_COOKIE } from "../middleware/requireAuth";

async function authedCookie(): Promise<string> {
  const token = await signSession(env.AUTH_SECRET);
  return `${SESSION_COOKIE}=${token}`;
}

function form(fields: Record<string, string>): URLSearchParams {
  return new URLSearchParams(fields);
}

describe("/api/config", () => {
  beforeEach(async () => {
    await env.CONFIG.delete("current-config");
  });

  describe("auth gating", () => {
    it("redirects unauthenticated GET /api/config to /login", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        redirect: "manual",
      });
      expect(res.status).toBe(302);
      expect(res.headers.get("Location")).toBe("/login");
    });

    it("redirects unauthenticated POST /api/config to /login", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form({
          utilityName: "ConEd",
          brandColor: "#0066CC",
          logoUrl: "https://example.com/coned.svg",
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(302);
      expect(res.headers.get("Location")).toBe("/login");
    });
  });

  describe("GET /api/config", () => {
    it("returns null when nothing is saved", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        headers: { Cookie: await authedCookie() },
      });
      expect(res.status).toBe(200);
      expect(await res.json()).toBeNull();
    });

    it("returns the saved config", async () => {
      await env.CONFIG.put(
        "current-config",
        JSON.stringify({
          utilityName: "ConEd",
          brandColor: "#0066CC",
          logoUrl: "https://example.com/coned.svg",
        }),
      );
      const res = await SELF.fetch("http://example.com/api/config", {
        headers: { Cookie: await authedCookie() },
      });
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({
        utilityName: "ConEd",
        brandColor: "#0066CC",
        logoUrl: "https://example.com/coned.svg",
      });
    });
  });

  describe("POST /api/config", () => {
    it("persists the config and redirects to /", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Cookie: await authedCookie(),
        },
        body: form({
          utilityName: "ConEd",
          brandColor: "0066cc",
          logoUrl: "https://example.com/coned.svg",
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(303);
      expect(res.headers.get("Location")).toBe("/");

      const saved = await env.CONFIG.get("current-config", "json");
      expect(saved).toEqual({
        utilityName: "ConEd",
        brandColor: "#0066CC",
        logoUrl: "https://example.com/coned.svg",
      });
    });

    it("400s when utilityName is missing", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Cookie: await authedCookie(),
        },
        body: form({
          utilityName: "",
          brandColor: "#0066CC",
          logoUrl: "https://example.com/coned.svg",
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(400);
      expect(await env.CONFIG.get("current-config")).toBeNull();
    });

    it("400s when logoUrl is missing", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Cookie: await authedCookie(),
        },
        body: form({
          utilityName: "ConEd",
          brandColor: "#0066CC",
          logoUrl: "",
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(400);
    });
  });

  describe("GET / pre-fills from KV", () => {
    it("renders the saved config in the editor and shows the preview", async () => {
      await env.CONFIG.put(
        "current-config",
        JSON.stringify({
          utilityName: "ConEd",
          brandColor: "#0066CC",
          logoUrl: "https://example.com/coned.svg",
        }),
      );
      const res = await SELF.fetch("http://example.com/", {
        headers: { Cookie: await authedCookie() },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain('value="ConEd"');
      expect(html).toContain("#0066CC");
      expect(html).toContain("https://example.com/coned.svg");
    });

    it("shows an empty editor when nothing is saved", async () => {
      const res = await SELF.fetch("http://example.com/", {
        headers: { Cookie: await authedCookie() },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain('name="utilityName"');
      expect(html).toContain('value=""');
    });
  });
});
