import { describe, expect, it } from "vitest";
import { activityCopy, formatsCopy, laughCopy, loveCopy, monthCopy, nightCopy, openingCopy, peopleCopy, quietCopy, styleCopy, summaryCopy, topTweetsCopy, volumeCopy, wordsCopy, winsCopy } from "../lib/copy";

describe("hikâye metinleri", () => {
  it("kısa kalır ve eski ürün terimlerini kullanmaz", () => {
    const copy = [
      volumeCopy(1_200), activityCopy(0.5), quietCopy(10), nightCopy(0.2), loveCopy(2_000),
      laughCopy(30), peopleCopy(20), monthCopy(60), topTweetsCopy(10), wordsCopy(8),
      formatsCopy(300), winsCopy(15), styleCopy(3), openingCopy(800), summaryCopy(800),
    ];
    for (const text of copy) {
      expect(text.length).toBeLessThanOrEqual(90);
      expect(text).not.toMatch(/timeline|\bTL\b|ana tweet|cevap/i);
    }
  });
});
