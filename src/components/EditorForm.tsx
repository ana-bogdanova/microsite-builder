import type { FC } from "hono/jsx";
import { DEFAULT_DEVICE_TYPE, type DeviceTypeId } from "../lib/deviceTypes";
import { ColorPicker } from "./ColorPicker";
import { DeviceTypeSelect } from "./DeviceTypeSelect";
import { LogoUpload } from "./LogoUpload";

export type EditorValues = {
  utilityName: string;
  brandColor: string;
  deviceType: DeviceTypeId;
  logoKey: string;
};

export const EMPTY_EDITOR_VALUES: EditorValues = {
  utilityName: "",
  brandColor: "",
  deviceType: DEFAULT_DEVICE_TYPE,
  logoKey: "",
};

export const EditorForm: FC<{ values: EditorValues }> = ({ values }) => (
  <section class="mx-auto w-full max-w-xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
    <header class="mb-6">
      <h1 class="text-2xl font-semibold text-slate-900">Build a demo page</h1>
      <p class="mt-1 text-sm text-slate-500">
        Four fields. Save to render the live mode page below.
      </p>
    </header>
    <form
      method="post"
      action="/api/config"
      enctype="multipart/form-data"
      class="space-y-5"
    >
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
      <LogoUpload name="logo" existingLogoKey={values.logoKey || undefined} />
      <DeviceTypeSelect name="deviceType" value={values.deviceType} />
      <button
        type="submit"
        class="inline-flex w-full items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-amber-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 sm:w-auto"
      >
        Save & view live mode
      </button>
    </form>
  </section>
);
