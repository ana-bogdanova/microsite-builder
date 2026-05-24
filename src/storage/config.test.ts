import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { getConfig, putConfig, type Config } from "./config";

const SAMPLE: Config = {
  utilityName: "ConEd",
  brandColor: "#0066CC",
  deviceType: "smart-thermostat",
  logoKey: "logos/00000000-0000-0000-0000-000000000001",
};

describe("storage/config", () => {
  beforeEach(async () => {
    await env.CONFIG.delete("current-config");
  });

  it("returns null when nothing has been saved", async () => {
    expect(await getConfig(env)).toBeNull();
  });

  it("round-trips a config through KV", async () => {
    await putConfig(env, SAMPLE);
    expect(await getConfig(env)).toEqual(SAMPLE);
  });

  it("overwrites the previous value on re-save (single-version)", async () => {
    await putConfig(env, SAMPLE);
    const next: Config = {
      utilityName: "PG&E",
      brandColor: "#1B5E20",
      deviceType: "ev-charger",
      logoKey: "logos/00000000-0000-0000-0000-000000000002",
    };
    await putConfig(env, next);
    expect(await getConfig(env)).toEqual(next);
  });

  it("returns null when stored value is missing fields", async () => {
    await env.CONFIG.put(
      "current-config",
      JSON.stringify({ utilityName: "ConEd" }),
    );
    expect(await getConfig(env)).toBeNull();
  });

  it("returns null when deviceType is not in the allowlist", async () => {
    await env.CONFIG.put(
      "current-config",
      JSON.stringify({
        ...SAMPLE,
        deviceType: "smart-toaster",
      }),
    );
    expect(await getConfig(env)).toBeNull();
  });

  it("returns null when logoKey is missing the logos/ prefix", async () => {
    await env.CONFIG.put(
      "current-config",
      JSON.stringify({ ...SAMPLE, logoKey: "../../etc/passwd" }),
    );
    expect(await getConfig(env)).toBeNull();
  });
});
