import type { FC } from "hono/jsx";
import { DEVICE_TYPES, type DeviceTypeId } from "../lib/deviceTypes";

export const DeviceTypeSelect: FC<{
  name: string;
  value: DeviceTypeId;
  id?: string;
}> = ({ name, value, id = "deviceType" }) => (
  <div>
    <label for={id} class="mb-1 block text-sm font-medium text-slate-700">
      Device type
    </label>
    <select
      id={id}
      name={name}
      required
      class="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
    >
      {DEVICE_TYPES.map((d) => (
        <option value={d.id} selected={d.id === value}>
          {d.label}
        </option>
      ))}
    </select>
    <p class="mt-1 text-xs text-slate-500">
      Drives the OEM logos shown in the live-mode footer.
    </p>
  </div>
);
