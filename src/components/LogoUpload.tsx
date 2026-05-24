import type { FC } from "hono/jsx";
import {
  ALLOWED_LOGO_TYPES,
  MAX_LOGO_BYTES,
} from "../storage/logos";

export const LogoUpload: FC<{
  name: string;
  id?: string;
  existingLogoKey?: string;
}> = ({ name, id = "logo", existingLogoKey }) => {
  const accept = ALLOWED_LOGO_TYPES.join(",");
  const maxKb = Math.round(MAX_LOGO_BYTES / 1024);

  return (
    <div>
      <label for={id} class="mb-1 block text-sm font-medium text-slate-700">
        Logo
      </label>
      {existingLogoKey ? (
        <div class="mb-3 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <img
            src={logoUrlFor(existingLogoKey)}
            alt="Currently saved logo"
            class="block h-12 w-auto rounded border border-slate-200 bg-white object-contain p-1"
            style="max-width: 96px;"
          />
          <p class="text-xs text-slate-500">
            Currently saved. Pick a new file to replace it, or leave empty to
            keep this one.
          </p>
        </div>
      ) : null}
      <input
        id={id}
        name={name}
        type="file"
        accept={accept}
        required={!existingLogoKey}
        class="block w-full text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
      />
      <p class="mt-1 text-xs text-slate-500">
        SVG, PNG, or JPEG. Up to {maxKb} KB.
      </p>
    </div>
  );
};

export function logoUrlFor(logoKey: string): string {
  const id = logoKey.replace(/^logos\//, "");
  return `/api/logo/${id}`;
}
