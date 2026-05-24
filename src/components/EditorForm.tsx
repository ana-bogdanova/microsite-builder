import type { FC } from "hono/jsx";
import { ColorPicker } from "./ColorPicker";

export type EditorValues = {
  utilityName: string;
  brandColor: string;
  logoUrl: string;
};

export const EditorForm: FC<{ values: EditorValues }> = ({ values }) => (
  <section class="mx-auto w-full max-w-xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
    <header class="mb-6">
      <h1 class="text-2xl font-semibold text-slate-900">Build a demo page</h1>
      <p class="mt-1 text-sm text-slate-500">
        Three fields. Save to render the live mode page below.
      </p>
    </header>
    <form method="post" action="/api/config" class="space-y-5">
      <div>
        <label
          for="utilityName"
          class="mb-1 block text-sm font-medium text-slate-700"
        >
          Utility name
        </label>
        <input
          id="utilityName"
          name="utilityName"
          type="text"
          required
          value={values.utilityName}
          placeholder="ConEd"
          autocomplete="off"
          class="block w-full rounded-lg border border-slate-200 px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        />
      </div>
      <ColorPicker name="brandColor" value={values.brandColor} />
      <div>
        <label
          for="logoUrl"
          class="mb-1 block text-sm font-medium text-slate-700"
        >
          Logo URL
        </label>
        <input
          id="logoUrl"
          name="logoUrl"
          type="url"
          required
          value={values.logoUrl}
          placeholder="https://example.com/logo.svg"
          autocomplete="off"
          class="block w-full rounded-lg border border-slate-200 px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        />
        <p class="mt-1 text-xs text-slate-500">
          File upload arrives in Phase 2; paste a URL for now.
        </p>
      </div>
      <button
        type="submit"
        class="inline-flex w-full items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-amber-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 sm:w-auto"
      >
        Save & view live mode
      </button>
    </form>
  </section>
);
