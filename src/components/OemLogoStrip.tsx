import type { FC } from "hono/jsx";
import { getDeviceType, type DeviceTypeId } from "../lib/deviceTypes";

// Text-pill placeholders. Replace with real licensed PNG/SVG assets
// dropped into dist/client/oem-logos/ when sales provides them; the
// disclosure line in LandingPagePreview is the legal cover either way.
export const OemLogoStrip: FC<{ deviceType: DeviceTypeId }> = ({
  deviceType,
}) => {
  const { oemLogos, label } = getDeviceType(deviceType);
  return (
    <ul
      aria-label={`Supported ${label} brands`}
      class="flex flex-wrap items-center justify-center gap-3"
    >
      {oemLogos.map((name) => (
        <li class="inline-flex items-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm">
          {name}
        </li>
      ))}
    </ul>
  );
};
