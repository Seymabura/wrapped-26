import { describe, expect, it } from "vitest";
import { activityCopy, formatsCopy, laughCopy, loveCopy, monthCopy, nightCopy, openingCopy, peopleCopy, quietCopy, styleCopy, summaryCopy, topTweetsCopy, volumeCopy, wordsCopy, winsCopy } from "../lib/copy";

describe("hikâye metin varyasyonları", () => {
  it("düşük, orta ve yüksek değerlere göre farklı kısa metinler seçer", () => {
    expect(new Set([volumeCopy(50), volumeCopy(800), volumeCopy(8_000)]).size).toBe(3);
    expect(new Set([activityCopy(0.1), activityCopy(0.5), activityCopy(0.9)]).size).toBe(3);
    expect(new Set([quietCopy(1), quietCopy(10), quietCopy(30)]).size).toBe(3);
    expect(new Set([loveCopy(100), loveCopy(10_000), loveCopy(100_000)]).size).toBe(3);
    expect(new Set([laughCopy(1), laughCopy(20), laughCopy(100)]).size).toBe(3);
    expect(new Set([peopleCopy(5), peopleCopy(100), peopleCopy(500)]).size).toBe(3);
    expect(new Set([nightCopy(0.02), nightCopy(0.2), nightCopy(0.45)]).size).toBe(3);
    expect(new Set([monthCopy(3), monthCopy(60), monthCopy(300)]).size).toBe(3);
    expect(new Set([topTweetsCopy(1), topTweetsCopy(5), topTweetsCopy(10)]).size).toBe(3);
    expect(new Set([wordsCopy(1), wordsCopy(6), wordsCopy(12)]).size).toBe(3);
    expect(new Set([formatsCopy(20), formatsCopy(300), formatsCopy(3_000)]).size).toBe(3);
    expect(new Set([winsCopy(1), winsCopy(15), winsCopy(100)]).size).toBe(3);
    expect(new Set([styleCopy(1), styleCopy(2), styleCopy(3)]).size).toBe(3);
    expect(new Set([openingCopy(50), openingCopy(800), openingCopy(8_000)]).size).toBe(3);
    expect(new Set([summaryCopy(50), summaryCopy(800), summaryCopy(8_000)]).size).toBe(3);
  });
});
