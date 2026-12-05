import { describe, expect, it } from "vitest";
import { getShareCardDimensions } from "../components/story/share-utils";

describe("poster dimensions", () => {
  it("exports the vertical poster at 1080 by 1920 pixels", () => {
    const { width, height, pixelRatio } = getShareCardDimensions("portrait");
    expect([width * pixelRatio, height * pixelRatio]).toEqual([1080, 1920]);
  });
});
