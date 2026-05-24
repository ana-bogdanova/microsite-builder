import { Hono } from "hono";
import { EditorForm, type EditorValues } from "../components/EditorForm";
import { LandingPagePreview } from "../components/LandingPagePreview";
import { Layout } from "../components/Layout";
import type { AppEnv } from "../env";
import { requireAuth } from "../middleware/requireAuth";
import { getConfig } from "../storage/config";

export const appRoutes = new Hono<AppEnv>();
appRoutes.use("*", requireAuth);

const EMPTY: EditorValues = { utilityName: "", brandColor: "", logoUrl: "" };

appRoutes.get("/", async (c) => {
  const saved = await getConfig(c.env);
  const values: EditorValues = saved ?? EMPTY;
  return c.html(
    <Layout
      title={
        saved
          ? `${saved.utilityName} — Microsite Builder`
          : "Microsite Builder"
      }
    >
      <main class="space-y-12 px-6 py-12">
        <EditorForm values={values} />
        {saved ? (
          <div class="mx-auto w-full max-w-5xl">
            <LandingPagePreview
              utilityName={saved.utilityName}
              brandColor={saved.brandColor}
              logoUrl={saved.logoUrl}
            />
          </div>
        ) : null}
      </main>
    </Layout>,
  );
});
