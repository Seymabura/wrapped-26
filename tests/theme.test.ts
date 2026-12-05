import { describe, expect, it } from "vitest";
import { contrastRatio, themes } from "../lib/theme";

describe("story theme palette", () => {
  it("keeps every background and text pairing above WCAG AA contrast", () => {
    for (const theme of Object.values(themes)) {
      expect(contrastRatio(theme.background, theme.text), theme.name).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("gives every theme a four-color band and a muted tone", () => {
    for (const theme of Object.values(themes)) {
      expect(theme.band).toHaveLength(4);
      expect(contrastRatio(theme.background, theme.muted), theme.name).toBeGreaterThanOrEqual(3);
    }
  });
});
