import { describe, expect, it } from "vitest";
import { getAvailableScreens, splitIntoWords } from "../components/story/story-utils";
import type { StoryScreen } from "../components/story/types";
import type { WrappedStats } from "../lib/types";

const stats = { totals: { tweets: 0 } } as WrappedStats;

describe("hikâye yardımcıları", () => {
  it("verisi olmayan ekranları ilerleme listesinden çıkarır", () => {
    const screens = [
      { id: "always", theme: "cobalt", render: () => null },
      { id: "has-data", theme: "peach", isAvailable: () => true, render: () => null },
      { id: "empty", theme: "fuchsia", isAvailable: () => false, render: () => null },
    ] satisfies StoryScreen[];
    expect(getAvailableScreens(screens, stats).map(({ id }) => id)).toEqual(["always", "has-data"]);
  });

  it("kelimeleri, boşlukları ve birleştirilmiş harfleri korur", () => {
    const text = "İyi misin? cafe\u0301 🙂";
    expect(splitIntoWords(text).join("")).toBe(text);
    expect(splitIntoWords(text)).toContain("cafe\u0301");
  });
});
