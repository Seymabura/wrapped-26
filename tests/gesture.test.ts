import { describe, expect, it } from "vitest";
import { classifyGesture } from "../components/story/gesture";

describe("story gestures", () => {
  it("hareket eden pointer ile ileri, geri veya çıkış tetiklemez", () => {
    const points = [
      { x: 210, y: 420 },
      { x: 208, y: 432 },
      { x: 204, y: 456 },
      { x: 198, y: 490 },
    ];
    const actions = points.slice(1).map((end, index) => classifyGesture({ start: points[index], end, viewportWidth: 420 }));
    expect(actions).toEqual(["move", "move", "move"]);
    expect(actions).not.toContain("next");
    expect(actions).not.toContain("previous");
  });

  it("hareket edip başladığı noktaya dönerse de geçişi iptal eder", () => {
    expect(classifyGesture({ start: { x: 210, y: 420 }, end: { x: 210, y: 420 }, viewportWidth: 420, moved: true })).toBe("move");
  });

  it("manuel kaydırma alanı jestlerini yoksayar", () => {
    expect(classifyGesture({ start: { x: 300, y: 100 }, end: { x: 300, y: 300 }, viewportWidth: 420, manualScroll: true })).toBe("ignore");
  });

  it("hareketsiz basılı tutmayı ayırt eder", () => {
    expect(classifyGesture({ start: { x: 300, y: 100 }, end: { x: 302, y: 103 }, viewportWidth: 420, held: true })).toBe("pause");
  });
});
