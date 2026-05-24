import type { FC } from "hono/jsx";
import { SWATCHES } from "../lib/swatches";

export const ColorPicker: FC<{ name: string; value: string; id?: string }> = ({
  name,
  value,
  id = "brandColor",
}) => {
  const current = /^#[0-9A-Fa-f]{6}$/.test(value) ? value.toUpperCase() : "";
  const preview = current || "#0F172A";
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
          style={`background-color: ${preview}`}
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

      <fieldset class="mt-3">
        <legend class="sr-only">Preset brand colors</legend>
        <ul
          class="flex flex-wrap gap-2"
          data-color-swatches-for={id}
        >
          {SWATCHES.map((swatch) => {
            const selected = swatch.hex === current;
            return (
              <li>
                <button
                  type="button"
                  data-swatch={swatch.hex}
                  aria-label={`${swatch.name} (${swatch.hex})`}
                  aria-pressed={selected ? "true" : "false"}
                  title={`${swatch.name} · ${swatch.hex}`}
                  style={`background-color: ${swatch.hex}`}
                  class={`h-8 w-8 rounded-lg border shadow-sm transition focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 hover:shadow-md ${
                    selected
                      ? "border-slate-900 ring-2 ring-slate-900 ring-offset-2"
                      : "border-slate-200"
                  }`}
                />
              </li>
            );
          })}
        </ul>
      </fieldset>

      <p class="mt-2 text-xs text-slate-500">
        Click a swatch or paste a 6-digit hex (e.g. <code>#1E3A8A</code>).
      </p>

      {/* Tiny inline handler: clicking a swatch fills the hex input and
          updates aria-pressed across the group. Server-rendered app — no
          framework runtime, so this is the simplest correct thing. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
(function(){
  var group=document.querySelector('[data-color-swatches-for="${id}"]');
  if(!group)return;
  var input=document.getElementById(${JSON.stringify(id)});
  if(!input)return;
  group.addEventListener('click',function(e){
    var btn=e.target.closest('button[data-swatch]');
    if(!btn)return;
    var hex=btn.getAttribute('data-swatch');
    input.value=hex;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    group.querySelectorAll('button[data-swatch]').forEach(function(b){
      b.setAttribute('aria-pressed', b===btn ? 'true' : 'false');
    });
  });
})();
`,
        }}
      />
    </div>
  );
};
