import { describe, expect, it } from "vitest";
import { classifyGesture } from "../components/story/gesture";

describe("story gestures", () => {
  it("sağ yarıya yapılan sabit dokunuşta ilerler", () => {
    expect(classifyGesture({ start: { x: 300, y: 300 }, end: { x: 301, y: 301 }, viewportWidth: 420 })).toBe("next");
  });

  it("sol yarıya yapılan sabit dokunuşta geri gider", () => {
    expect(classifyGesture({ start: { x: 80, y: 300 }, end: { x: 81, y: 301 }, viewportWidth: 420 })).toBe("previous");
  });

  it("hareket eden dokunuşu duraklama ya da geçiş saymaz", () => {
    const points = [{ x: 210, y: 420 }, { x: 208, y: 432 }, { x: 204, y: 456 }, { x: 198, y: 490 }];
    const actions = points.slice(1).map((end, index) => classifyGesture({ start: points[index], end, viewportWidth: 420 }));
    expect(actions).toEqual(["move", "move", "move"]);
  });

  it("hareket edip başladığı noktaya dönen dokunuş da geçiş yapmaz", () => {
    expect(classifyGesture({ start: { x: 210, y: 420 }, end: { x: 210, y: 420 }, viewportWidth: 420, moved: true })).toBe("move");
  });
});
