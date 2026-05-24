import { describe, expect, it } from "vitest";
import { pickTextColor, relativeLuminance } from "./luminance";

describe("relativeLuminance", () => {
  it("returns 0 for black", () => {
    expect(relativeLuminance("#000000")).toBeCloseTo(0, 5);
  });

  it("returns 1 for white", () => {
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1, 5);
  });

  it("accepts hex without a leading #", () => {
    expect(relativeLuminance("FFFFFF")).toBeCloseTo(1, 5);
  });

  it("returns 0 for invalid input", () => {
    expect(relativeLuminance("not-a-color")).toBe(0);
    expect(relativeLuminance("#abc")).toBe(0);
  });
});

describe("pickTextColor", () => {
  it("picks dark text on a near-white brand color", () => {
    // Florida Power & Light bright yellow — classic edge case from DESIGN.md.
    expect(pickTextColor("#FFE600")).toBe("dark");
    expect(pickTextColor("#FFFFFF")).toBe("dark");
  });

  it("picks light text on a near-black or deep brand color", () => {
    // Duke Energy navy — the other DESIGN.md edge case.
    expect(pickTextColor("#00205B")).toBe("light");
    expect(pickTextColor("#000000")).toBe("light");
  });

  it("picks light text on a mid-tone utility brand color", () => {
    expect(pickTextColor("#1E3A8A")).toBe("light");
  });
});
