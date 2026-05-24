import { Hono } from "hono";
import { EditorForm, type EditorValues } from "../components/EditorForm";
import { LandingPagePreview } from "../components/LandingPagePreview";
import { Layout } from "../components/Layout";
import type { AppEnv } from "../env";
import { requireAuth } from "../middleware/requireAuth";

export const renderRoutes = new Hono<AppEnv>();
renderRoutes.use("*", requireAuth);

const HEX = /^#?([0-9A-Fa-f]{6})$/;

function normalizeHex(input: string): string {
  const m = input.match(HEX);
  return m ? `#${m[1]!.toUpperCase()}` : "#0F172A";
}

renderRoutes.post("/render", async (c) => {
  const form = await c.req.formData();
  const values: EditorValues = {
    utilityName: String(form.get("utilityName") ?? "").trim(),
    brandColor: normalizeHex(String(form.get("brandColor") ?? "").trim()),
    logoUrl: String(form.get("logoUrl") ?? "").trim(),
  };

  return c.html(
    <Layout
      title={`${values.utilityName || "Untitled"} — Microsite Builder`}
    >
      <main class="space-y-12 px-6 py-12">
        <EditorForm values={values} />
        <div class="mx-auto w-full max-w-5xl">
          <LandingPagePreview
            utilityName={values.utilityName}
            brandColor={values.brandColor}
            logoUrl={values.logoUrl}
          />
        </div>
      </main>
    </Layout>,
  );
});
