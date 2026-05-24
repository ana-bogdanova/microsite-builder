// Starting list per BUILDPLAN Phase 2 ("e.g. smart-thermostat, ev-charger,
// smart-water-heater"). Final list is TBD with sales (PRD §5); the OEM
// rosters per type are placeholders until real licensed assets land in
// public/oem-logos/. The trademark disclosure in LandingPagePreview is
// always-on regardless of which roster is shown (DESIGN §7).

export type DeviceTypeId =
  | "smart-thermostat"
  | "ev-charger"
  | "smart-water-heater";

export type DeviceType = {
  id: DeviceTypeId;
  label: string;
  oemLogos: readonly string[];
};

export const DEVICE_TYPES: readonly DeviceType[] = [
  {
    id: "smart-thermostat",
    label: "Smart thermostat",
    oemLogos: ["Google Nest", "Ecobee", "Resideo"],
  },
  {
    id: "ev-charger",
    label: "EV charger",
    oemLogos: ["Tesla", "ChargePoint", "Wallbox"],
  },
  {
    id: "smart-water-heater",
    label: "Smart water heater",
    oemLogos: ["Rheem", "A. O. Smith", "Bradford White"],
  },
];

const BY_ID: Record<string, DeviceType> = Object.fromEntries(
  DEVICE_TYPES.map((d) => [d.id, d]),
);

export function isDeviceTypeId(value: string): value is DeviceTypeId {
  return value in BY_ID;
}

export function getDeviceType(id: DeviceTypeId): DeviceType {
  return BY_ID[id]!;
}

export const DEFAULT_DEVICE_TYPE: DeviceTypeId = "smart-thermostat";
