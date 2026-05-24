const KEY = "current-config";

export type Config = {
  utilityName: string;
  brandColor: string;
  logoUrl: string;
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
    typeof obj.logoUrl !== "string"
  ) {
    return null;
  }
  return {
    utilityName: obj.utilityName,
    brandColor: obj.brandColor,
    logoUrl: obj.logoUrl,
  };
}

export async function putConfig(
  env: Pick<Cloudflare.Env, "CONFIG">,
  config: Config,
): Promise<void> {
  await env.CONFIG.put(KEY, JSON.stringify(config));
}
