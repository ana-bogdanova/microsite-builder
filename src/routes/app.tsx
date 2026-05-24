import { Hono } from "hono";
import { EditorForm, type EditorValues } from "../components/EditorForm";
import { Layout } from "../components/Layout";
import type { AppEnv } from "../env";
import { requireAuth } from "../middleware/requireAuth";

export const appRoutes = new Hono<AppEnv>();
appRoutes.use("*", requireAuth);

const EMPTY: EditorValues = { utilityName: "", brandColor: "", logoUrl: "" };

appRoutes.get("/", (c) =>
  c.html(
    <Layout title="Microsite Builder">
      <main class="px-6 py-12">
        <EditorForm values={EMPTY} />
      </main>
    </Layout>,
  ),
);
