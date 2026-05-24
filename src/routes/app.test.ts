import { SELF, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { signSession } from "../auth";
import { SESSION_COOKIE } from "../middleware/requireAuth";
import { SWATCHES } from "../lib/swatches";

async function authedCookie(): Promise<string> {
  const token = await signSession(env.AUTH_SECRET);
  return `${SESSION_COOKIE}=${token}`;
}

async function seedConfig() {
  await env.CONFIG.put(
    "current-config",
    JSON.stringify({
      utilityName: "ConEd",
      brandColor: "#0066CC",
      deviceType: "smart-thermostat",
      logoKey: "logos/test.png",
    }),
  );
}

describe("GET /", () => {
  beforeEach(async () => {
    await env.CONFIG.delete("current-config");
  });

  describe("editor mode (default)", () => {
    it("renders the editor form and the mode toggle when authenticated", async () => {
      const res = await SELF.fetch("http://example.com/", {
        headers: { Cookie: await authedCookie() },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toMatch(/<form[\s\S]*action="\/api\/config"/);
      expect(html).toContain('data-mode-toggle="editor"');
      expect(html).toContain('href="/?mode=live"');
    });

    it("renders every curated swatch as a clickable button alongside the hex input", async () => {
      const res = await SELF.fetch("http://example.com/", {
        headers: { Cookie: await authedCookie() },
      });
      const html = await res.text();
      for (const swatch of SWATCHES) {
        expect(html).toContain(`data-swatch="${swatch.hex}"`);
      }
      // Hex input is still present and editable.
      expect(html).toMatch(/<input[^>]+id="brandColor"[^>]+type="text"/);
    });

    it("renders the framed preview below the form when a config is saved", async () => {
      await seedConfig();
      const res = await SELF.fetch("http://example.com/", {
        headers: { Cookie: await authedCookie() },
      });
      const html = await res.text();
      expect(html).toMatch(/<form[\s\S]*action="\/api\/config"/);
      expect(html).toContain("Live mode preview");
      expect(html).toContain('data-mode-toggle="editor"');
    });
  });

  describe("live mode (?mode=live)", () => {
    it("redirects to / when no config is saved", async () => {
      const res = await SELF.fetch("http://example.com/?mode=live", {
        headers: { Cookie: await authedCookie() },
        redirect: "manual",
      });
      expect(res.status).toBe(302);
      expect(res.headers.get("Location")).toBe("/");
    });

    it("hides all editor chrome and shows the back-to-editor toggle", async () => {
      await seedConfig();
      const res = await SELF.fetch("http://example.com/?mode=live", {
        headers: { Cookie: await authedCookie() },
      });
      expect(res.status).toBe(200);
      const html = await res.text();
      // No editor form, no swatch group, no "Live mode preview" label.
      expect(html).not.toMatch(/<form[\s\S]*action="\/api\/config"/);
      expect(html).not.toContain("data-color-swatches-for=");
      expect(html).not.toContain("Live mode preview");
      // Toggle is the only navigation affordance, pointing back to editor.
      expect(html).toContain('data-mode-toggle="live"');
      expect(html).toContain('href="/"');
      // The landing page itself still renders (utility name + CTA).
      expect(html).toContain("ConEd");
      expect(html).toContain("Enroll now");
    });
  });
});
