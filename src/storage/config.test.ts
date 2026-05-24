import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { getConfig, putConfig, type Config } from "./config";

const SAMPLE: Config = {
  utilityName: "ConEd",
  brandColor: "#0066CC",
  logoUrl: "https://example.com/coned.svg",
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
      logoUrl: "https://example.com/pge.svg",
    };
    await putConfig(env, next);
    expect(await getConfig(env)).toEqual(next);
  });

  it("returns null when stored value is not a valid config shape", async () => {
    await env.CONFIG.put("current-config", JSON.stringify({ utilityName: 42 }));
    expect(await getConfig(env)).toBeNull();
  });
});
