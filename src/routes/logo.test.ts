import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { signSession } from "../auth";
import { SESSION_COOKIE } from "../middleware/requireAuth";

const PNG_HEADER = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

async function authedCookie(): Promise<string> {
  const token = await signSession(env.AUTH_SECRET);
  return `${SESSION_COOKIE}=${token}`;
}

describe("GET /api/logo/:id", () => {
  it("redirects unauthenticated requests to /login", async () => {
    const res = await SELF.fetch(
      "http://example.com/api/logo/any-id",
      { redirect: "manual" },
    );
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe("/login");
  });

  it("streams an uploaded logo back unchanged", async () => {
    const id = "test-id-1234";
    await env.LOGOS.put(`logos/${id}`, PNG_HEADER, {
      httpMetadata: { contentType: "image/png" },
    });

    const res = await SELF.fetch(`http://example.com/api/logo/${id}`, {
      headers: { Cookie: await authedCookie() },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/png");

    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(bytes).toEqual(PNG_HEADER);
  });

  it("404s for an unknown id", async () => {
    const res = await SELF.fetch(
      "http://example.com/api/logo/does-not-exist",
      { headers: { Cookie: await authedCookie() } },
    );
    expect(res.status).toBe(404);
  });
});
