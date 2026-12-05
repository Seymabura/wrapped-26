import { describe, expect, it } from "vitest";
import { analyzeText, buildInsights, isLaughToken, level } from "../lib/insights";
import { INSIGHT_CASES } from "./fixtures/insight-cases";

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

function evaluate() {
  const failures: Record<string, string[]> = { topic: [], laugh: [], love: [], tone: [] };
  let topic = 0, laugh = 0, love = 0, tone = 0;
  for (const item of INSIGHT_CASES) {
    const result = analyzeText(item.text);
    if (sameSet(result.topics, item.topics)) topic++; else failures.topic.push(`${item.text} → [${result.topics}] beklenen [${item.topics}]`);
    if (result.laugh === item.laugh) laugh++; else failures.laugh.push(`${item.text} → ${result.laugh}`);
    if (result.tone === item.tone) tone++; else failures.tone.push(`${item.text} → ${result.tone} beklenen ${item.tone}`);
    const loves = result.loves.map((m) => `${m.category}:${m.item}:${m.polarity}`);
    const loveOk = item.love === null ? loves.length === 0 : loves.includes(item.love);
    if (loveOk) love++; else failures.love.push(`${item.text} → [${loves}] beklenen ${item.love}`);
  }
  const n = INSIGHT_CASES.length;
  return { n, topic: topic / n, laugh: laugh / n, love: love / n, tone: tone / n, failures };
}

describe("yorum motoru: etiketli cümleler", () => {
  const report = evaluate();
  const show = (key: string) => report.failures[key].length ? "\n  " + report.failures[key].join("\n  ") : "";

  it("en az 150 etiketli cümle içerir", () => expect(report.n).toBeGreaterThanOrEqual(150));
  it("konu doğruluğu en az %85", () => expect(report.topic, `konu %${Math.round(report.topic * 100)}${show("topic")}`).toBeGreaterThanOrEqual(0.85));
  it("gülme doğruluğu en az %95", () => expect(report.laugh, `gülme %${Math.round(report.laugh * 100)}${show("laugh")}`).toBeGreaterThanOrEqual(0.95));
  it("sevilen şey doğruluğu en az %80", () => expect(report.love, `sevilen %${Math.round(report.love * 100)}${show("love")}`).toBeGreaterThanOrEqual(0.8));
  it("ton doğruluğu en az %80", () => expect(report.tone, `ton %${Math.round(report.tone * 100)}${show("tone")}`).toBeGreaterThanOrEqual(0.8));
});

describe("yorum motoru: kurallar", () => {
  it("klavye ezmesini gülme sayar, İngilizce kelimeleri saymaz", () => {
    for (const word of ["qowkwksnwo", "qpwnqsskz", "wiwjakw", "ahahahah", "hahaha"]) expect(isLaughToken(word), word).toBe(true);
    for (const word of ["queer", "workshop", "twitter", "windows", "tweet", "bwnce"]) expect(isLaughToken(word), word).toBe(false);
  });

  it("puanı eşikte 0.5, güçlü seviyede 1 yapar", () => {
    expect(level(0.2, 0.2, 0.4)).toBe(0.5);
    expect(level(0.4, 0.2, 0.4)).toBe(1);
    expect(level(0.1, 0.2, 0.4)).toBe(0.25);
  });

  const context = { username: "deneme", mainTweets: 40, replies: 160, distinctPeople: 400, topTenShare: 0.3, nightRatio: 0.1, activeDays: 200, elapsedDays: 300, longestStreak: 20, longestFlood: 2, topDayPart: { label: "Akşam", adverb: "akşamları" } };

  it("sevilen şeyi eşik geçince gösterir, kanıtıyla birlikte", () => {
    const tweets = Array.from({ length: 40 }, (_, i) => ({ text: i < 4 ? "kedileri çok seviyorum" : `bugün ${i}. gün`, isReply: false, hasMedia: false }));
    const result = buildInsights(tweets, context);
    expect(result.loves[0]).toMatchObject({ category: "animal", item: "kedi", tweets: 4, positive: 4 });
  });

  it("eşiği geçmeyen sevilen şeyi göstermez", () => {
    const tweets = Array.from({ length: 40 }, (_, i) => ({ text: i < 2 ? "kedileri çok seviyorum" : `bugün ${i}. gün`, isReply: false, hasMedia: false }));
    expect(buildInsights(tweets, context).loves).toEqual([]);
  });

  it("yanıt ağırlıklı hesapta Sohbetçi kelimesini ve cümleyi üretir", () => {
    const tweets = Array.from({ length: 200 }, (_, i) => ({ text: i % 20 === 0 ? "dizi izledim çok güzel" : `selam ${i}`, isReply: i >= 40, hasMedia: false }));
    const result = buildInsights(tweets, context);
    expect(result.word?.word).toBe("Sohbetçi");
    expect(result.word?.evidence).toHaveLength(3);
    expect(result.sentence).toBe("2026'yı en çok akşamları, dizi film konuşarak ve arkadaşlarına yanıt vererek geçirdin.");
  });

  it("az veriyle kelime kartı üretmez", () => {
    expect(buildInsights([{ text: "merhaba dünya", isReply: false, hasMedia: false }], context).word).toBeNull();
  });
});
