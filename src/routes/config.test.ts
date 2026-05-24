import { SELF, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { signSession } from "../auth";
import { SESSION_COOKIE } from "../middleware/requireAuth";
import { MAX_LOGO_BYTES } from "../storage/logos";

const PNG_HEADER = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

async function authedCookie(): Promise<string> {
  const token = await signSession(env.AUTH_SECRET);
  return `${SESSION_COOKIE}=${token}`;
}

function buildForm(opts: {
  utilityName?: string;
  brandColor?: string;
  deviceType?: string;
  logo?: File | null;
}): FormData {
  const form = new FormData();
  form.append("utilityName", opts.utilityName ?? "ConEd");
  form.append("brandColor", opts.brandColor ?? "0066cc");
  form.append("deviceType", opts.deviceType ?? "smart-thermostat");
  if (opts.logo !== null) {
    form.append(
      "logo",
      opts.logo ??
        new File([PNG_HEADER], "logo.png", { type: "image/png" }),
    );
  }
  return form;
}

describe("/api/config", () => {
  beforeEach(async () => {
    await env.CONFIG.delete("current-config");
  });

  describe("auth gating", () => {
    it("redirects unauthenticated GET to /login", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        redirect: "manual",
      });
      expect(res.status).toBe(302);
      expect(res.headers.get("Location")).toBe("/login");
    });

    it("redirects unauthenticated POST to /login", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        body: buildForm({}),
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
  });

  describe("POST /api/config — success", () => {
    it("uploads the logo, writes config, and redirects to /", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({}),
        redirect: "manual",
      });
      expect(res.status).toBe(303);
      expect(res.headers.get("Location")).toBe("/");

      const saved = (await env.CONFIG.get("current-config", "json")) as {
        utilityName: string;
        brandColor: string;
        deviceType: string;
        logoKey: string;
      };
      expect(saved.utilityName).toBe("ConEd");
      expect(saved.brandColor).toBe("#0066CC");
      expect(saved.deviceType).toBe("smart-thermostat");
      expect(saved.logoKey).toMatch(/^logos\//);

      const obj = await env.LOGOS.get(saved.logoKey);
      expect(obj).not.toBeNull();
      const bytes = new Uint8Array(await obj!.arrayBuffer());
      expect(bytes).toEqual(PNG_HEADER);
      expect(obj!.httpMetadata?.contentType).toBe("image/png");
    });

    it("reuses the existing logoKey when no new file is uploaded on a re-save", async () => {
      await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({}),
        redirect: "manual",
      });
      const before = (await env.CONFIG.get("current-config", "json")) as {
        logoKey: string;
      };

      // Re-submit without a file (empty File simulates an unchosen native input)
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({
          utilityName: "PG&E",
          logo: new File([], "", { type: "application/octet-stream" }),
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(303);

      const after = (await env.CONFIG.get("current-config", "json")) as {
        utilityName: string;
        logoKey: string;
      };
      expect(after.utilityName).toBe("PG&E");
      expect(after.logoKey).toBe(before.logoKey);
    });
  });

  describe("POST /api/config — validation", () => {
    it("400s when utilityName is missing", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({ utilityName: "" }),
        redirect: "manual",
      });
      expect(res.status).toBe(400);
      expect(await env.CONFIG.get("current-config")).toBeNull();
    });

    it("400s when brandColor is not a 6-digit hex", async () => {
      for (const bad of ["nothex", "#12345", "#GGGGGG", "red", ""]) {
        const res = await SELF.fetch("http://example.com/api/config", {
          method: "POST",
          headers: { Cookie: await authedCookie() },
          body: buildForm({ brandColor: bad }),
          redirect: "manual",
        });
        expect(res.status, `bad value: ${JSON.stringify(bad)}`).toBe(400);
        expect(await env.CONFIG.get("current-config")).toBeNull();
      }
    });

    it("400s when deviceType is not in the allowlist", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({ deviceType: "smart-toaster" }),
        redirect: "manual",
      });
      expect(res.status).toBe(400);
    });

    it("400s when logo is missing and no prior config exists", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({
          logo: new File([], "", { type: "application/octet-stream" }),
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(400);
    });

    it("400s when logo MIME is not in the allowlist", async () => {
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({
          logo: new File(["not an image"], "logo.gif", { type: "image/gif" }),
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(400);
    });

    it("400s when logo is larger than the size cap", async () => {
      const big = new Uint8Array(MAX_LOGO_BYTES + 1);
      const res = await SELF.fetch("http://example.com/api/config", {
        method: "POST",
        headers: { Cookie: await authedCookie() },
        body: buildForm({
          logo: new File([big], "huge.png", { type: "image/png" }),
        }),
        redirect: "manual",
      });
      expect(res.status).toBe(400);
    });
  });
});
