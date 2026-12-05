import { describe, expect, it } from "vitest";
import { contrastRatio, themes } from "../lib/theme";

describe("story theme palette", () => {
  it("keeps every background and text pairing above WCAG AA contrast", () => {
    for (const theme of Object.values(themes)) {
      expect(contrastRatio(theme.background, theme.text), theme.name).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("uses only the approved six colors", () => {
    const palette = new Set(["#0E1030", "#2A3BD8", "#E8578A", "#F4A672", "#E9E6F5", "#8FCFB4"]);
    for (const theme of Object.values(themes)) {
      expect(palette.has(theme.background)).toBe(true);
      expect(palette.has(theme.text)).toBe(true);
      expect(palette.has(theme.shape)).toBe(true);
      expect(palette.has(theme.meshA)).toBe(true);
      expect(palette.has(theme.meshB)).toBe(true);
      expect(palette.has(theme.meshC)).toBe(true);
    }
  });
});
