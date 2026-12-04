import { describe, expect, it } from "vitest";
import { buildArchiveData, isAcceptedArchiveFileName, parseArchiveJs } from "../lib/parse";

describe("archive parser", () => {
  it("strips a BOM and the archive assignment before parsing JSON", () => {
    expect(parseArchiveJs("\uFEFFwindow.YTD.tweets.part0 = [{\"tweet\":{}}];")).toEqual([{ tweet: {} }]);
  });
  it("combines tweets from part files and ignores unrelated files", () => {
    const data = buildArchiveData([
      { name: "tweets-part1.js", text: "window.YTD.tweets.part1 = [{\"tweet\":{\"id_str\":\"2\"}}];" },
      { name: "tweets.js", text: "window.YTD.tweets.part0 = [{\"tweet\":{\"id_str\":\"1\"}}];" },
      { name: "other.js", text: "window.YTD.other = [];" },
    ]);
    expect(data.tweets.map((tweet) => tweet.id)).toEqual(["1", "2"]);
    expect(data.filesRead).toHaveLength(2);
  });
  it("reports an understandable error for non-archive input", () => {
    expect(() => parseArchiveJs("not an archive")).toThrow(/X arşiv dosyası değil/);
  });
  it("rejects a JavaScript file unless it begins with the archive prefix", () => {
    expect(() => parseArchiveJs("const data = []; window.YTD.tweets = data;" )).toThrow(/window\.YTD\./);
    expect(() => parseArchiveJs("window.YTD.tweets = (() => [])();")).toThrow(/Dosya okunamadı/);
  });
  it("accepts only the expected archive file names, without case sensitivity", () => {
    expect(isAcceptedArchiveFileName("tweets.js")).toBe(true);
    expect(isAcceptedArchiveFileName("TWEETS-PART12.JS")).toBe(true);
    expect(isAcceptedArchiveFileName("account.js")).toBe(true);
    expect(isAcceptedArchiveFileName("like.js")).toBe(true);
    expect(isAcceptedArchiveFileName("data.js")).toBe(false);
    expect(isAcceptedArchiveFileName("archive.zip")).toBe(false);
  });
  it("requires the base tweets.js file even when a part file is present", () => {
    expect(() => buildArchiveData([
      { name: "tweets-part1.js", text: "window.YTD.tweets.part1 = [];" },
    ])).toThrow("tweets.js dosyasını seçmedin. Arşivi açtıktan sonra data klasörünün içinde.");
  });
});
