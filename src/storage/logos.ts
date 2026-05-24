export const LOGO_KEY_PREFIX = "logos/";

export const ALLOWED_LOGO_TYPES = [
  "image/svg+xml",
  "image/png",
  "image/jpeg",
] as const;

export type AllowedLogoType = (typeof ALLOWED_LOGO_TYPES)[number];

export const MAX_LOGO_BYTES = 500 * 1024;

export function isAllowedLogoType(type: string): type is AllowedLogoType {
  return (ALLOWED_LOGO_TYPES as readonly string[]).includes(type);
}

export function newLogoKey(): string {
  return `${LOGO_KEY_PREFIX}${crypto.randomUUID()}`;
}

export async function putLogo(
  env: Pick<Cloudflare.Env, "LOGOS">,
  key: string,
  body: ReadableStream | ArrayBuffer | Uint8Array,
  contentType: string,
): Promise<void> {
  await env.LOGOS.put(key, body, {
    httpMetadata: { contentType },
  });
}

export async function getLogo(
  env: Pick<Cloudflare.Env, "LOGOS">,
  key: string,
): Promise<R2ObjectBody | null> {
  if (!key.startsWith(LOGO_KEY_PREFIX)) return null;
  return env.LOGOS.get(key);
}
