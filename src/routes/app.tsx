import { Hono } from "hono";
import {
  EditorForm,
  EMPTY_EDITOR_VALUES,
  type EditorValues,
} from "../components/EditorForm";
import { LandingPagePreview } from "../components/LandingPagePreview";
import { Layout } from "../components/Layout";
import { logoUrlFor } from "../components/LogoUpload";
import { ModeToggle } from "../components/ModeToggle";
import type { AppEnv } from "../env";
import { requireAuth } from "../middleware/requireAuth";
import { getConfig } from "../storage/config";

export const appRoutes = new Hono<AppEnv>();
appRoutes.use("*", requireAuth);

appRoutes.get("/", async (c) => {
  const saved = await getConfig(c.env);
  const isLive = c.req.query("mode") === "live";

  // Live mode requires a saved config. Without one there is nothing to
  // render, so send the rep back to the editor instead of a blank page.
  if (isLive && !saved) {
    return c.redirect("/", 302);
  }

  const title = saved
    ? `${saved.utilityName} — Microsite Builder`
    : "Microsite Builder";

  if (isLive && saved) {
    return c.html(
      <Layout title={title}>
        <ModeToggle mode="live" />
        <main class="bg-white">
          <LandingPagePreview
            utilityName={saved.utilityName}
            brandColor={saved.brandColor}
            logoUrl={logoUrlFor(saved.logoKey)}
            deviceType={saved.deviceType}
            framed={false}
          />
        </main>
      </Layout>,
    );
  }

  const values: EditorValues = saved ?? EMPTY_EDITOR_VALUES;
  return c.html(
    <Layout title={title}>
      <ModeToggle mode="editor" />
      <main class="space-y-12 px-6 py-12">
        <EditorForm values={values} />
        {saved ? (
          <div class="mx-auto w-full max-w-5xl">
            <LandingPagePreview
              utilityName={saved.utilityName}
              brandColor={saved.brandColor}
              logoUrl={logoUrlFor(saved.logoKey)}
              deviceType={saved.deviceType}
            />
          </div>
        ) : null}
      </main>
    </Layout>,
  );
});
