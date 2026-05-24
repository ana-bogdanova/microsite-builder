import type { FC } from "hono/jsx";
import type { DeviceTypeId } from "../lib/deviceTypes";
import { pickTextColor } from "../lib/luminance";
import { OemLogoStrip } from "./OemLogoStrip";

export type LandingProps = {
  utilityName: string;
  brandColor: string;
  logoUrl: string;
  deviceType: DeviceTypeId;
  // When true (the default) the preview is wrapped in editor chrome — a
  // bordered card and a "Live mode preview" label band. Pass false when
  // rendering the page in actual live mode so it occupies the full viewport
  // without builder-UI dressing.
  framed?: boolean;
};

export const LandingPagePreview: FC<LandingProps> = ({
  utilityName,
  brandColor,
  logoUrl,
  deviceType,
  framed = true,
}) => {
  const onBrand = pickTextColor(brandColor);
  const heroText = onBrand === "light" ? "text-white" : "text-slate-900";
  const heroSub = onBrand === "light" ? "text-white/80" : "text-slate-900/70";
  const ctaText = heroText;

  return (
    <section
      aria-label={framed ? "Live mode preview" : `${utilityName} landing page`}
      class={
        framed
          ? "overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
          : "bg-white"
      }
    >
      {framed ? (
        <p class="bg-slate-100 px-4 py-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Live mode preview
        </p>
      ) : null}

      <div
        style={`background-color: ${brandColor}`}
        class={`px-6 py-16 text-center sm:py-24 ${heroText}`}
      >
        <div class="mx-auto mb-8 inline-flex items-center justify-center rounded-lg bg-white px-6 py-4 shadow-sm">
          <img
            src={logoUrl}
            alt={`${utilityName} logo`}
            class="block"
            style="max-width: 320px; max-height: 120px; object-fit: contain;"
          />
        </div>
        <h2 class={`text-3xl font-semibold sm:text-5xl ${heroText}`}>
          Save energy. Earn rewards.
        </h2>
        <p class={`mx-auto mt-4 max-w-xl text-lg sm:text-xl ${heroSub}`}>
          A smarter way to power your home.
        </p>
      </div>

      <div class="bg-slate-50 px-6 py-12 sm:py-16">
        <h3 class="text-center text-2xl font-semibold text-slate-900">
          How it works
        </h3>
        <div class="mx-auto mt-8 grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <article class="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h4 class="font-semibold text-slate-900">1. Enroll your device</h4>
            <p class="mt-2 text-sm text-slate-600">
              Connect your smart device in minutes — no installer needed.
            </p>
          </article>
          <article class="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h4 class="font-semibold text-slate-900">
              2. Let it adjust automatically
            </h4>
            <p class="mt-2 text-sm text-slate-600">
              Small, opt-out adjustments during peak hours keep the grid
              balanced.
            </p>
          </article>
          <article class="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h4 class="font-semibold text-slate-900">3. Earn rewards</h4>
            <p class="mt-2 text-sm text-slate-600">
              Get bill credits or seasonal payouts for every event you
              participate in.
            </p>
          </article>
        </div>
      </div>

      <div class="bg-white px-6 py-12 text-center sm:py-16">
        <p class="text-base text-slate-700">
          Join thousands of{" "}
          <span class="font-semibold">{utilityName}</span> customers saving
          energy and earning rewards.
        </p>
        <a
          href="#"
          style={`background-color: ${brandColor}`}
          class={`mt-6 inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-semibold shadow-sm transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${ctaText}`}
        >
          Enroll now
        </a>
      </div>

      <footer class="bg-slate-100 px-6 py-8">
        <OemLogoStrip deviceType={deviceType} />
        <p class="mt-4 text-center text-xs text-slate-500">
          Resideo, Google Nest, and Tesla are trademarks of their respective
          owners. This page is for demonstration purposes only.
        </p>
      </footer>
    </section>
  );
};
