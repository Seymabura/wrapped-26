import { describe, expect, it } from "vitest";
import { dataUrlToPngFile, getShareCardDimensions } from "../components/story/share-utils";

describe("paylaşım kartı dışa aktarma", () => {
  it("iki tasarımın 2x PNG ölçülerini 1080 piksele getirir", () => {
    expect(getShareCardDimensions("portrait")).toEqual({ width: 540, height: 960, pixelRatio: 2 });
    expect(getShareCardDimensions("square")).toEqual({ width: 540, height: 540, pixelRatio: 2 });
  });

  it("PNG veri adresini paylaşılabilir bir dosyaya çevirir", async () => {
    const file = dataUrlToPngFile("data:image/png;base64,SGVsbG8=", "wrapped.png");
    expect(file.name).toBe("wrapped.png");
    expect(file.type).toBe("image/png");
    expect(await file.text()).toBe("Hello");
  });
});
