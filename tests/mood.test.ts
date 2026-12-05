import { describe, expect, it } from "vitest";
import { analyzeMood, cleanText } from "../lib/mood";

describe("topic analysis", () => {
  it("baştaki etiketleri ve bağlantıları temizler", () => {
    expect(cleanText("@a @b selam https://t.co/x")).toBe("selam");
  });

  it("hitapları konu sanmaz, tweet içindeki konuları sayar ve payı hesaplar", () => {
    const result = analyzeMood([
      { text: "gel askım" },
      { text: "flörtüm yazmadı yine" },
      { text: "sınav haftası başladı" },
      { text: "bugün hava güzel" },
    ]);
    expect(result.topics.find((topic) => topic.key === "love")).toMatchObject({ count: 1, share: 0.25 });
    expect(result.topics.find((topic) => topic.key === "school")?.count).toBe(1);
  });

  it("kullanılabilir konu yoksa boş analiz döndürür", () => {
    expect(analyzeMood([{ text: "" }, { text: "ok" }])).toEqual({ analyzed: 0, topics: [] });
  });
});
