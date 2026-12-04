import { describe, expect, it } from "vitest";
import { contrastRatio, themes } from "../lib/theme";

describe("story theme palette", () => {
  it("keeps every background and text pairing above WCAG AA contrast", () => {
    for (const theme of Object.values(themes)) {
      expect(contrastRatio(theme.background, theme.text), theme.name).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("uses mint as a shape accent rather than a text color", () => {
    for (const theme of Object.values(themes)) expect(theme.text).not.toBe("#3BD69A");
  });
});
