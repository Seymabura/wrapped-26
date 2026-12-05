import { describe, expect, it } from "vitest";
import { analyzeMood, cleanText, hasSmash, isLaugh, type MoodInput } from "../lib/mood";

const t = (text: string, month = 0, likes = 0, isReply = false, id = String(Math.random())): MoodInput => ({ text, month, likes, isReply, id, date: "2026-01-01T00:00:00Z" });

describe("mood", () => {
  it("klavye ezmesini gülme sayar, normal kelimeleri saymaz", () => {
    expect(hasSmash("oyle olmus qıwkwjwk")).toBe(true);
    expect(hasSmash("welat cagro queer workshop")).toBe(false);
    expect(isLaugh("ahahaha öyle")).toBe(true);
    expect(isLaugh("bugün ders var")).toBe(false);
  });

  it("baştaki etiketleri ve bağlantıları temizler", () => {
    expect(cleanText("@a @b selam https://t.co/x")).toBe("selam");
  });

  it("'askım' hitabını aşk konusu saymaz, flörtü sayar", () => {
    const r = analyzeMood([t("gel askım"), t("flörtüm yazmadı yine"), t("sınav haftası başladı")]);
    const love = r.topics.find((x) => x.key === "love");
    expect(love?.count).toBe(1);
    expect(r.topics.find((x) => x.key === "school")?.count).toBe(1);
  });

  it("en komik tweeti yanıt olmayan ve en çok beğeni alandan seçer", () => {
    const r = analyzeMood([t("bu ne yaa ahahahah tamam", 0, 50), t("cevap ahahaha bu da komik", 0, 900, true), t("hiç komik değil bu tweet", 0, 5000)]);
    expect(r.funniest?.likes).toBe(50);
  });

  it("aşk ayını aylık paya göre bulur", () => {
    const items = [...Array.from({ length: 30 }, (_, i) => t(`sıradan tweet ${i}`, 2)), ...Array.from({ length: 20 }, (_, i) => t(`crush yine yazmadı ${i}`, 5))];
    expect(analyzeMood(items).loveMonth).toBe(5);
  });
});
