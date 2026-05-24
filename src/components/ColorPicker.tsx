import type { FC } from "hono/jsx";

export const ColorPicker: FC<{ name: string; value: string; id?: string }> = ({
  name,
  value,
  id = "brandColor",
}) => {
  const swatch = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#0F172A";
  return (
    <div>
      <label
        for={id}
        class="mb-1 block text-sm font-medium text-slate-700"
      >
        Brand color
      </label>
      <div class="flex items-center gap-3">
        <div
          class="h-10 w-10 shrink-0 rounded-lg border border-slate-200 shadow-sm"
          style={`background-color: ${swatch}`}
          aria-hidden="true"
        />
        <input
          id={id}
          type="text"
          name={name}
          value={value}
          required
          pattern="^#?[0-9A-Fa-f]{6}$"
          placeholder="#1E3A8A"
          autocomplete="off"
          spellcheck={false}
          class="block w-full rounded-lg border border-slate-200 px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        />
      </div>
      <p class="mt-1 text-xs text-slate-500">
        Paste a 6-digit hex (e.g. <code>#1E3A8A</code>). Preset swatches arrive
        in Phase 3.
      </p>
    </div>
  );
};
