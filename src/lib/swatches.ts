export type Swatch = { name: string; hex: string };

// Curated set of utility-style brand colors. Hex stored uppercase to match
// the canonical form used everywhere else in the app (storage normalizes to
// upper-case `#RRGGBB`). Keep this list at 8–12 entries; the hex input is
// the escape hatch for anything not covered here.
export const SWATCHES: ReadonlyArray<Swatch> = [
  { name: "Utility navy", hex: "#1E3A8A" },
  { name: "Civic blue", hex: "#0066CC" },
  { name: "Sky teal", hex: "#0E7490" },
  { name: "Grid green", hex: "#047857" },
  { name: "Meadow", hex: "#16A34A" },
  { name: "Sunrise orange", hex: "#EA580C" },
  { name: "Amber", hex: "#D97706" },
  { name: "Brick red", hex: "#B91C1C" },
  { name: "Crimson", hex: "#DC2626" },
  { name: "Slate", hex: "#334155" },
];
