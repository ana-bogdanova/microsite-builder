import { isDeviceTypeId, type DeviceTypeId } from "../lib/deviceTypes";
import { LOGO_KEY_PREFIX } from "./logos";

const KEY = "current-config";

export type Config = {
  utilityName: string;
  brandColor: string;
  deviceType: DeviceTypeId;
  logoKey: string;
};

export async function getConfig(
  env: Pick<Cloudflare.Env, "CONFIG">,
): Promise<Config | null> {
  const raw = await env.CONFIG.get(KEY, "json");
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.utilityName !== "string" ||
    typeof obj.brandColor !== "string" ||
    typeof obj.deviceType !== "string" ||
    typeof obj.logoKey !== "string" ||
    !isDeviceTypeId(obj.deviceType) ||
    !obj.logoKey.startsWith(LOGO_KEY_PREFIX)
  ) {
    return null;
  }
  return {
    utilityName: obj.utilityName,
    brandColor: obj.brandColor,
    deviceType: obj.deviceType,
    logoKey: obj.logoKey,
  };
}

export async function putConfig(
  env: Pick<Cloudflare.Env, "CONFIG">,
  config: Config,
): Promise<void> {
  await env.CONFIG.put(KEY, JSON.stringify(config));
}
